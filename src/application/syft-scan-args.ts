/**
 * Syft `scan` の argv を組み立てる（`spawnSync` 向け。シェル分割しない）。
 */

// Syft --exclude: globs must start with ./ or **; bare vendor/** is normalized to ./vendor/**
export function normalizeSyftExcludePattern(pattern: string): string {
  const p = pattern.trim();
  if (p === "") return p;
  if (p.startsWith("./") || p.startsWith("*/") || p.startsWith("**/")) {
    return p;
  }
  return `./${p.replace(/^\.\//, "")}`;
}

export function syftScanSourceArg(absoluteDir: string): string {
  // `syft scan path/to/dir` — `dir:` 接頭辞より空白を含むパスで安全
  return absoluteDir;
}

export function syftOutputFormatArg(outputFile: string): string {
  return `spdx-json=${outputFile}`;
}

export function buildSyftScanArgv(input: {
  scanDir: string;
  outputFile: string;
  excludes: string[];
  extraArgs: string[];
}): string[] {
  const args = [
    "scan",
    syftScanSourceArg(input.scanDir),
    "-o",
    syftOutputFormatArg(input.outputFile),
    "-q",
  ];

  for (const pattern of input.excludes) {
    args.push("--exclude", normalizeSyftExcludePattern(pattern));
  }

  args.push(...input.extraArgs);
  return args;
}
