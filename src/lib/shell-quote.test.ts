import { describe, expect, it } from "vitest";

import { formatCommandLine, shellQuote } from "./shell-quote.js";

describe("shell-quote", () => {
  it("quotes paths with spaces", () => {
    expect(shellQuote("/Local Sites/foo")).toBe("'/Local Sites/foo'");
  });

  it("formats command line for replay", () => {
    const line = formatCommandLine("syft", [
      "scan",
      "/tmp/my plugin",
      "-o",
      "spdx-json=/tmp/out dir/sbom.json",
    ]);
    expect(line).toContain("'/tmp/my plugin'");
    expect(line).toContain("'spdx-json=/tmp/out dir/sbom.json'");
  });
});
