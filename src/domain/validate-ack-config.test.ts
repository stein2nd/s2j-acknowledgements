import { describe, expect, it } from "vitest";

import type { AckConfig } from "./ack-config.js";
import { validateAckConfig } from "./validate-ack-config.js";
import { resolvePackageRoot } from "../lib/package-root.js";

const packageRoot = resolvePackageRoot();

const valid: AckConfig = {
  preset: "dir",
  output: "ACKNOWLEDGEMENTS.md",
  workDir: "build/oss-notice",
};

describe("validateAckConfig", () => {
  it("accepts merged config", () => {
    expect(validateAckConfig(packageRoot, valid).ok).toBe(true);
  });

  it("accepts tools.syftPath", () => {
    const withSyft: AckConfig = {
      ...valid,
      tools: { syftPath: "vendor/bin/syft" },
    };
    expect(validateAckConfig(packageRoot, withSyft).ok).toBe(true);
  });

  it("accepts pipeline.noticeLocale with oss-notice engine", () => {
    const withLocale: AckConfig = {
      ...valid,
      pipeline: { engine: "oss-notice", onotConfig: "onot.yaml", noticeLocale: "ja" },
    };
    expect(validateAckConfig(packageRoot, withLocale).ok).toBe(true);
  });

  it("rejects missing output", () => {
    const bad = { preset: "dir" } as AckConfig;
    const result = validateAckConfig(packageRoot, bad);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("output");
    }
  });

  it("rejects invalid preset", () => {
    const bad = { preset: "invalid", output: "x.md" } as AckConfig;
    expect(validateAckConfig(packageRoot, bad).ok).toBe(false);
  });

  it("accepts ios-app with xcode.sdk", () => {
    const ios: AckConfig = {
      preset: "ios-app",
      output: "ACKNOWLEDGEMENTS.md",
      workDir: "build/oss-notice",
      xcode: {
        scheme: "App",
        configuration: "Release-iphonesimulator",
        sdk: "iphonesimulator",
      },
    };
    expect(validateAckConfig(packageRoot, ios).ok).toBe(true);
  });

  it("rejects duplicate packageOverrides match", () => {
    const bad: AckConfig = {
      ...valid,
      pipeline: {
        packageOverrides: [
          { match: { name: "a", version: "1" }, license: "MIT" },
          { match: { name: "a", version: "1" }, license: "Apache-2.0" },
        ],
      },
    };
    const result = validateAckConfig(packageRoot, bad);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("duplicate");
    }
  });
});
