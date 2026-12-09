import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

import {
  loadGenerationTreeAllowlist,
  loadTier1Baseline,
} from "@/lib/application-layering/baseline-parse";
import { computeForbiddenTier1Edges } from "@/lib/application-layering/compute-forbidden-edges";
import { verifyRepoApplicationLayering } from "@/lib/application-layering/verify-repo";
import {
  listGenerationTreeFiles,
  verifyGenerationTreeBaseline,
} from "@/lib/application-layering/verify-generation-tree";
import {
  summarizeTier1Inventory,
  verifyTier1Baseline,
} from "@/lib/application-layering/verify-tier1";
import type { Tier1ForbiddenEdge } from "@/lib/application-layering/types";

const repoRoot = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
const fixtureWorkspace = join(repoRoot, "tests", ".layering-fixture-workspace");

const tempRoots: string[] = [];

afterEach(() => {
  for (const tempRoot of tempRoots.splice(0)) {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

function makeTempRoot(prefix: string): string {
  mkdirSync(fixtureWorkspace, { recursive: true });
  const tempRoot = mkdtempSync(join(fixtureWorkspace, prefix));
  tempRoots.push(tempRoot);
  return tempRoot;
}

function writeMiniRepo(args: {
  root: string;
  libSource: string;
  tier1Baseline: Tier1ForbiddenEdge[];
  generationAllowlist?: string[];
}) {
  mkdirSync(join(args.root, "lib"), { recursive: true });
  mkdirSync(join(args.root, "baselines"), { recursive: true });
  writeFileSync(
    join(args.root, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          allowJs: true,
          paths: { "@/*": ["./*"] },
          moduleResolution: "bundler",
          baseUrl: ".",
        },
      },
      null,
      2,
    ),
  );
  writeFileSync(join(args.root, "lib", "probe.ts"), args.libSource);
  writeFileSync(
    join(args.root, "baselines/application-layering-tier1.json"),
    JSON.stringify({ version: 1, edges: args.tier1Baseline }, null, 2),
  );
  const generationAllowlist = args.generationAllowlist ?? [];
  writeFileSync(
    join(args.root, "baselines/application-layering-generation-tree.json"),
    JSON.stringify({ version: 1, allowlist: generationAllowlist }, null, 2),
  );
  mkdirSync(join(args.root, "scripts/assistant/generation"), {
    recursive: true,
  });
  return {
    tier1Baseline: join(args.root, "baselines/application-layering-tier1.json"),
    generationTreeBaseline: join(
      args.root,
      "baselines/application-layering-generation-tree.json",
    ),
  };
}

describe("application layering guard", () => {
  it("matches production inventory (baseline ↔ computed; no Git-trusted guarantees)", () => {
    const baselinePath = join(
      repoRoot,
      ".cursor/baselines/application-layering-tier1.json",
    );
    const generationPath = join(
      repoRoot,
      ".cursor/baselines/application-layering-generation-tree.json",
    );

    const baseline = loadTier1Baseline(baselinePath);
    const computed = computeForbiddenTier1Edges(repoRoot);
    const inventory = summarizeTier1Inventory(baseline);

    expect(computed.length).toBe(baseline.length);
    expect(inventory.total).toBe(computed.length);
    expect(baseline.length).toBe(0);

    const generationAllowlist = loadGenerationTreeAllowlist(generationPath);
    expect(generationAllowlist).toEqual(listGenerationTreeFiles(repoRoot));

    const repo = verifyRepoApplicationLayering({
      repoRoot,
      trustPolicy: "inventory",
    });
    expect(repo).toEqual({ ok: true });
  }, 30_000);

  it("flags @/ path traversal that targets scripts/", () => {
    const tempRoot = makeTempRoot("scripts-traversal-");
    writeMiniRepo({
      root: tempRoot,
      libSource: `import x from "@/scripts/assistant/generation/../../outside-evil.mjs";\nexport const probe = x;\n`,
      tier1Baseline: [],
    });

    const computed = computeForbiddenTier1Edges(tempRoot);
    expect(
      computed.some(
        (edge) =>
          edge.consumer === "lib/probe.ts" &&
          edge.specifier.includes("scripts/"),
      ),
    ).toBe(true);
  });

  it("detects import = require() specifiers under scripts/", () => {
    const tempRoot = makeTempRoot("import-equals-");
    writeMiniRepo({
      root: tempRoot,
      libSource: `import run = require("@/scripts/assistant/generation/run-generation.mjs");\nexport { run };\n`,
      tier1Baseline: [],
    });
    writeFileSync(
      join(tempRoot, "scripts/assistant/generation/run-generation.mjs"),
      "export = {};\n",
    );

    const computed = computeForbiddenTier1Edges(tempRoot);
    expect(computed.length).toBe(1);
    expect(computed[0]?.specifier).toBe(
      "@/scripts/assistant/generation/run-generation.mjs",
    );
  });

  it("inventory verification skips merge-base expansion (local-safe)", () => {
    const tempRoot = makeTempRoot("inventory-only-");
    const paths = writeMiniRepo({
      root: tempRoot,
      libSource: `export const ok = 1;\n`,
      tier1Baseline: [],
    });
    const repo = verifyRepoApplicationLayering({
      repoRoot: tempRoot,
      paths,
      trustPolicy: "inventory",
    });
    expect(repo).toEqual({ ok: true });
  });

  it("rejects a prohibited tier-1 import not on the merge-base baseline", () => {
    const tempRoot = makeTempRoot("prohibited-");
    const mergeBase: Tier1ForbiddenEdge[] = [];
    const paths = writeMiniRepo({
      root: tempRoot,
      libSource: `import { runRagGeneration } from "@/scripts/assistant/generation/run-generation.mjs";\nexport const x = runRagGeneration;\n`,
      tier1Baseline: [],
    });
    writeFileSync(
      join(tempRoot, "scripts/assistant/generation/run-generation.mjs"),
      "export const runRagGeneration = () => {};\n",
    );

    const computed = computeForbiddenTier1Edges(tempRoot);
    const result = verifyTier1Baseline({
      computed,
      baseline: [],
      mergeBaseBaseline: mergeBase,
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("computed_not_subset_of_merge_base");

    const repo = verifyRepoApplicationLayering({
      repoRoot: tempRoot,
      paths,
      testOverrides: {
        skipGit: true,
        skipBranchFreshness: true,
        trustedTier1Baseline: mergeBase,
        trustedGenerationTreeAllowlist: [],
      },
    });
    expect(repo.ok).toBe(false);
  });

  it("rejects unauthorized baseline expansion vs merge-base", () => {
    const edge: Tier1ForbiddenEdge = {
      consumer: "lib/probe.ts",
      specifier: "@/scripts/assistant/generation/run-generation.mjs",
      resolved: "scripts/assistant/generation/run-generation.mjs",
      owningSlice: "generation-services",
      kind: "shared-implementation",
    };
    const result = verifyTier1Baseline({
      computed: [],
      baseline: [edge],
      mergeBaseBaseline: [],
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("baseline_expansion_vs_merge_base");
  });

  it("rejects stale baseline entries after imports are removed", () => {
    const staleEdge: Tier1ForbiddenEdge = {
      consumer: "lib/removed.ts",
      specifier: "@/scripts/assistant/generation/errors.mjs",
      resolved: "scripts/assistant/generation/errors.mjs",
      owningSlice: "generation-services",
      kind: "shared-implementation",
    };
    const result = verifyTier1Baseline({
      computed: [],
      baseline: [staleEdge],
      mergeBaseBaseline: [staleEdge],
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("baseline_correspondence_mismatch");
    expect(result.extraInBaseline?.length).toBe(1);
  });

  it("rejects lib/assistant production imports resolving to scripts/assistant (steady-state deny)", () => {
    const tempRoot = makeTempRoot("lib-assistant-scripts-");
    const paths = writeMiniRepo({
      root: tempRoot,
      libSource: `import { resolveGenerationConfig } from "@/scripts/assistant/generation/generation-config.mjs";\nexport const x = resolveGenerationConfig;\n`,
      tier1Baseline: [],
    });
    writeFileSync(
      join(tempRoot, "scripts/assistant/generation/generation-config.mjs"),
      "export const resolveGenerationConfig = () => ({});\n",
    );

    const computed = computeForbiddenTier1Edges(tempRoot);
    expect(computed.length).toBeGreaterThan(0);
    expect(computed[0]?.consumer).toBe("lib/probe.ts");

    const correspondence = verifyTier1Baseline({
      computed,
      baseline: [],
      mergeBaseBaseline: [],
    });
    expect(correspondence.ok).toBe(false);

    const repo = verifyRepoApplicationLayering({
      repoRoot: tempRoot,
      paths,
      testOverrides: {
        skipGit: true,
        skipBranchFreshness: true,
        trustedTier1Baseline: [],
        trustedGenerationTreeAllowlist: [],
      },
    });
    expect(repo.ok).toBe(false);
  });

  it("rejects reintroduced tier-1 imports when baseline was already shrunk", () => {
    const edge: Tier1ForbiddenEdge = {
      consumer: "lib/probe.ts",
      specifier: "@/scripts/assistant/generation/errors.mjs",
      resolved: "scripts/assistant/generation/errors.mjs",
      owningSlice: "generation-services",
      kind: "shared-implementation",
    };
    const result = verifyTier1Baseline({
      computed: [edge],
      baseline: [],
      mergeBaseBaseline: [],
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("computed_not_subset_of_merge_base");
  });

  it("detects reintroduced generation files against merge-base disk (not stale allowlist rows)", () => {
    const tempRoot = makeTempRoot("generation-reintroduced-disk-");
    mkdirSync(join(tempRoot, "scripts/assistant/generation"), {
      recursive: true,
    });
    writeFileSync(
      join(tempRoot, "scripts/assistant/generation/legacy.mjs"),
      "export {};\n",
    );

    const result = verifyGenerationTreeBaseline({
      repoRoot: tempRoot,
      allowlist: ["scripts/assistant/generation/legacy.mjs"],
      mergeBaseAllowlist: [
        "scripts/assistant/generation/legacy.mjs",
        "scripts/assistant/generation/removed-on-main.mjs",
      ],
      mergeBaseOnDisk: [],
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("reintroduced_generation_files");
    expect(result.reintroducedFiles).toContain(
      "scripts/assistant/generation/legacy.mjs",
    );
  });

  it("rejects new files under scripts/assistant/generation not on the allowlist", () => {
    const tempRoot = makeTempRoot("generation-tree-");
    mkdirSync(join(tempRoot, "scripts/assistant/generation"), {
      recursive: true,
    });
    writeFileSync(
      join(tempRoot, "scripts/assistant/generation/new-orchestration.mjs"),
      "export {};\n",
    );

    const result = verifyGenerationTreeBaseline({
      repoRoot: tempRoot,
      allowlist: ["scripts/assistant/generation/run-generation.mjs"],
      mergeBaseAllowlist: ["scripts/assistant/generation/run-generation.mjs"],
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("unexpected_files");
    expect(result.unexpectedFiles).toContain(
      "scripts/assistant/generation/new-orchestration.mjs",
    );
  });

  it("treats a removed generation directory as empty on disk", () => {
    const tempRoot = makeTempRoot("generation-tree-missing-dir-");
    const result = verifyGenerationTreeBaseline({
      repoRoot: tempRoot,
      allowlist: ["scripts/assistant/generation/legacy.mjs"],
      mergeBaseAllowlist: ["scripts/assistant/generation/legacy.mjs"],
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("stale_allowlist_entries");
  });

  it("keeps legitimate tests/** → scripts/** imports out of tier-1 scope", () => {
    const computed = computeForbiddenTier1Edges(repoRoot);
    expect(computed.some((edge) => edge.consumer.startsWith("tests/"))).toBe(
      false,
    );
  });

  it("positive control: assistant-db-cli contract file still imports scripts helpers", () => {
    const source = readFileSync(
      join(repoRoot, "tests/assistant-db-cli.test.ts"),
      "utf8",
    );
    expect(source).toContain("@/scripts/assistant/db/client.mjs");
  });
});
