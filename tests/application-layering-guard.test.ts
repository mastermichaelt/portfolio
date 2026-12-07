import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { computeForbiddenTier1Edges } from "@/lib/application-layering/compute-forbidden-edges";
import {
  type RepoLayeringPaths,
  verifyRepoApplicationLayering,
} from "@/lib/application-layering/verify-repo";
import {
  loadGenerationTreeAllowlist,
  verifyGenerationTreeFreeze,
} from "@/lib/application-layering/verify-generation-tree";
import {
  loadTier1Baseline,
  summarizeTier1Inventory,
  verifyTier1Baseline,
} from "@/lib/application-layering/verify-tier1";
import type { Tier1ForbiddenEdge } from "@/lib/application-layering/types";

const repoRoot = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
const fixtureWorkspace = join(repoRoot, "tests", ".layering-fixture-workspace");

function writeMiniRepo(args: {
  root: string;
  libSource: string;
  tier1Baseline: Tier1ForbiddenEdge[];
  generationAllowlist?: string[];
}): RepoLayeringPaths {
  mkdirSync(join(args.root, "lib"), { recursive: true });
  mkdirSync(join(args.root, "baselines"), { recursive: true });
  writeFileSync(
    join(args.root, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          paths: { "@/*": ["./*"] },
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
  it("passes on the production repository (tier 1 + generation-tree freeze)", () => {
    const baseline = loadTier1Baseline(
      join(repoRoot, ".cursor/baselines/application-layering-tier1.json"),
    );
    const computed = computeForbiddenTier1Edges(repoRoot);
    const inventory = summarizeTier1Inventory(baseline);

    expect(inventory.total).toBe(17);
    expect(inventory.operationalBridge).toBe(1);
    expect(inventory.sharedImplementation).toBe(16);
    expect(computed).toHaveLength(17);

    const correspondence = verifyTier1Baseline({
      computed,
      baseline,
      mergeBaseBaseline: baseline,
    });
    expect(correspondence.ok).toBe(true);

    const generationAllowlist = loadGenerationTreeAllowlist(
      join(
        repoRoot,
        ".cursor/baselines/application-layering-generation-tree.json",
      ),
    );
    expect(generationAllowlist).toHaveLength(17);
    expect(
      verifyGenerationTreeFreeze({ repoRoot, allowlist: generationAllowlist })
        .ok,
    ).toBe(true);

    const repo = verifyRepoApplicationLayering({
      repoRoot,
      mergeBaseBaselineOverride: baseline,
    });
    expect(repo.ok).toBe(true);
  });

  it("rejects a prohibited tier-1 import not on the merge-base baseline", () => {
    mkdirSync(fixtureWorkspace, { recursive: true });
    const tempRoot = mkdtempSync(join(fixtureWorkspace, "prohibited-"));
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
      mergeBaseBaselineOverride: mergeBase,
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

  it("rejects reintroduced tier-1 imports when baseline was already shrunk", () => {
    const edge: Tier1ForbiddenEdge = {
      consumer: "lib/probe.ts",
      specifier: "@/scripts/assistant/generation/errors.mjs",
      resolved: "scripts/assistant/generation/errors.mjs",
      owningSlice: "generation-services",
      kind: "shared-implementation",
    };
    const computed = [edge];
    const shrunkBaseline: Tier1ForbiddenEdge[] = [];
    const result = verifyTier1Baseline({
      computed,
      baseline: shrunkBaseline,
      mergeBaseBaseline: shrunkBaseline,
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.code).toBe("computed_not_subset_of_merge_base");
  });

  it("rejects new files under scripts/assistant/generation not on the allowlist", () => {
    mkdirSync(fixtureWorkspace, { recursive: true });
    const tempRoot = mkdtempSync(join(fixtureWorkspace, "generation-tree-"));
    mkdirSync(join(tempRoot, "scripts/assistant/generation"), {
      recursive: true,
    });
    writeFileSync(
      join(tempRoot, "scripts/assistant/generation/new-orchestration.mjs"),
      "export {};\n",
    );

    const result = verifyGenerationTreeFreeze({
      repoRoot: tempRoot,
      allowlist: ["scripts/assistant/generation/run-generation.mjs"],
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.unexpectedFiles).toContain(
      "scripts/assistant/generation/new-orchestration.mjs",
    );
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
