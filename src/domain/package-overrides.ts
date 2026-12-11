import type { PackageOverride, PackageOverrideMode } from "./ack-config.js";
import {
  isBlankOrUnknownSpdxCopyrightText,
  isBlankOrUnknownSpdxLicense,
} from "./host-package-license.js";

export type PackageOverrideWarning =
  | { kind: "no-match"; ruleIndex: number; name: string; version: string }
  | { kind: "duplicate-rows"; ruleIndex: number; name: string; version: string; rowCount: number };

export type ApplyPackageOverridesResult = {
  patchedRows: number;
  matchedRules: number;
  warnings: PackageOverrideWarning[];
  forceRuleIndices: number[];
};

/** Static checks beyond JSON Schema (duplicate keys). */
export function validatePackageOverridesStatic(rules: PackageOverride[] | undefined): string[] {
  if (!rules?.length) return [];
  const errors: string[] = [];
  const seen = new Map<string, number>();
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    const name = rule.match?.name?.trim() ?? "";
    const version = rule.match?.version?.trim() ?? "";
    if (!name || !version) continue;
    const key = `${name}@${version}`;
    const prev = seen.get(key);
    if (prev !== undefined) {
      errors.push(
        `pipeline.packageOverrides[${i}]: duplicate match for ${key} (first at index ${prev})`,
      );
    } else {
      seen.set(key, i);
    }
    const hasLicense = typeof rule.license === "string" && rule.license.trim();
    const hasCopyright = typeof rule.copyright === "string" && rule.copyright.trim();
    if (!hasLicense && !hasCopyright) {
      errors.push(
        `pipeline.packageOverrides[${i}]: at least one of license or copyright is required`,
      );
    }
  }
  return errors;
}

function normalizeMode(mode: PackageOverrideMode | undefined): PackageOverrideMode {
  return mode === "force" ? "force" : "fill-unknown";
}

function shouldWriteLicense(
  mode: PackageOverrideMode,
  current: unknown,
  license: string | undefined,
): boolean {
  if (!license?.trim()) return false;
  if (mode === "force") return true;
  return isBlankOrUnknownSpdxLicense(current);
}

function shouldWriteCopyright(
  mode: PackageOverrideMode,
  current: unknown,
  copyright: string | undefined,
): boolean {
  if (!copyright?.trim()) return false;
  if (mode === "force") return true;
  return isBlankOrUnknownSpdxCopyrightText(current);
}

/**
 * Patches SPDX `packages[]` rows matching configured rules. Skips product row when
 * `skipProductDocumentName` matches `packages[].name`.
 */
export function applyPackageOverridesToSpdx(
  doc: Record<string, unknown>,
  rules: PackageOverride[] | undefined,
  options: { skipProductDocumentName?: string } = {},
): ApplyPackageOverridesResult {
  const warnings: PackageOverrideWarning[] = [];
  const forceRuleIndices: number[] = [];
  if (!rules?.length) {
    return { patchedRows: 0, matchedRules: 0, warnings, forceRuleIndices };
  }

  const packages = doc.packages;
  if (!Array.isArray(packages)) {
    return { patchedRows: 0, matchedRules: 0, warnings, forceRuleIndices };
  }

  const skipName = options.skipProductDocumentName?.trim();
  let patchedRows = 0;
  let matchedRules = 0;

  for (let ruleIndex = 0; ruleIndex < rules.length; ruleIndex++) {
    const rule = rules[ruleIndex];
    const wantName = rule.match.name.trim();
    const wantVersion = rule.match.version.trim();
    const mode = normalizeMode(rule.mode);
    const license = rule.license?.trim();
    const copyright = rule.copyright?.trim();

    const hits: Record<string, unknown>[] = [];
    for (const pkg of packages) {
      if (!pkg || typeof pkg !== "object") continue;
      const rec = pkg as Record<string, unknown>;
      const name = rec.name;
      const versionInfo = rec.versionInfo;
      if (typeof name !== "string" || typeof versionInfo !== "string") continue;
      if (name.trim() !== wantName || versionInfo.trim() !== wantVersion) continue;
      if (skipName && name.trim() === skipName) continue;
      hits.push(rec);
    }

    if (hits.length === 0) {
      warnings.push({ kind: "no-match", ruleIndex, name: wantName, version: wantVersion });
      continue;
    }
    if (hits.length > 1) {
      warnings.push({
        kind: "duplicate-rows",
        ruleIndex,
        name: wantName,
        version: wantVersion,
        rowCount: hits.length,
      });
    }

    matchedRules++;
    let rulePatchedAny = false;
    let ruleForced = false;

    for (const rec of hits) {
      let rowPatched = false;
      if (shouldWriteLicense(mode, rec.licenseDeclared, license)) {
        rec.licenseDeclared = license;
        rowPatched = true;
        if (mode === "force") ruleForced = true;
      }
      if (shouldWriteCopyright(mode, rec.copyrightText, copyright)) {
        rec.copyrightText = copyright;
        rowPatched = true;
        if (mode === "force") ruleForced = true;
      }
      if (rowPatched) {
        patchedRows++;
        rulePatchedAny = true;
      }
    }

    if (mode === "force" && rulePatchedAny && ruleForced) {
      forceRuleIndices.push(ruleIndex);
    }
  }

  return { patchedRows, matchedRules, warnings, forceRuleIndices };
}

export function formatPackageOverrideWarnings(warnings: PackageOverrideWarning[]): string[] {
  return warnings.map((w) => {
    if (w.kind === "no-match") {
      return `warn: packageOverrides[${w.ruleIndex}]: no SPDX row for ${w.name}@${w.version}`;
    }
    return `warn: packageOverrides[${w.ruleIndex}]: ${w.rowCount} SPDX rows for ${w.name}@${w.version}; applied to all`;
  });
}
