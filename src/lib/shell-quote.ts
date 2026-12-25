/**
 * POSIX sh 向けの単一引数クォート（`verbose` / `dry-run` 表示の再現用）。
 * 実コマンド実行は {@link ../adapters/exec.js} の `spawnSync(..., { shell: false })` で argv 配列を渡す。
 */
export function shellQuote(arg: string): string {
  if (arg === "") {
    return "''";
  }
  if (/^[A-Za-z0-9_@%+=:,./-]+$/.test(arg)) {
    return arg;
  }
  const embeddedSingleQuote = "'\"'\"'";
  return `'${arg.replace(/'/g, embeddedSingleQuote)}'`;
}

export function formatCommandLine(executable: string, args: string[]): string {
  return [shellQuote(executable), ...args.map(shellQuote)].join(" ");
}
