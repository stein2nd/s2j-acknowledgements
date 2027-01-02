import { readFileSync } from "node:fs";
import { join } from "node:path";

import { mergeHostConfig } from "./config-merge.js";
import type { NoticeEngine } from "./notice-engine.js";
import { isPresetName } from "./presets.js";

export type NoticeProductNameRef =
  { from: "xcodegen-display-name" } | { from: "plist"; path: string; key?: string };

export type PipelineConfig = {
  /** Notice generator: Python onot (default) or `@s2j/oss-notice` (ADR-001). */
  engine?: NoticeEngine;
  feluda?: boolean;
  /** Extra feluda argv; `{sbom}` is replaced with the merged SBOM path. */
  feludaArgs?: string[];
  /** SPDX document / onot Notice title (overrides xcode.productName when set). */
  noticeProductName?: string;
  /** Declarative display name (macos-app / ios-app). ADR-007. */
  noticeProductNameRef?: NoticeProductNameRef;
  /** SPDX `packages[].name` globs omitted from user-facing notices (not shipped OSS). */
  noticeDenylist?: string[];
  /**
   * When true (default), read `hostPackageJson` and set SPDX `licenseDeclared` on the
   * product package row (`noticeProductName` / `xcode.productName`) before Feluda / onot.
   */
  applyHostPackageLicense?: boolean;
  /** Host path to read `license` from. Default `package.json`. */
  hostPackageJson?: string;
  /** Explicit SPDX id; overrides `hostPackageJson` when set. */
  hostPackageLicense?: string;
  /** Per-component SPDX license/copyright overrides (ADR-008 option C). */
  packageOverrides?: PackageOverride[];
  onotFormat?: string;
  onotConfig?: string;
  /** @deprecated ADR-010 — ignored for `engine: oss-notice`; display-time l10n (oss-notice ADR-008). */
  noticeLocale?: string;
};

export type PackageOverrideMode = "fill-unknown" | "force";

export interface PackageOverrideMatch {
  name: string;
  version: string;
}

export interface PackageOverride {
  match: PackageOverrideMatch;
  license?: string;
  copyright?: string;
  mode?: PackageOverrideMode;
}

export type ScanConfig = {
  exclude?: string[];
};

export type XcodeConfig = {
  project?: string;
  scheme?: string;
  configuration?: string;
  appPath?: string;
  productName?: string;
  /** Used with `preset: ios-app` for `xcodebuild -showBuildSettings -sdk`. Ignored at runtime for `macos-app`. */
  sdk?: string;
  merge?: string[];
};

export type ToolsConfig = {
  venvPath?: string;
  onotPath?: string;
  /** Syft binary (host-root-relative or absolute). Default: first `syft` on PATH. */
  syftPath?: string;
  ossNoticePath?: string;
};

export type AckConfig = {
  preset?: string;
  output: string;
  workDir?: string;
  scanPaths?: string[];
  scan?: ScanConfig;
  xcode?: XcodeConfig;
  pipeline?: PipelineConfig;
  syft?: { extraArgs?: string[] };
  tools?: ToolsConfig;
};

export type GenerateOverrides = {
  preset?: string;
  out?: string;
  appPath?: string;
};

export function loadMergedAckConfig(
  packageRoot: string,
  configPath: string,
  overrides: GenerateOverrides = {},
): AckConfig {
  const hostRaw = JSON.parse(readFileSync(configPath, "utf8")) as Record<string, unknown>;
  const presetName =
    overrides.preset ?? (typeof hostRaw.preset === "string" ? hostRaw.preset : undefined);

  if (!presetName || !isPresetName(presetName)) {
    throw new Error(`invalid or missing preset in ${configPath}`);
  }

  const defaults = JSON.parse(
    readFileSync(join(packageRoot, "presets", presetName, "defaults.json"), "utf8"),
  ) as Record<string, unknown>;

  const merged = mergeHostConfig(defaults, {
    ...hostRaw,
    ...(overrides.preset ? { preset: overrides.preset } : {}),
  }) as AckConfig;

  if (overrides.out) {
    merged.output = overrides.out;
  }

  if (!merged.output) {
    throw new Error("config missing required field: output");
  }

  if (overrides.appPath) {
    merged.xcode = { ...merged.xcode, appPath: overrides.appPath };
  }

  if (!merged.workDir) {
    merged.workDir = "build/oss-notice";
  }

  merged.preset = presetName;

  return merged;
}
