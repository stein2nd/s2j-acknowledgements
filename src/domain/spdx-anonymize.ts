import { homedir } from "node:os";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import type { PackageOverride } from "./ack-config.js";
import {
  applyHostPackageLicenseToSpdx,
  isBlankOrUnknownSpdxLicense,
} from "./host-package-license.js";
import { applyPackageOverridesToSpdx, type PackageOverrideWarning } from "./package-overrides.js";

export type SpdxAnonymizeContext = {
  hostRoot: string;
  targets: { label: string; absolutePath: string }[];
};

export type PathReplacement = { from: string; to: string };

/** Longest paths first so nested prefixes are not partially left behind. */
export function buildSpdxPathReplacements(ctx: SpdxAnonymizeContext): PathReplacement[] {
  const replacements: PathReplacement[] = [];
  const seen = new Set<string>();

  const add = (from: string, to: string) => {
    const abs = resolve(from);
    if (abs.length < 2 || seen.has(abs)) return;
    seen.add(abs);
    replacements.push({ from: abs, to });
  };

  for (const t of ctx.targets) {
    add(t.absolutePath, `{SCAN:${t.label}}`);
  }
  add(ctx.hostRoot, "{HOST_ROOT}");

  const home = homedir();
  if (home) {
    add(home, "{HOME}");
  }

  return replacements.sort((a, b) => b.from.length - a.from.length);
}

export function anonymizeString(value: string, replacements: PathReplacement[]): string {
  let out = value;
  for (const { from, to } of replacements) {
    if (out.includes(from)) {
      out = out.split(from).join(to);
    }
  }
  return out;
}

export function anonymizeSpdxValue(value: unknown, replacements: PathReplacement[]): unknown {
  if (typeof value === "string") {
    return anonymizeString(value, replacements);
  }
  if (Array.isArray(value)) {
    return value.map((entry) => anonymizeSpdxValue(entry, replacements));
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      out[key] = anonymizeSpdxValue(entry, replacements);
    }
    return out;
  }
  return value;
}

/** True when Syft used a filesystem path as the SPDX package `name` (not a component id). */
export function isPathLikePackageName(name: string): boolean {
  const n = name.trim();
  if (!n) return false;
  if (n.startsWith("/")) return true;
  if (/^[A-Za-z]:[\\/]/.test(n)) return true;
  if (/^\{(HOME|HOST_ROOT)\}(\/|$)/.test(n)) return true;
  if (/^\{SCAN:[^}]+\}(\/|$)/.test(n)) return true;
  return false;
}

/**
 * Syft often emits the scanned `.app` as a path-shaped `packages[].name`. After anonymization
 * that becomes `{SCAN:app}` and would be removed by {@link prunePathLikePackages}. Rename the
 * app-root row to the Notice product name so host license patching and onot Components work.
 */
export function renameAnonymizedAppRootPackages(
  doc: Record<string, unknown>,
  productPackageName: string | undefined,
): number {
  const want = productPackageName?.trim();
  if (!want) return 0;
  const packages = doc.packages;
  if (!Array.isArray(packages)) return 0;

  let renamed = 0;
  for (const pkg of packages) {
    if (!pkg || typeof pkg !== "object") continue;
    const rec = pkg as Record<string, unknown>;
    const name = rec.name;
    if (typeof name !== "string") continue;
    if (name.trim() !== "{SCAN:app}") continue;
    rec.name = want;
    renamed++;
  }
  return renamed;
}

function isWeakSpdxVersion(version: unknown): boolean {
  if (version === undefined || version === null) return true;
  if (typeof version !== "string") return true;
  const s = version.trim();
  if (!s) return true;
  const upper = s.toUpperCase();
  return upper === "UNKNOWN" || upper === "NOASSERTION" || upper === "NONE";
}

function hostPackageVersionRank(version: unknown): number {
  return isWeakSpdxVersion(version) ? 0 : 1;
}

/**
 * Syft `.app` scans may emit both `{SCAN:app}` (renamed to the product) and a metadata row with the
 * same `packages[].name` but a weak `versionInfo` (e.g. UNKNOWN). onot then lists duplicate Components rows.
 */
function isWordPressPluginPackageSource(sourceInfo: unknown): boolean {
  return typeof sourceInfo === "string" && sourceInfo.includes("wordpress plugin");
}

function isHostNodeManifestPackageSource(sourceInfo: unknown): boolean {
  return (
    typeof sourceInfo === "string" &&
    (sourceInfo.includes("node module manifest") || sourceInfo.includes("package-lock.json"))
  );
}

function hostPackageVersionsCompatible(a: unknown, b: unknown): boolean {
  if (isWeakSpdxVersion(a) || isWeakSpdxVersion(b)) return true;
  if (typeof a !== "string" || typeof b !== "string") return false;
  return a.trim() === b.trim();
}

function preferSpdxLicenseDeclared(current: unknown, candidate: unknown): string | undefined {
  if (typeof candidate !== "string" || !candidate.trim()) return undefined;
  const cand = candidate.trim();
  const cur = typeof current === "string" ? current.trim() : "";
  if (!cur || isBlankOrUnknownSpdxLicense(current)) return cand;
  if (cur.startsWith("LicenseRef-") && !cand.startsWith("LicenseRef-")) return cand;
  return undefined;
}

/**
 * WordPress: Syft emits a plugin-header row (`noticeProductName`, often `LicenseRef-GPL`) and a
 * root `package.json` manifest row (npm `name`, SPDX license). Merge to one Components row.
 */
export function reconcileWordPressHostProductPackages(
  doc: Record<string, unknown>,
  options: { productName: string; hostManifestName?: string },
): number {
  const productName = options.productName.trim();
  const manifestName = options.hostManifestName?.trim();
  if (!productName || !manifestName || productName === manifestName) return 0;

  const packages = doc.packages;
  if (!Array.isArray(packages)) return 0;

  let pluginRow: Record<string, unknown> | undefined;
  let manifestRow: Record<string, unknown> | undefined;

  for (const pkg of packages) {
    if (!pkg || typeof pkg !== "object") continue;
    const rec = pkg as Record<string, unknown>;
    const name = typeof rec.name === "string" ? rec.name.trim() : "";

    if (name === productName) {
      pluginRow = rec;
    } else if (isWordPressPluginPackageSource(rec.sourceInfo) && !pluginRow) {
      pluginRow = rec;
    } else if (name === manifestName && isHostNodeManifestPackageSource(rec.sourceInfo)) {
      manifestRow = rec;
    }
  }

  if (!pluginRow || !manifestRow) return 0;
  if (!hostPackageVersionsCompatible(pluginRow.versionInfo, manifestRow.versionInfo)) return 0;

  const winner: Record<string, unknown> = { ...pluginRow };
  winner.name = productName;

  if (isWeakSpdxVersion(winner.versionInfo) && !isWeakSpdxVersion(manifestRow.versionInfo)) {
    winner.versionInfo = manifestRow.versionInfo;
  }

  const licensePick = preferSpdxLicenseDeclared(
    winner.licenseDeclared,
    manifestRow.licenseDeclared,
  );
  if (licensePick) {
    winner.licenseDeclared = licensePick;
  }

  const rest = packages.filter((pkg) => pkg !== pluginRow && pkg !== manifestRow);
  doc.packages = [...rest, winner];
  return 1;
}

function isBlankOrUnknownSpdxCopyright(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value !== "string") return true;
  const s = value.trim();
  if (!s) return true;
  const upper = s.toUpperCase();
  return upper === "UNKNOWN" || upper === "NOASSERTION" || upper === "NONE";
}

function mergeSpdxPackageRowsPreferStrongVersion(
  rows: Record<string, unknown>[],
): Record<string, unknown> {
  const sorted = [...rows].sort(
    (a, b) => hostPackageVersionRank(b.versionInfo) - hostPackageVersionRank(a.versionInfo),
  );
  const winner = { ...sorted[0] };
  for (const row of sorted.slice(1)) {
    const license = row.licenseDeclared;
    if (
      isWeakSpdxVersion(winner.licenseDeclared) &&
      typeof license === "string" &&
      license.trim() &&
      !isWeakSpdxVersion(license)
    ) {
      winner.licenseDeclared = license;
    }
    const copyright = row.copyrightText;
    if (
      isBlankOrUnknownSpdxCopyright(winner.copyrightText) &&
      typeof copyright === "string" &&
      copyright.trim() &&
      !isBlankOrUnknownSpdxCopyright(copyright)
    ) {
      winner.copyrightText = copyright;
    }
  }
  return winner;
}

export function collapseHostProductPackages(
  doc: Record<string, unknown>,
  productPackageName: string | undefined,
): number {
  const want = productPackageName?.trim();
  if (!want) return 0;
  const packages = doc.packages;
  if (!Array.isArray(packages)) return 0;

  const matching: Record<string, unknown>[] = [];
  const rest: unknown[] = [];
  for (const pkg of packages) {
    if (!pkg || typeof pkg !== "object") {
      rest.push(pkg);
      continue;
    }
    const rec = pkg as Record<string, unknown>;
    const name = rec.name;
    if (typeof name === "string" && name.trim() === want) {
      matching.push(rec);
    } else {
      rest.push(pkg);
    }
  }
  if (matching.length <= 1) return 0;

  doc.packages = [...rest, mergeSpdxPackageRowsPreferStrongVersion(matching)];
  return matching.length - 1;
}

/**
 * npm `file:` / `link:` deps often appear twice: lock catalog row (`versionInfo` UNKNOWN) plus
 * a manifest scan from `node_modules/<pkg>` (concrete version). Drop the weak row when both exist.
 */
export function collapseWeakDuplicatePackagesByName(doc: Record<string, unknown>): number {
  const packages = doc.packages;
  if (!Array.isArray(packages)) return 0;

  const byName = new Map<string, Record<string, unknown>[]>();
  for (const pkg of packages) {
    if (!pkg || typeof pkg !== "object") continue;
    const name = (pkg as { name?: string }).name;
    if (typeof name !== "string" || !name.trim()) continue;
    const key = name.trim();
    const group = byName.get(key) ?? [];
    group.push(pkg as Record<string, unknown>);
    byName.set(key, group);
  }

  let collapsed = 0;
  const out: unknown[] = [];
  const emitted = new Set<string>();

  for (const pkg of packages) {
    if (!pkg || typeof pkg !== "object") {
      out.push(pkg);
      continue;
    }
    const name = (pkg as { name?: string }).name;
    if (typeof name !== "string" || !name.trim()) {
      out.push(pkg);
      continue;
    }
    const key = name.trim();
    if (emitted.has(key)) continue;
    emitted.add(key);

    const group = byName.get(key) ?? [pkg as Record<string, unknown>];
    if (group.length <= 1) {
      out.push(group[0]);
      continue;
    }
    const hasStrong = group.some((row) => !isWeakSpdxVersion(row.versionInfo));
    const hasWeak = group.some((row) => isWeakSpdxVersion(row.versionInfo));
    if (hasStrong && hasWeak) {
      out.push(mergeSpdxPackageRowsPreferStrongVersion(group));
      collapsed += group.length - 1;
    } else {
      out.push(...group);
    }
  }

  doc.packages = out;
  return collapsed;
}

export function prunePathLikePackages(doc: Record<string, unknown>): number {
  const packages = doc.packages;
  if (!Array.isArray(packages)) return 0;
  const before = packages.length;
  doc.packages = packages.filter((pkg) => {
    if (!pkg || typeof pkg !== "object") return true;
    const name = (pkg as { name?: string }).name;
    if (typeof name !== "string") return true;
    return !isPathLikePackageName(name);
  });
  return before - (doc.packages as unknown[]).length;
}

/** Glob-like SPDX package `name` match (`actions/*`, exact names). */
export function matchesNoticeDenylist(name: string, patterns: string[]): boolean {
  const n = name.trim();
  if (!n || patterns.length === 0) return false;
  for (const pattern of patterns) {
    const p = pattern.trim();
    if (!p) continue;
    if (p.endsWith("/*")) {
      if (n.startsWith(p.slice(0, -1))) return true;
      continue;
    }
    if (p.includes("*")) {
      const re = new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
      if (re.test(n)) return true;
      continue;
    }
    if (n === p) return true;
  }
  return false;
}

export function pruneNoticeDenylistPackages(
  doc: Record<string, unknown>,
  patterns: string[],
): number {
  if (patterns.length === 0) return 0;
  const packages = doc.packages;
  if (!Array.isArray(packages)) return 0;
  const before = packages.length;
  doc.packages = packages.filter((pkg) => {
    if (!pkg || typeof pkg !== "object") return true;
    const name = (pkg as { name?: string }).name;
    if (typeof name !== "string") return true;
    return !matchesNoticeDenylist(name, patterns);
  });
  return before - (doc.packages as unknown[]).length;
}

export type HostPackageLicenseSpdx = {
  packageName: string;
  licenseId: string;
};

export type PrepareSpdxResult = {
  droppedPathPackages: number;
  droppedNoticePackages: number;
  reconciledWordPressHostPackages: number;
  collapsedHostProductPackages: number;
  collapsedWeakDuplicatePackages: number;
  hostLicensePackagesPatched: number;
  hostLicenseMatchingRows: number;
  copyrightTextCollapsedRows: number;
  packageOverridesPatched: number;
  packageOverridesMatchedRules: number;
  packageOverrideWarnings: PackageOverrideWarning[];
  packageOverridesForceRuleIndices: number[];
};

/** Collapse multiline SPDX copyrightText for Markdown pipe tables (oss-notice). */
export function collapseSpdxCopyrightTextForNoticeTables(doc: Record<string, unknown>): number {
  const packages = doc.packages;
  if (!Array.isArray(packages)) {
    return 0;
  }

  let patched = 0;
  for (const pkg of packages) {
    if (!pkg || typeof pkg !== "object") continue;
    const rec = pkg as Record<string, unknown>;
    const raw = rec.copyrightText;
    if (typeof raw !== "string" || !raw.includes("\n")) continue;
    const collapsed = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join("; ");
    if (collapsed !== raw) {
      rec.copyrightText = collapsed;
      patched++;
    }
  }
  return patched;
}

/** Internal SPDX document name when no product name is configured (onot: OSS Notice for host-sbom). */
export const SPDX_GENERIC_DOCUMENT_NAME = "host-sbom";

export type PrepareSpdxOptions = {
  noticeDenylist?: string[];
  /** SPDX `name` after merge; onot uses this for the Notice title (e.g. OSS Notice for …). */
  documentName?: string;
  /** Host `package.json` `name` — WordPress npm 行との統合用。 */
  hostManifestName?: string;
  /** Host app row in Components (SPDX `packages[].name` === `documentName`). */
  hostPackageLicense?: HostPackageLicenseSpdx;
  packageOverrides?: PackageOverride[];
};

/** `xcode.productName` → SPDX document name (strip `.app` if present). */
export function spdxDocumentNameFromProductName(productName: string): string {
  return productName.endsWith(".app") ? productName.slice(0, -4) : productName;
}

/**
 * Anonymize paths, drop path-shaped package rows, then write SPDX for Feluda / onot.
 */
export function prepareSpdxFile(
  filePath: string,
  ctx: SpdxAnonymizeContext,
  options: PrepareSpdxOptions = {},
): PrepareSpdxResult {
  const replacements = buildSpdxPathReplacements(ctx);
  const doc = JSON.parse(readFileSync(filePath, "utf8")) as Record<string, unknown>;
  const anon = anonymizeSpdxValue(doc, replacements) as Record<string, unknown>;

  if (anon.name === "merged-sbom") {
    const want = options.documentName?.trim();
    anon.name = want ? want : SPDX_GENERIC_DOCUMENT_NAME;
  }

  renameAnonymizedAppRootPackages(anon, options.documentName);
  const reconciledWordPressHostPackages = reconcileWordPressHostProductPackages(anon, {
    productName: options.documentName ?? "",
    hostManifestName: options.hostManifestName,
  });
  const collapsedHostProductPackages = collapseHostProductPackages(anon, options.documentName);
  const collapsedWeakDuplicatePackages = collapseWeakDuplicatePackagesByName(anon);

  const droppedPathPackages = prunePathLikePackages(anon);
  const noticeDenylist = options.noticeDenylist ?? [];
  const droppedNoticePackages = pruneNoticeDenylistPackages(anon, noticeDenylist);

  let hostLicensePackagesPatched = 0;
  let hostLicenseMatchingRows = 0;
  if (options.hostPackageLicense) {
    const hostLicense = applyHostPackageLicenseToSpdx(anon, options.hostPackageLicense);
    hostLicensePackagesPatched = hostLicense.patched;
    hostLicenseMatchingRows = hostLicense.matchingRows;
  }

  const overrideResult = applyPackageOverridesToSpdx(anon, options.packageOverrides, {
    skipProductDocumentName: options.documentName?.trim(),
  });

  const copyrightTextCollapsedRows = collapseSpdxCopyrightTextForNoticeTables(anon);

  writeFileSync(filePath, `${JSON.stringify(anon, null, 2)}\n`, "utf8");
  return {
    droppedPathPackages,
    droppedNoticePackages,
    reconciledWordPressHostPackages,
    collapsedHostProductPackages,
    collapsedWeakDuplicatePackages,
    hostLicensePackagesPatched,
    hostLicenseMatchingRows,
    copyrightTextCollapsedRows,
    packageOverridesPatched: overrideResult.patchedRows,
    packageOverridesMatchedRules: overrideResult.matchedRules,
    packageOverrideWarnings: overrideResult.warnings,
    packageOverridesForceRuleIndices: overrideResult.forceRuleIndices,
  };
}
