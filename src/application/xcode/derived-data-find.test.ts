import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const homedirRef = vi.hoisted(() => ({ current: "" }));

vi.mock("node:os", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:os")>();
  return {
    ...actual,
    homedir: () => homedirRef.current,
  };
});

const { findAppsInDerivedData } = await import("./derived-data.js");

describe("findAppsInDerivedData", () => {
  let home: string;

  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), "ack-dd-"));
    homedirRef.current = home;
  });

  afterEach(() => {
    rmSync(home, { recursive: true, force: true });
  });

  it("finds .app under Build/Products/Release-iphonesimulator", () => {
    const appPath = join(
      home,
      "Library/Developer/Xcode/DerivedData",
      "MyProj-abc123",
      "Build",
      "Products",
      "Release-iphonesimulator",
      "MyApp.app",
    );
    mkdirSync(appPath, { recursive: true });

    const result = findAppsInDerivedData({
      projectToken: "MyProj",
      configuration: "Release-iphonesimulator",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.apps.map((a) => a.path)).toEqual([appPath]);
    }
  });
});
