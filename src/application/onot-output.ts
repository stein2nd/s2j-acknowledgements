import { existsSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/**
 * onot `generate -o <dir>` writes `OSS_Notice_*.md` inside the directory.
 */
export function findOnotMarkdown(onotOutputPath: string): string | null {
  if (!existsSync(onotOutputPath)) return null;

  const stat = statSync(onotOutputPath);
  if (stat.isFile() && onotOutputPath.endsWith(".md")) {
    return onotOutputPath;
  }
  if (!stat.isDirectory()) return null;

  const mdFiles = readdirSync(onotOutputPath, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => join(onotOutputPath, e.name));

  if (mdFiles.length === 0) return null;
  if (mdFiles.length === 1) return mdFiles[0];

  return [...mdFiles].sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
}

/** `build/ACKNOWLEDGEMENTS.md` → `build/ACKNOWLEDGEMENTS.notice.json` (ADR-010). */
export function resolveNoticePayloadOutputPath(ackOutputPath: string): string {
  const base = basename(ackOutputPath);
  let stem = base;
  if (base.toLowerCase().endsWith(".md")) {
    stem = base.slice(0, -3);
  } else {
    const dot = base.lastIndexOf(".");
    if (dot > 0) {
      stem = base.slice(0, dot);
    }
  }
  return join(dirname(ackOutputPath), `${stem}.notice.json`);
}

/**
 * s2j-oss-notice `generate -f notice-json` writes `OSS_Notice_*.notice.json` inside the directory.
 */
export function findOnotNoticeJson(onotOutputPath: string): string | null {
  if (!existsSync(onotOutputPath)) return null;

  const stat = statSync(onotOutputPath);
  if (stat.isFile() && onotOutputPath.endsWith(".notice.json")) {
    return onotOutputPath;
  }
  if (!stat.isDirectory()) return null;

  const jsonFiles = readdirSync(onotOutputPath, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".notice.json"))
    .map((e) => join(onotOutputPath, e.name));

  if (jsonFiles.length === 0) return null;
  if (jsonFiles.length === 1) return jsonFiles[0];

  return [...jsonFiles].sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
}
