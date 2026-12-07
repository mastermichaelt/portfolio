import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  isPathUnderRoot,
  isPathUnderScripts,
  specifierTargetsScriptsLayer,
} from "@/lib/application-layering/path-containment";

describe("application layering path containment", () => {
  const repoRoot = resolve("/repo");

  it("rejects paths that escape the repository root", () => {
    expect(
      isPathUnderRoot(repoRoot, resolve("/repo/../outside/evil.mjs")),
    ).toBe(false);
  });

  it("accepts paths under scripts/", () => {
    expect(
      isPathUnderScripts(repoRoot, resolve("/repo/scripts/assistant/foo.mjs")),
    ).toBe(true);
  });

  it("detects scripts-targeting specifiers", () => {
    expect(specifierTargetsScriptsLayer("@/scripts/foo.mjs")).toBe(true);
    expect(specifierTargetsScriptsLayer("../scripts/foo.mjs")).toBe(true);
    expect(specifierTargetsScriptsLayer("@/lib/foo.mjs")).toBe(false);
  });
});
