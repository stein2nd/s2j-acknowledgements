import { runCommand } from "../adapters/exec.js";
import { resolveSyftExecutable } from "../lib/syft-path.js";
import type { ScanTarget } from "./scan-targets.js";

export function resolveSyftForHost(
  hostRoot: string,
  syftPath?: string,
): ReturnType<typeof resolveSyftExecutable> {
  return resolveSyftExecutable(hostRoot, syftPath);
}

export function ensureSyftOnPath(hostRoot: string, syftPath?: string): string | null {
  return resolveSyftExecutable(hostRoot, syftPath)?.path ?? null;
}

export function runSyftScan(options: {
  hostRoot: string;
  syftPath?: string;
  target: ScanTarget;
  outputFile: string;
  excludes: string[];
  extraArgs: string[];
  verbose: boolean;
}): { ok: boolean; exitCode: number; command: string } {
  const resolved = resolveSyftExecutable(options.hostRoot, options.syftPath);
  if (!resolved) {
    return { ok: false, exitCode: 127, command: "syft" };
  }

  const args = [
    "scan",
    `dir:${options.target.absolutePath}`,
    "-o",
    `spdx-json=${options.outputFile}`,
    "-q",
  ];

  for (const pattern of options.excludes) {
    args.push("--exclude", pattern);
  }

  args.push(...options.extraArgs);

  const command = `${resolved.path} ${args.join(" ")}`;
  if (options.verbose) {
    console.error(command);
  }

  const result = runCommand(resolved.path, args);
  if (!result.ok) {
    console.error(result.stderr || `syft failed for ${options.target.label}`);
  }

  return {
    ok: result.ok,
    exitCode: result.status ?? 1,
    command,
  };
}
