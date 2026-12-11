import { describe, expect, it } from "vitest";

import {
  applyPackageOverridesToSpdx,
  validatePackageOverridesStatic,
} from "./package-overrides.js";

describe("validatePackageOverridesStatic", () => {
  it("rejects duplicate match keys", () => {
    const errors = validatePackageOverridesStatic([
      { match: { name: "textual", version: "0.2.2" }, license: "MIT" },
      { match: { name: "textual", version: "0.2.2" }, license: "Apache-2.0" },
    ]);
    expect(errors.some((e) => e.includes("duplicate"))).toBe(true);
  });
});

describe("applyPackageOverridesToSpdx", () => {
  const doc = {
    packages: [
      { name: "CozyBrewApp", versionInfo: "1.0.0", licenseDeclared: "NOASSERTION" },
      { name: "textual", versionInfo: "0.2.2", licenseDeclared: "NOASSERTION" },
      { name: "textual", versionInfo: "0.2.2", licenseDeclared: "NOASSERTION" },
      { name: "other", versionInfo: "1.0.0", licenseDeclared: "MIT" },
    ],
  };

  it("fills license with fill-unknown", () => {
    const result = applyPackageOverridesToSpdx(
      doc,
      [{ match: { name: "textual", version: "0.2.2" }, license: "MIT" }],
      { skipProductDocumentName: "CozyBrewApp" },
    );
    expect(result.patchedRows).toBe(2);
    expect(result.warnings.some((w) => w.kind === "duplicate-rows")).toBe(true);
    const textual = (doc.packages as { name: string; licenseDeclared: string }[]).filter(
      (p) => p.name === "textual",
    );
    expect(textual.every((p) => p.licenseDeclared === "MIT")).toBe(true);
  });

  it("skips product document name row", () => {
    const solo = {
      packages: [{ name: "CozyBrewApp", versionInfo: "1.0.0", licenseDeclared: "NOASSERTION" }],
    };
    const result = applyPackageOverridesToSpdx(
      solo,
      [{ match: { name: "CozyBrewApp", version: "1.0.0" }, license: "GPL-3.0" }],
      { skipProductDocumentName: "CozyBrewApp" },
    );
    expect(result.patchedRows).toBe(0);
    expect(result.warnings[0]?.kind).toBe("no-match");
  });

  it("force overwrites known license", () => {
    const d = {
      packages: [{ name: "other", versionInfo: "1.0.0", licenseDeclared: "MIT" }],
    };
    applyPackageOverridesToSpdx(d, [
      { match: { name: "other", version: "1.0.0" }, license: "Apache-2.0", mode: "force" },
    ]);
    expect((d.packages[0] as { licenseDeclared: string }).licenseDeclared).toBe("Apache-2.0");
  });

  it("fills copyright with same sentinels", () => {
    const d = {
      packages: [{ name: "pkg", versionInfo: "2.0", copyrightText: "NOASSERTION" }],
    };
    applyPackageOverridesToSpdx(d, [
      { match: { name: "pkg", version: "2.0" }, copyright: "Copyright (c) Example" },
    ]);
    expect((d.packages[0] as { copyrightText: string }).copyrightText).toBe(
      "Copyright (c) Example",
    );
  });
});
