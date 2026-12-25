import { runCommand } from "../adapters/exec.js";
import { formatCommandLine } from "../lib/shell-quote.js";
import { resolveSyftExecutable } from "../lib/syft-path.js";
import { buildSyftScanArgv } from "./syft-scan-args.js";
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

  const args = buildSyftScanArgv({
    scanDir: options.target.absolutePath,
    outputFile: options.outputFile,
    excludes: options.excludes,
    extraArgs: options.extraArgs,
  });

  const command = formatCommandLine(resolved.path, args);
  if (options.verbose) {
    console.error(command);
  }

  const result = runCommand(resolved.path, args);
  if (!result.ok) {
    if (result.stderr) {
      console.error(result.stderr);
    } else {
      console.error(
        `syft failed for ${options.target.label} (exit ${result.status ?? "?"}; re-run with --verbose or drop -q to see Syft logs)`,
      );
    }
  }

  return {
    ok: result.ok,
    exitCode: result.status ?? 1,
    command,
  };
}
