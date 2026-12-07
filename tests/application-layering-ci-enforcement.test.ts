import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { verifyRepoApplicationLayering } from "@/lib/application-layering/verify-repo";

const repoRoot = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");

const ci = process.env.CI === "true";

describe.runIf(ci)("application layering CI enforcement (git-trusted)", () => {
  it("enforces merge-base trust and branch freshness on the production repository", () => {
    const result = verifyRepoApplicationLayering({
      repoRoot,
      trustPolicy: "git-trusted",
    });
    expect(result).toEqual({ ok: true });
  });
});
