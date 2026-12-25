import { describe, expect, it } from "vitest";

import { buildSyftScanArgv, normalizeSyftExcludePattern } from "./syft-scan-args.js";

describe("normalizeSyftExcludePattern", () => {
  it("prefixes bare globs for Syft", () => {
    expect(normalizeSyftExcludePattern("vendor/**")).toBe("./vendor/**");
    expect(normalizeSyftExcludePattern("**/vendor/**")).toBe("**/vendor/**");
  });
});

describe("buildSyftScanArgv", () => {
  it("keeps scan dir and output as single argv tokens when paths contain spaces", () => {
    const argv = buildSyftScanArgv({
      scanDir: "/Users/me/Local Sites/site/app/public/wp-content/plugins/foo",
      outputFile:
        "/Users/me/Local Sites/site/app/public/wp-content/plugins/foo/build/oss-notice/sbom.partial-0.spdx.json",
      excludes: ["vendor/**"],
      extraArgs: ["--notice-filesystem-enrichment"],
    });

    expect(argv[0]).toBe("scan");
    expect(argv[1]).toBe("/Users/me/Local Sites/site/app/public/wp-content/plugins/foo");
    expect(argv).not.toContain("dir:");
    expect(argv[2]).toBe("-o");
    expect(argv[3]).toContain("spdx-json=");
    expect(argv[3]).toContain("Local Sites");
    expect(argv.at(-1)).toBe("--notice-filesystem-enrichment");
  });
});
