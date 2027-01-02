import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import { copyArtifactFile } from "../adapters/copy-artifact.js";
import type { AckConfig } from "../domain/ack-config.js";
import {
  emitNoticeDocumentNameWarnings,
  resolveNoticeDocumentName,
} from "../domain/notice-document-name.js";
import { readHostPackageLicense, readHostPackageName } from "../domain/host-package-license.js";
import { formatPackageOverrideWarnings } from "../domain/package-overrides.js";
import { prepareSpdxFile } from "../domain/spdx-anonymize.js";
import { intermediatePathsToRemove, isOutputInsideWorkDir } from "../domain/workdir-cleanup.js";
import { runFeludaPass } from "./feluda.js";
import { resolveNoticeEngine } from "../domain/notice-engine.js";
import { resolveOssNoticeExecutable } from "../lib/oss-notice-path.js";
import { resolveOnotExecutable } from "../lib/onot-path.js";
import {
  findOnotMarkdown,
  findOnotNoticeJson,
  resolveNoticePayloadOutputPath,
} from "./onot-output.js";
import { runNoticeGenerate } from "./notice-generate.js";
import { resolveScanTargets } from "./scan-targets.js";
import { mergeSpdxDocuments } from "./spdx-merge.js";
import { formatCommandLine } from "../lib/shell-quote.js";
import { buildSyftScanArgv } from "./syft-scan-args.js";
import { ensureSyftOnPath, runSyftScan } from "./syft.js";

export type PipelineOptions = {
  hostRoot: string;
  config: AckConfig;
  dryRun: boolean;
  skipFeluda: boolean;
  keepIntermediate: boolean;
  verbose: boolean;
};

export type PipelinePlan = {
  targets: { label: string; absolutePath: string }[];
  workDir: string;
  sbomPath: string;
  /** Directory passed to onot `generate -o` (onot writes `OSS_Notice_*.md` inside). */
  onotOutputDir: string;
  outputPath: string;
  syftCommands: string[];
  feluda: boolean;
  noticeCommand: string;
  noticeEngine: "onot" | "oss-notice";
};

export function planPipeline(
  hostRoot: string,
  config: AckConfig,
  options?: { verbose?: boolean },
): PipelinePlan | { error: string } {
  const resolved = resolveScanTargets(hostRoot, config, { verbose: options?.verbose });
  if (!resolved.ok) {
    return { error: resolved.message };
  }

  const workDir = resolve(hostRoot, config.workDir ?? "build/oss-notice");
  const sbomPath = join(workDir, "sbom.spdx.json");
  const onotOutputDir = join(workDir, "onot-notice");
  const outputPath = resolve(hostRoot, config.output);

  const venvPath = config.tools?.venvPath ?? "venv";
  const onotConfig = config.pipeline?.onotConfig ?? "onot.yaml";
  const engine = resolveNoticeEngine(config.pipeline);

  let noticeExe: string;
  if (engine === "oss-notice") {
    const resolvedExe = resolveOssNoticeExecutable(hostRoot, config.tools?.ossNoticePath);
    noticeExe = resolvedExe?.path ?? "s2j-oss-notice";
  } else {
    const onotExe = join(hostRoot, venvPath, "bin", "onot");
    const resolvedOnot = resolveOnotExecutable(hostRoot, venvPath, config.tools?.onotPath);
    noticeExe = resolvedOnot?.path ?? (existsSync(onotExe) ? onotExe : "onot");
  }

  const excludes = config.scan?.exclude ?? [];
  const syftExtraArgs = config.syft?.extraArgs ?? [];

  const noticeArgv = ["generate", "-i", sbomPath];
  if (engine === "oss-notice") {
    noticeArgv.push("-f", "notice-json", "-f", "md");
  } else {
    noticeArgv.push("-f", "md");
  }
  noticeArgv.push("-o", onotOutputDir, "--config", onotConfig);

  return {
    targets: resolved.targets,
    workDir,
    sbomPath,
    onotOutputDir,
    outputPath,
    syftCommands: resolved.targets.map((t, i) => {
      const partial = join(workDir, `sbom.partial-${i}.spdx.json`);
      const argv = buildSyftScanArgv({
        scanDir: t.absolutePath,
        outputFile: partial,
        excludes,
        extraArgs: syftExtraArgs,
      });
      return formatCommandLine("syft", argv);
    }),
    feluda: config.pipeline?.feluda === true,
    noticeEngine: engine,
    noticeCommand: formatCommandLine(`${noticeExe}`, noticeArgv),
  };
}

export function runPipeline(options: PipelineOptions): number {
  const plan = planPipeline(options.hostRoot, options.config, { verbose: options.verbose });
  if ("error" in plan) {
    console.error(`error: ${plan.error}`);
    return 2;
  }

  const noticeName = resolveNoticeDocumentName(options.config, {
    hostRoot: options.hostRoot,
  });
  emitNoticeDocumentNameWarnings(noticeName);

  if (options.dryRun) {
    console.log("dry-run: host root", options.hostRoot);
    console.log("dry-run: workDir", plan.workDir);
    console.log("dry-run: targets");
    for (const t of plan.targets) {
      console.log(`  - [${t.label}] ${t.absolutePath}`);
    }
    console.log("dry-run: syft commands (one per target)");
    for (const c of plan.syftCommands) {
      console.log(`  ${c}`);
    }
    console.log("dry-run: merged SBOM →", plan.sbomPath);
    console.log("dry-run: SPDX document name →", noticeName.documentName);
    console.log("dry-run: feluda", options.skipFeluda ? "skipped (--skip-feluda)" : plan.feluda);
    console.log(`dry-run: notice engine (${plan.noticeEngine}) →`, plan.noticeCommand);
    console.log("dry-run: copy notice output dir →", plan.outputPath);
    return 0;
  }

  const configuredSyftPath = options.config.tools?.syftPath;
  if (!ensureSyftOnPath(options.hostRoot, configuredSyftPath)) {
    if (configuredSyftPath?.trim()) {
      console.error(`error: syft not found at tools.syftPath (${configuredSyftPath})`);
    } else {
      console.error("error: syft not found on PATH (brew install syft or set tools.syftPath)");
    }
    return 127;
  }

  mkdirSync(plan.workDir, { recursive: true });

  const excludes = options.config.scan?.exclude ?? [];
  const extraArgs = options.config.syft?.extraArgs ?? [];
  const partialSboms: string[] = [];

  for (let i = 0; i < plan.targets.length; i++) {
    const target = plan.targets[i];
    const partial = join(plan.workDir, `sbom.partial-${i}.spdx.json`);
    const result = runSyftScan({
      hostRoot: options.hostRoot,
      syftPath: configuredSyftPath,
      target,
      outputFile: partial,
      excludes,
      extraArgs,
      verbose: options.verbose,
    });
    if (!result.ok) {
      return result.exitCode === 127 ? 127 : 1;
    }
    partialSboms.push(partial);
  }

  mergeSpdxDocuments(partialSboms, plan.sbomPath);
  const noticeDenylist = options.config.pipeline?.noticeDenylist ?? [];
  const documentName = noticeName.isGeneric ? undefined : noticeName.documentName;
  const pipeline = options.config.pipeline;
  const applyHostLicense = pipeline?.applyHostPackageLicense !== false;
  const pkgRel = pipeline?.hostPackageJson?.trim() || "package.json";
  const hostManifestName = readHostPackageName(options.hostRoot, pkgRel);
  let hostLicenseId = pipeline?.hostPackageLicense?.trim();
  if (applyHostLicense && !hostLicenseId) {
    hostLicenseId = readHostPackageLicense(options.hostRoot, pkgRel);
  }
  const hostPackageLicense =
    documentName && hostLicenseId
      ? { packageName: documentName, licenseId: hostLicenseId }
      : undefined;
  if (applyHostLicense && hostLicenseId && !documentName) {
    console.warn(
      "warn: host package license found but notice product name is unset (host-sbom); skipping Components license patch",
    );
  }
  if (applyHostLicense && documentName && !hostLicenseId) {
    console.warn(`warn: no license in ${pkgRel} for host package ${documentName}`);
  }

  const spdxPrep = prepareSpdxFile(
    plan.sbomPath,
    {
      hostRoot: options.hostRoot,
      targets: plan.targets,
    },
    {
      noticeDenylist,
      documentName,
      hostManifestName,
      hostPackageLicense,
      packageOverrides: pipeline?.packageOverrides,
    },
  );
  for (const line of formatPackageOverrideWarnings(spdxPrep.packageOverrideWarnings)) {
    console.warn(line);
  }
  for (const idx of spdxPrep.packageOverridesForceRuleIndices) {
    console.error(`info: packageOverrides[${idx}]: force mode applied`);
  }
  const overrideRuleCount = pipeline?.packageOverrides?.length ?? 0;
  if (options.verbose && overrideRuleCount > 0) {
    console.error(
      `verbose: packageOverrides: patched ${spdxPrep.packageOverridesPatched} row(s) from ${spdxPrep.packageOverridesMatchedRules}/${overrideRuleCount} rule(s)`,
    );
  }
  if (options.verbose) {
    console.error(
      `verbose: SPDX prepared (${plan.sbomPath}, reconciled ${spdxPrep.reconciledWordPressHostPackages} wordpress host dup(s), collapsed ${spdxPrep.collapsedHostProductPackages} host dup(s), collapsed ${spdxPrep.collapsedWeakDuplicatePackages} weak npm dup(s), dropped ${spdxPrep.droppedPathPackages} path-like, ${spdxPrep.droppedNoticePackages} notice-denylist, host license patched ${spdxPrep.hostLicensePackagesPatched} package(s), copyright collapsed ${spdxPrep.copyrightTextCollapsedRows} row(s))`,
    );
  } else {
    if (spdxPrep.droppedPathPackages > 0) {
      console.error(
        `info: dropped ${spdxPrep.droppedPathPackages} path-like SPDX package(s) before onot`,
      );
    }
    if (spdxPrep.droppedNoticePackages > 0) {
      console.error(
        `info: dropped ${spdxPrep.droppedNoticePackages} notice-denylist SPDX package(s) before onot`,
      );
    }
    if (spdxPrep.packageOverridesPatched > 0) {
      console.error(
        `info: packageOverrides patched ${spdxPrep.packageOverridesPatched} SPDX row(s)`,
      );
    }
    if (spdxPrep.hostLicensePackagesPatched > 0) {
      console.error(
        `info: set licenseDeclared on ${spdxPrep.hostLicensePackagesPatched} host package row(s) from package.json`,
      );
    } else if (hostPackageLicense && spdxPrep.hostLicenseMatchingRows === 0) {
      console.warn(
        `warn: host license ${hostLicenseId} was not applied (no SPDX package named ${documentName})`,
      );
    }
  }

  const useFeluda = plan.feluda && !options.skipFeluda;
  if (useFeluda) {
    const feluda = runFeludaPass(plan.sbomPath, {
      verbose: options.verbose,
      feludaArgs: options.config.pipeline?.feludaArgs,
    });
    if (!feluda.ok) {
      return feluda.exitCode;
    }
  }

  const noticeEngine = resolveNoticeEngine(options.config.pipeline);
  const deprecatedLocale = options.config.pipeline?.noticeLocale?.trim();
  if (noticeEngine === "oss-notice" && deprecatedLocale) {
    console.warn(
      "warn: pipeline.noticeLocale is deprecated (ADR-010) and ignored; use display-time l10n (@s2j/oss-notice ADR-008)",
    );
  }

  const notice = runNoticeGenerate({
    engine: noticeEngine,
    hostRoot: options.hostRoot,
    venvPath: options.config.tools?.venvPath ?? "venv",
    onotPath: options.config.tools?.onotPath,
    ossNoticePath: options.config.tools?.ossNoticePath,
    sbomPath: plan.sbomPath,
    onotConfigRel: options.config.pipeline?.onotConfig,
    outputDir: plan.onotOutputDir,
    verbose: options.verbose,
  });
  if (!notice.ok) {
    return notice.exitCode === 127 ? 127 : 1;
  }

  if (noticeEngine === "oss-notice") {
    const noticeJsonFile = findOnotNoticeJson(plan.onotOutputDir);
    if (!noticeJsonFile) {
      console.error(`error: s2j-oss-notice produced no .notice.json under ${plan.onotOutputDir}`);
      return 1;
    }
    const payloadDest = resolveNoticePayloadOutputPath(plan.outputPath);
    mkdirSync(dirname(payloadDest), { recursive: true });
    copyArtifactFile(noticeJsonFile, payloadDest);
    console.log(`wrote ${payloadDest}`);

    const noticeFile = findOnotMarkdown(plan.onotOutputDir);
    if (noticeFile) {
      mkdirSync(dirname(plan.outputPath), { recursive: true });
      copyArtifactFile(noticeFile, plan.outputPath);
      console.log(`wrote ${plan.outputPath}`);
    }
  } else {
    const noticeFile = findOnotMarkdown(plan.onotOutputDir);
    if (!noticeFile) {
      console.error(`error: onot produced no .md under ${plan.onotOutputDir}`);
      return 1;
    }

    mkdirSync(dirname(plan.outputPath), { recursive: true });
    copyArtifactFile(noticeFile, plan.outputPath);
    console.log(`wrote ${plan.outputPath}`);
  }

  if (!options.keepIntermediate) {
    if (isOutputInsideWorkDir(plan.outputPath, plan.workDir)) {
      for (const path of intermediatePathsToRemove(
        { partialSboms, sbomPath: plan.sbomPath, onotOutputDir: plan.onotOutputDir },
        plan.outputPath,
      )) {
        try {
          const st = statSync(path);
          rmSync(path, st.isDirectory() ? { recursive: true, force: true } : { force: true });
        } catch {
          console.warn(`warn: could not remove ${path}`);
        }
      }
    } else {
      try {
        rmSync(plan.workDir, { recursive: true, force: true });
      } catch {
        console.warn(`warn: could not remove workDir ${plan.workDir}`);
      }
    }
  }

  return 0;
}
