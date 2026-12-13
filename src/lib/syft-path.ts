import { existsSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

import { which } from "../adapters/exec.js";

export type SyftResolveSource = "config" | "path";

export function resolveSyftExecutable(
  hostRoot: string,
  syftPath?: string,
): { path: string; source: SyftResolveSource } | null {
  const configured = syftPath?.trim();
  if (configured) {
    const candidate = isAbsolute(configured) ? configured : resolve(hostRoot, configured);
    if (existsSync(candidate)) {
      return { path: candidate, source: "config" };
    }
    return null;
  }

  const globalSyft = which("syft");
  if (globalSyft) {
    return { path: globalSyft, source: "path" };
  }
  return null;
}
