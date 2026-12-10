import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parsePlist } from "plist";

export type PlistKeyResult = { ok: true; value: string } | { ok: false; reason: string };

/** Read a string key from a host-relative plist (XML or binary). */
export function readPlistStringKey(hostRoot: string, relPath: string, key: string): PlistKeyResult {
  const abs = join(hostRoot, relPath);
  if (!existsSync(abs)) {
    return { ok: false, reason: `plist not found: ${relPath}` };
  }
  const fileBytes = readFileSync(abs);
  const isBinary =
    fileBytes.length >= 8 && fileBytes.subarray(0, 8).toString("ascii") === "bplist00";
  let parsed: unknown;
  try {
    parsed = parsePlist(isBinary ? fileBytes : fileBytes.toString("utf8"));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: `plist parse failed (${relPath}): ${msg}` };
  }
  if (typeof parsed !== "object" || parsed === null) {
    return { ok: false, reason: `plist root is not an object: ${relPath}` };
  }
  const record = parsed as Record<string, unknown>;
  const fieldValue = record[key];
  if (typeof fieldValue !== "string" || !fieldValue.trim()) {
    return { ok: false, reason: `plist key ${key} missing or empty in ${relPath}` };
  }
  return { ok: true, value: fieldValue.trim() };
}

export function isUnresolvedBuildMacro(value: string): boolean {
  return /^\$\([^)]+\)$/.test(value.trim());
}
