import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

import { isUnresolvedBuildMacro, readPlistStringKey, type PlistKeyResult } from "./plist-key.js";

const DEFAULT_DISPLAY_KEY = "CFBundleDisplayName";

export type XcodegenDisplayNameResult =
  { ok: true; displayName: string; targetKey: string } | { ok: false; reason: string };

type TargetInfo = {
  type?: string;
  info?: {
    path?: string;
    properties?: Record<string, unknown>;
  };
};

function pickApplicationTarget(
  targets: Record<string, TargetInfo>,
  scheme: string | undefined,
): { key: string; target: TargetInfo } | { error: string } {
  const apps = Object.entries(targets).filter(([, t]) => t?.type === "application");
  if (apps.length === 0) {
    return { error: "no type: application target in project.yml" };
  }
  if (scheme?.trim()) {
    const hit = apps.find(([key]) => key === scheme.trim());
    if (!hit) {
      return { error: `no application target matching xcode.scheme "${scheme}"` };
    }
    return { key: hit[0], target: hit[1] };
  }
  if (apps.length === 1) {
    return { key: apps[0][0], target: apps[0][1] };
  }
  return { error: "multiple application targets; set xcode.scheme" };
}

function displayFromInfo(hostRoot: string, info: TargetInfo["info"]): PlistKeyResult {
  const props = info?.properties;
  const fromProps = props?.[DEFAULT_DISPLAY_KEY];
  if (typeof fromProps === "string" && fromProps.trim()) {
    const v = fromProps.trim();
    if (isUnresolvedBuildMacro(v)) {
      return { ok: false, reason: `CFBundleDisplayName is unresolved macro: ${v}` };
    }
    return { ok: true, value: v };
  }
  const plistPath = info?.path;
  if (typeof plistPath === "string" && plistPath.trim()) {
    return readPlistStringKey(hostRoot, plistPath.trim(), DEFAULT_DISPLAY_KEY);
  }
  return { ok: false, reason: "target has no info.properties.CFBundleDisplayName or info.path" };
}

/** ADR-007: `from: xcodegen-display-name` */
export function readXcodegenDisplayName(
  hostRoot: string,
  scheme: string | undefined,
): XcodegenDisplayNameResult {
  const ymlPath = join(hostRoot, "project.yml");
  if (!existsSync(ymlPath)) {
    return { ok: false, reason: "project.yml not found" };
  }
  let doc: unknown;
  try {
    doc = parse(readFileSync(ymlPath, "utf8"));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: `project.yml parse failed: ${msg}` };
  }
  if (typeof doc !== "object" || doc === null) {
    return { ok: false, reason: "project.yml root is not an object" };
  }
  const targets = (doc as { targets?: Record<string, TargetInfo> }).targets;
  if (!targets || typeof targets !== "object") {
    return { ok: false, reason: "project.yml has no targets" };
  }
  const picked = pickApplicationTarget(targets, scheme);
  if ("error" in picked) {
    return { ok: false, reason: picked.error };
  }
  const nameResult = displayFromInfo(hostRoot, picked.target.info);
  if (!nameResult.ok) {
    return { ok: false, reason: nameResult.reason };
  }
  const value = nameResult.value;
  if (isUnresolvedBuildMacro(value)) {
    return { ok: false, reason: `CFBundleDisplayName is unresolved macro: ${value}` };
  }
  return { ok: true, displayName: value, targetKey: picked.key };
}

/** ADR-007: `from: plist` */
export function readPlistDisplayName(
  hostRoot: string,
  relPath: string,
  key = DEFAULT_DISPLAY_KEY,
): XcodegenDisplayNameResult {
  const r = readPlistStringKey(hostRoot, relPath, key);
  if (!r.ok) {
    return { ok: false, reason: r.reason };
  }
  if (isUnresolvedBuildMacro(r.value)) {
    return { ok: false, reason: `plist ${key} is unresolved macro: ${r.value}` };
  }
  return { ok: true, displayName: r.value, targetKey: relPath };
}
