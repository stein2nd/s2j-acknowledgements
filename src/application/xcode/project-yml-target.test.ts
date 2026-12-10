import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { readPlistDisplayName, readXcodegenDisplayName } from "./project-yml-target.js";

const fixturesRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../../test/fixtures/xcodegen",
);

describe("readXcodegenDisplayName", () => {
  it("reads CFBundleDisplayName from info.properties (single application)", () => {
    const hostRoot = join(fixturesRoot, "single-app-properties");
    const r = readXcodegenDisplayName(hostRoot, undefined);
    expect(r).toEqual({
      ok: true,
      displayName: "Cozy Brew",
      targetKey: "FixtureApp",
    });
  });

  it("falls back to info.path plist", () => {
    const hostRoot = join(fixturesRoot, "single-app-plist");
    const r = readXcodegenDisplayName(hostRoot, undefined);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.displayName).toBe("From Plist");
    }
  });

  it("fails when multiple applications without scheme", () => {
    const hostRoot = join(fixturesRoot, "two-apps");
    const r = readXcodegenDisplayName(hostRoot, undefined);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toContain("xcode.scheme");
    }
  });

  it("picks target matching xcode.scheme", () => {
    const hostRoot = join(fixturesRoot, "scheme-pick");
    const r = readXcodegenDisplayName(hostRoot, "AppB");
    expect(r).toEqual({
      ok: true,
      displayName: "Picked App",
      targetKey: "AppB",
    });
  });
});

describe("readPlistDisplayName", () => {
  it("reads key from host-relative plist", () => {
    const hostRoot = join(fixturesRoot, "single-app-plist");
    const r = readPlistDisplayName(hostRoot, "App/Info.plist");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.displayName).toBe("From Plist");
    }
  });
});
