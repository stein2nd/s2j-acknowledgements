import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { runCommand, which } from "../adapters/exec.js";
import { mergeHostConfig } from "../domain/config-merge.js";
import {
  gitignoreCoversVenv,
  gitignoreCoversWorkDir,
  parseGitignoreLines,
} from "../domain/gitignore.js";
import { isPresetName } from "../domain/presets.js";
import { flagString, parseArgs } from "../lib/args.js";
import { resolveNoticeEngine } from "../domain/notice-engine.js";
import { resolveOssNoticeExecutable } from "../lib/oss-notice-path.js";
import { resolveOnotExecutable, resolveHostRoot } from "../lib/onot-path.js";
import { resolveSyftExecutable } from "../lib/syft-path.js";
import { loadRecommendedTools } from "../lib/recommended-tools.js";
import type { AckConfig } from "../domain/ack-config.js";
import {
  formatNoticeDocumentNameDetail,
  resolveNoticeDocumentName,
} from "../domain/notice-document-name.js";
import { validateAckConfig } from "../domain/validate-ack-config.js";
import { resolvePackageRoot } from "../lib/package-root.js";

type Row = { name: string; status: "OK" | "WARN" | "MISSING"; detail?: string };

export function runDoctor(argv: string[]): number {
  const { flags } = parseArgs(argv);
  const hostRoot = resolveHostRoot(flagString(flags, "cwd"));
  const configPath = resolveConfigPath(hostRoot, flags);
  const rows: Row[] = [];
  let hasMissing = false;

  const nodeOk = runCommand("node", ["--version"]);
  rows.push({
    name: "Node.js",
    status: nodeOk.ok ? "OK" : "MISSING",
    detail: nodeOk.stdout || nodeOk.stderr,
  });
  if (!nodeOk.ok) hasMissing = true;

  let venvPath = "venv";
  let feludaRequired = false;
  let ackConfig: AckConfig | undefined;

  if (configPath && existsSync(configPath)) {
    const host = JSON.parse(readFileSync(configPath, "utf8")) as Record<string, unknown>;
    const preset = typeof host.preset === "string" ? host.preset : undefined;
    if (preset && isPresetName(preset)) {
      const packageRoot = resolvePackageRoot();
      const defaults = JSON.parse(
        readFileSync(join(packageRoot, "presets", preset, "defaults.json"), "utf8"),
      ) as Record<string, unknown>;
      const merged = mergeHostConfig(defaults, host) as AckConfig;
      ackConfig = merged;
      const pipeline = merged.pipeline;
      feludaRequired = pipeline?.feluda === true;
      venvPath = merged.tools?.venvPath ?? "venv";
    }
  } else if (configPath) {
    rows.push({ name: "ack.config.json", status: "WARN", detail: `not found: ${configPath}` });
  }

  const resolvedSyft = resolveSyftExecutable(hostRoot, ackConfig?.tools?.syftPath);
  if (resolvedSyft) {
    const ver = runCommand(resolvedSyft.path, ["version"]);
    rows.push({
      name: "syft",
      status: ver.ok ? "OK" : "WARN",
      detail: `${resolvedSyft.source}: ${resolvedSyft.path} — ${ver.stdout.slice(0, 60)}`,
    });
  } else if (ackConfig?.tools?.syftPath?.trim()) {
    rows.push({
      name: "syft",
      status: "MISSING",
      detail: `tools.syftPath not found: ${ackConfig.tools.syftPath}`,
    });
    hasMissing = true;
  } else {
    rows.push({
      name: "syft",
      status: "MISSING",
      detail: "brew install syft or set tools.syftPath",
    });
    hasMissing = true;
  }

  const noticeEngine = resolveNoticeEngine(ackConfig?.pipeline);
  if (noticeEngine === "oss-notice") {
    const ossNotice = resolveOssNoticeExecutable(hostRoot, ackConfig?.tools?.ossNoticePath);
    if (ossNotice) {
      const ver = runCommand(ossNotice.path, ["--version"]);
      rows.push({
        name: "s2j-oss-notice",
        status: ver.ok ? "OK" : "WARN",
        detail: `${ossNotice.source}: ${ossNotice.path}`,
      });
    } else {
      rows.push({
        name: "s2j-oss-notice",
        status: "MISSING",
        detail: "npm i -D @s2j/oss-notice",
      });
      hasMissing = true;
    }
  } else {
    const onot = resolveOnotExecutable(hostRoot, venvPath, ackConfig?.tools?.onotPath);
    if (onot) {
      const ver = runCommand(onot.path, ["--version"]);
      rows.push({
        name: "onot",
        status: ver.ok ? "OK" : "WARN",
        detail: `${onot.source}: ${onot.path}`,
      });
    } else {
      rows.push({ name: "onot", status: "MISSING", detail: "run init --preset …" });
      hasMissing = true;
    }
  }

  if (noticeEngine !== "oss-notice") {
    const py = whichPython();
    rows.push({
      name: "python3 (3.11+)",
      status: py ? "OK" : "WARN",
      detail: py ?? "needed for init (engine: onot)",
    });
  }

  const gitignorePath = join(hostRoot, ".gitignore");
  if (existsSync(gitignorePath)) {
    const lines = parseGitignoreLines(readFileSync(gitignorePath, "utf8"));
    const venvOk = gitignoreCoversVenv(lines);
    const workOk = gitignoreCoversWorkDir(lines);
    const gitignoreOk = noticeEngine === "oss-notice" ? workOk : venvOk && workOk;
    const venvDetail =
      noticeEngine === "oss-notice"
        ? `venv: optional, build/oss-notice: ${workOk ? "yes" : "no"}`
        : `venv: ${venvOk ? "yes" : "no"}, build/oss-notice: ${workOk ? "yes" : "no"}`;
    rows.push({
      name: ".gitignore",
      status: gitignoreOk ? "OK" : "WARN",
      detail: venvDetail,
    });
  } else {
    rows.push({ name: ".gitignore", status: "WARN", detail: "missing" });
  }

  if (feludaRequired) {
    const feluda = which("feluda");
    rows.push({
      name: "feluda",
      status: feluda ? "OK" : "MISSING",
      detail: feluda ?? "pipeline.feluda is true",
    });
    if (!feluda) hasMissing = true;
  } else {
    rows.push({ name: "feluda", status: "OK", detail: "not required" });
  }

  if (ackConfig) {
    const preset = ackConfig.preset;
    const sdk = ackConfig.xcode?.sdk?.trim();
    if (preset === "ios-app" && !sdk) {
      rows.push({
        name: "xcode.sdk",
        status: "WARN",
        detail: "recommended iphonesimulator or iphoneos for -showBuildSettings",
      });
    }
    if (preset === "macos-app" && sdk) {
      rows.push({
        name: "xcode.sdk",
        status: "WARN",
        detail: "ignored for macos-app; use preset ios-app for iOS builds",
      });
    }

    const notice = resolveNoticeDocumentName(ackConfig, { hostRoot });
    const noticeWarn = notice.isGeneric || notice.refFailed || notice.refIgnoredBecauseLiteral;
    rows.push({
      name: "OSS Notice title",
      status: noticeWarn ? "WARN" : "OK",
      detail: formatNoticeDocumentNameDetail(notice),
    });

    const validation = validateAckConfig(resolvePackageRoot(), ackConfig);
    const overrideCount = ackConfig.pipeline?.packageOverrides?.length ?? 0;
    const validationDetail = validation.ok
      ? overrideCount > 0
        ? `${overrideCount} packageOverrides rule(s)`
        : "schema ok"
      : (validation.message.split("\n")[1]?.trim() ?? "invalid");
    rows.push({
      name: "ack.config validation",
      status: validation.ok ? "OK" : "WARN",
      detail: validationDetail,
    });
  }

  const recommended = loadRecommendedTools();
  console.log("S2J Acknowledgements — doctor\n");
  for (const row of rows) {
    console.log(`[${row.status}] ${row.name}${row.detail ? ` — ${row.detail}` : ""}`);
  }
  console.log(
    `\nRecommended pins: syft ${recommended.syft ?? "?"}, onot ${recommended.onot ?? "?"}`,
  );
  console.log("See docs/install.md for setup.");
  console.log(
    "Standalone Notice engine (bundled catalog, optional -i): npx @s2j/oss-notice doctor",
  );

  return hasMissing ? 1 : 0;
}

function resolveConfigPath(
  hostRoot: string,
  flags: Map<string, string | true>,
): string | undefined {
  const cliConfig = flagString(flags, "config");
  if (cliConfig) return resolve(hostRoot, cliConfig);
  const envConfig = process.env.ACK_CONFIG;
  if (envConfig) return resolve(hostRoot, envConfig);
  const defaultPath = join(hostRoot, "ack.config.json");
  return defaultPath;
}

function whichPython(): string | null {
  const candidates = ["python3", "python"];
  for (const cmd of candidates) {
    const v = runCommand(cmd, ["--version"]);
    if (v.ok && /3\.(1[1-9]|[2-9][0-9])/.test(`${v.stdout} ${v.stderr}`)) {
      return cmd;
    }
  }
  return null;
}
