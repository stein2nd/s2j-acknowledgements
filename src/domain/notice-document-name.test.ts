import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";

import type { AckConfig } from "./ack-config.js";
import {
  emitNoticeDocumentNameWarnings,
  NOTICE_GENERIC_NAME_HINT,
  resolveNoticeDocumentName,
} from "./notice-document-name.js";
import { SPDX_GENERIC_DOCUMENT_NAME } from "./spdx-anonymize.js";

const fixturesRoot = join(dirname(fileURLToPath(import.meta.url)), "../../test/fixtures/xcodegen");

const base: AckConfig = {
  preset: "dir",
  output: "ACKNOWLEDGEMENTS.md",
};

describe("resolveNoticeDocumentName", () => {
  const hostRoot = join(fixturesRoot, "single-app-properties");

  it("prefers pipeline.noticeProductName over xcode.productName", () => {
    const config: AckConfig = {
      ...base,
      pipeline: { noticeProductName: "My Plugin" },
      xcode: { productName: "Other.app" },
    };
    const r = resolveNoticeDocumentName(config, { hostRoot });
    expect(r).toEqual({
      documentName: "My Plugin",
      isGeneric: false,
      source: "pipeline.noticeProductName",
    });
  });

  it("ignores ref when literal noticeProductName is set", () => {
    const config: AckConfig = {
      ...base,
      preset: "macos-app",
      pipeline: {
        noticeProductName: "Literal",
        noticeProductNameRef: { from: "xcodegen-display-name" },
      },
    };
    const r = resolveNoticeDocumentName(config, { hostRoot });
    expect(r.documentName).toBe("Literal");
    expect(r.refIgnoredBecauseLiteral).toBe(true);
  });

  it("resolves xcodegen-display-name ref", () => {
    const config: AckConfig = {
      ...base,
      preset: "macos-app",
      pipeline: { noticeProductNameRef: { from: "xcodegen-display-name" } },
    };
    const r = resolveNoticeDocumentName(config, { hostRoot });
    expect(r.documentName).toBe("Cozy Brew");
    expect(r.source).toBe("pipeline.noticeProductNameRef.xcodegen-display-name");
    expect(r.isGeneric).toBe(false);
  });

  it("resolves plist ref", () => {
    const plistHost = join(fixturesRoot, "single-app-plist");
    const config: AckConfig = {
      ...base,
      preset: "ios-app",
      pipeline: {
        noticeProductNameRef: { from: "plist", path: "App/Info.plist" },
      },
    };
    const r = resolveNoticeDocumentName(config, { hostRoot: plistHost });
    expect(r.documentName).toBe("From Plist");
    expect(r.source).toBe("pipeline.noticeProductNameRef.plist");
  });

  it("falls back to xcode.productName when ref fails", () => {
    const config: AckConfig = {
      ...base,
      preset: "macos-app",
      pipeline: { noticeProductNameRef: { from: "xcodegen-display-name" } },
      xcode: { productName: "CozyBrewApp.app" },
    };
    const r = resolveNoticeDocumentName(config, { hostRoot: "/nonexistent-host" });
    expect(r.documentName).toBe("CozyBrewApp");
    expect(r.source).toBe("xcode.productName");
    expect(r.refFailed).toBe(true);
    expect(r.isGeneric).toBe(false);
  });

  it("uses xcode.productName when noticeProductName is unset", () => {
    const config: AckConfig = {
      ...base,
      preset: "macos-app",
      xcode: { productName: "CozyBrewApp.app" },
    };
    const r = resolveNoticeDocumentName(config, { hostRoot });
    expect(r.documentName).toBe("CozyBrewApp");
    expect(r.isGeneric).toBe(false);
    expect(r.source).toBe("xcode.productName");
  });

  it("falls back to generic host-sbom", () => {
    const r = resolveNoticeDocumentName(base, { hostRoot });
    expect(r.documentName).toBe(SPDX_GENERIC_DOCUMENT_NAME);
    expect(r.isGeneric).toBe(true);
    expect(r.source).toBe("generic");
  });

  it("documents hint for generic case", () => {
    expect(NOTICE_GENERIC_NAME_HINT).toContain("pipeline.noticeProductName");
  });
});

describe("emitNoticeDocumentNameWarnings", () => {
  it("emits ref warn only when ref fails but product name resolves", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    emitNoticeDocumentNameWarnings({
      documentName: "CozyBrew",
      isGeneric: false,
      source: "xcode.productName",
      refFailed: true,
      refFailureMessage: "noticeProductNameRef (xcodegen-display-name): project.yml not found",
    });
    expect(err.mock.calls.map((c) => String(c[0]))).toEqual([
      "warn: noticeProductNameRef (xcodegen-display-name): project.yml not found",
    ]);
    err.mockRestore();
  });

  it("emits ref + generic when ref fails and no fallback", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    emitNoticeDocumentNameWarnings({
      documentName: SPDX_GENERIC_DOCUMENT_NAME,
      isGeneric: true,
      source: "generic",
      refFailed: true,
      refFailureMessage: "noticeProductNameRef (plist): plist not found",
    });
    const lines = err.mock.calls.map((c) => String(c[0]));
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^warn: noticeProductNameRef/);
    expect(lines[1]).toMatch(/^warn: SPDX document name is generic/);
    err.mockRestore();
  });
});
