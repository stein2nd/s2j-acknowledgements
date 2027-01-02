import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  anonymizeSpdxValue,
  anonymizeString,
  buildSpdxPathReplacements,
  collapseHostProductPackages,
  collapseWeakDuplicatePackagesByName,
  reconcileWordPressHostProductPackages,
  isPathLikePackageName,
  matchesNoticeDenylist,
  prepareSpdxFile,
  pruneNoticeDenylistPackages,
  prunePathLikePackages,
  renameAnonymizedAppRootPackages,
  SPDX_GENERIC_DOCUMENT_NAME,
  spdxDocumentNameFromProductName,
} from "./spdx-anonymize.js";

describe("spdx-anonymize", () => {
  it("replaces home, host, and scan roots longest-first", () => {
    const hostRoot = resolve("/Users/alice/proj");
    const appPath = join(hostRoot, "build/Foo.app");
    const replacements = buildSpdxPathReplacements({
      hostRoot,
      targets: [{ label: "app", absolutePath: appPath }],
    });

    const pkgName = `/Users/alice/proj/build/Foo.app/Contents/MacOS/Foo`;
    expect(anonymizeString(pkgName, replacements)).toBe(`{SCAN:app}/Contents/MacOS/Foo`);
    expect(anonymizeString("/Users/alice/proj/README.md", replacements)).toBe(
      "{HOST_ROOT}/README.md",
    );
  });

  it("walks nested SPDX fields", () => {
    const replacements = buildSpdxPathReplacements({
      hostRoot: "/Users/bob/host",
      targets: [],
    });
    const input = {
      packages: [{ name: "/Users/bob/host/vendor/lib", versionInfo: "1" }],
    };
    const out = anonymizeSpdxValue(input, replacements) as typeof input;
    expect(out.packages[0].name).toBe("{HOST_ROOT}/vendor/lib");
  });

  it("detects path-like package names", () => {
    expect(isPathLikePackageName("/Users/a/x.app")).toBe(true);
    expect(isPathLikePackageName("{SCAN:app}")).toBe(true);
    expect(isPathLikePackageName("{SCAN:spm-checkouts}/foo")).toBe(true);
    expect(isPathLikePackageName("s2j-about-window")).toBe(false);
    expect(isPathLikePackageName("actions/checkout")).toBe(false);
  });

  it("reconciles WordPress plugin header row with package.json manifest row", () => {
    const doc = {
      packages: [
        {
          name: "S2J Inquiry Destination",
          versionInfo: "0.2.5",
          licenseDeclared: "LicenseRef-GPL",
          sourceInfo:
            "acquired package info from found wordpress plugin PHP source files: /plugin.php",
        },
        {
          name: "s2j-inquiry-destination",
          versionInfo: "0.2.5",
          licenseDeclared: "GPL-3.0-or-later",
          sourceInfo:
            "acquired package info from installed node module manifest file: /package-lock.json",
        },
        { name: "s2j/wp-help-tab", versionInfo: "v0.0.2" },
      ],
    };
    expect(
      reconcileWordPressHostProductPackages(doc, {
        productName: "S2J Inquiry Destination",
        hostManifestName: "s2j-inquiry-destination",
      }),
    ).toBe(1);
    expect(doc.packages).toHaveLength(2);
    const host = (doc.packages as { name: string; licenseDeclared: string }[]).find(
      (p) => p.name === "S2J Inquiry Destination",
    );
    expect(host?.licenseDeclared).toBe("GPL-3.0-or-later");
    expect(
      (doc.packages as { name: string }[]).some((p) => p.name === "s2j-inquiry-destination"),
    ).toBe(false);
  });

  it("collapses npm file: dup rows (UNKNOWN lock row + concrete node_modules scan)", () => {
    const doc = {
      packages: [
        { name: "@s2j/acknowledgements", versionInfo: "UNKNOWN", licenseDeclared: "NOASSERTION" },
        {
          name: "@s2j/acknowledgements",
          versionInfo: "0.6.0",
          licenseDeclared: "GPL-3.0-or-later",
        },
        { name: "left-pad", versionInfo: "1.0.0" },
      ],
    };
    expect(collapseWeakDuplicatePackagesByName(doc)).toBe(1);
    expect(doc.packages).toHaveLength(2);
    const row = (
      doc.packages as { name: string; versionInfo: string; licenseDeclared: string }[]
    ).find((p) => p.name === "@s2j/acknowledgements");
    expect(row?.versionInfo).toBe("0.6.0");
    expect(row?.licenseDeclared).toBe("GPL-3.0-or-later");
  });

  it("collapses duplicate host product rows (weak UNKNOWN version)", () => {
    const doc = {
      packages: [
        { name: "S2J Cozy Brew", versionInfo: "1.2.0", licenseDeclared: "GPL-3.0-or-later" },
        { name: "S2J Cozy Brew", versionInfo: "UNKNOWN", licenseDeclared: "GPL-3.0-or-later" },
        { name: "s2j-source-list", versionInfo: "2.0.27" },
      ],
    };
    expect(collapseHostProductPackages(doc, "S2J Cozy Brew")).toBe(1);
    expect(doc.packages).toHaveLength(2);
    const host = (doc.packages as { name: string; versionInfo: string }[]).find(
      (p) => p.name === "S2J Cozy Brew",
    );
    expect(host?.versionInfo).toBe("1.2.0");
  });

  it("renames anonymized app scan root before pruning path-like names", () => {
    const doc = {
      packages: [
        { name: "{SCAN:app}", versionInfo: "0.0.6", licenseDeclared: "NOASSERTION" },
        { name: "docs-linter", versionInfo: "1.0.4" },
      ],
    };
    expect(renameAnonymizedAppRootPackages(doc, "S2J Package Dashboard")).toBe(1);
    expect(prunePathLikePackages(doc)).toBe(0);
    expect((doc.packages as { name: string }[]).map((p) => p.name)).toEqual([
      "S2J Package Dashboard",
      "docs-linter",
    ]);
  });

  it("prunes path-like packages from SPDX", () => {
    const doc = {
      packages: [
        { name: "{SCAN:app}", versionInfo: "" },
        { name: "docs-linter", versionInfo: "1.0.4" },
        { name: "/still/absolute", versionInfo: "" },
      ],
    };
    expect(prunePathLikePackages(doc)).toBe(2);
    expect((doc.packages as { name: string }[]).map((p) => p.name)).toEqual(["docs-linter"]);
  });

  it("matches notice denylist globs", () => {
    const patterns = ["actions/*", "codecov/*", "maxim-lobanov/*"];
    expect(matchesNoticeDenylist("actions/checkout", patterns)).toBe(true);
    expect(matchesNoticeDenylist("codecov/codecov-action", patterns)).toBe(true);
    expect(matchesNoticeDenylist("s2j-about-window", patterns)).toBe(false);
  });

  it("strips .app from productName for SPDX document name", () => {
    expect(spdxDocumentNameFromProductName("CozyBrewApp.app")).toBe("CozyBrewApp");
    expect(spdxDocumentNameFromProductName("CozyBrewApp")).toBe("CozyBrewApp");
  });

  it("prepareSpdxFile renames merged-sbom using documentName", () => {
    const hostRoot = mkdtempSync(join(tmpdir(), "spdx-doc-"));
    const path = join(hostRoot, "sbom.spdx.json");
    writeFileSync(path, `${JSON.stringify({ name: "merged-sbom", packages: [] })}\n`);
    prepareSpdxFile(path, { hostRoot, targets: [] }, { documentName: "CozyBrewApp" });
    const doc = JSON.parse(readFileSync(path, "utf8")) as { name: string };
    expect(doc.name).toBe("CozyBrewApp");
  });

  it("prepareSpdxFile applies host package license to product row", () => {
    const hostRoot = mkdtempSync(join(tmpdir(), "spdx-host-lic-"));
    const path = join(hostRoot, "sbom.spdx.json");
    writeFileSync(
      path,
      `${JSON.stringify({
        name: "merged-sbom",
        packages: [{ name: "CozyBrewApp", versionInfo: "1.0.0", licenseDeclared: "NOASSERTION" }],
      })}\n`,
    );
    const result = prepareSpdxFile(
      path,
      { hostRoot, targets: [] },
      {
        documentName: "CozyBrewApp",
        hostPackageLicense: { packageName: "CozyBrewApp", licenseId: "GPL-3.0-or-later" },
      },
    );
    expect(result.hostLicensePackagesPatched).toBe(1);
    const doc = JSON.parse(readFileSync(path, "utf8")) as {
      packages: { licenseDeclared: string }[];
    };
    expect(doc.packages[0].licenseDeclared).toBe("GPL-3.0-or-later");
  });

  it("prepareSpdxFile applies packageOverrides after host license", () => {
    const hostRoot = mkdtempSync(join(tmpdir(), "spdx-override-"));
    const path = join(hostRoot, "sbom.spdx.json");
    writeFileSync(
      path,
      `${JSON.stringify({
        name: "merged-sbom",
        packages: [{ name: "dep-a", versionInfo: "1.0.0", licenseDeclared: "NOASSERTION" }],
      })}\n`,
    );
    const result = prepareSpdxFile(
      path,
      { hostRoot, targets: [] },
      {
        documentName: "MyApp",
        packageOverrides: [{ match: { name: "dep-a", version: "1.0.0" }, license: "MIT" }],
      },
    );
    expect(result.packageOverridesPatched).toBe(1);
    const doc = JSON.parse(readFileSync(path, "utf8")) as {
      packages: { licenseDeclared: string }[];
    };
    expect(doc.packages[0].licenseDeclared).toBe("MIT");
  });

  it("prepareSpdxFile collapses multiline copyrightText for Notice tables", () => {
    const hostRoot = mkdtempSync(join(tmpdir(), "spdx-copyright-"));
    const path = join(hostRoot, "sbom.spdx.json");
    writeFileSync(
      path,
      `${JSON.stringify({
        name: "merged-sbom",
        packages: [
          {
            name: "swiftui-math",
            versionInfo: "0.1.0",
            copyrightText: "Copyright (c) 2026 A\nCopyright (c) 2023 B",
          },
        ],
      })}\n`,
    );
    const result = prepareSpdxFile(path, { hostRoot, targets: [] }, { documentName: "MyApp" });
    expect(result.copyrightTextCollapsedRows).toBe(1);
    const doc = JSON.parse(readFileSync(path, "utf8")) as {
      packages: { copyrightText: string }[];
    };
    expect(doc.packages[0].copyrightText).toBe("Copyright (c) 2026 A; Copyright (c) 2023 B");
  });

  it("prepareSpdxFile keeps host-sbom without documentName", () => {
    const hostRoot = mkdtempSync(join(tmpdir(), "spdx-doc-"));
    const path = join(hostRoot, "sbom.spdx.json");
    writeFileSync(path, `${JSON.stringify({ name: "merged-sbom", packages: [] })}\n`);
    prepareSpdxFile(path, { hostRoot, targets: [] });
    const doc = JSON.parse(readFileSync(path, "utf8")) as { name: string };
    expect(doc.name).toBe(SPDX_GENERIC_DOCUMENT_NAME);
  });

  it("prunes notice-denylist packages from SPDX", () => {
    const doc = {
      packages: [
        { name: "actions/checkout", versionInfo: "v5" },
        { name: "s2j-source-list", versionInfo: "2.0.10" },
      ],
    };
    expect(pruneNoticeDenylistPackages(doc, ["actions/*"])).toBe(1);
    expect((doc.packages as { name: string }[]).map((p) => p.name)).toEqual(["s2j-source-list"]);
  });
});
