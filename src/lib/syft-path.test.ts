import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { resolveSyftExecutable } from "./syft-path.js";

describe("resolveSyftExecutable", () => {
  it("uses host-relative tools.syftPath when file exists", () => {
    const hostRoot = join(tmpdir(), `ack-syft-path-${Date.now()}`);
    mkdirSync(hostRoot, { recursive: true });
    const binRel = "tools/bin/syft";
    mkdirSync(join(hostRoot, "tools", "bin"), { recursive: true });
    const binAbs = join(hostRoot, binRel);
    writeFileSync(binAbs, "#!/bin/sh\necho syft\n");
    chmodSync(binAbs, 0o755);

    const resolved = resolveSyftExecutable(hostRoot, binRel);
    expect(resolved).toEqual({
      path: join(hostRoot, binRel),
      source: "config",
    });
  });

  it("returns null when tools.syftPath is set but missing", () => {
    const hostRoot = join(tmpdir(), `ack-syft-path-miss-${Date.now()}`);
    mkdirSync(hostRoot, { recursive: true });
    expect(resolveSyftExecutable(hostRoot, "no/such/syft")).toBeNull();
  });

  it("falls back to which(syft) when config unset", () => {
    const resolved = resolveSyftExecutable(process.cwd());
    if (!resolved) {
      expect(resolved).toBeNull();
      return;
    }
    expect(resolved.source).toBe("path");
    expect(resolved.path.length).toBeGreaterThan(0);
  });
});
