import { join } from "node:path";

import { computeForbiddenTier1Edges } from "./compute-forbidden-edges";
import {
  loadGenerationTreeAllowlist,
  verifyGenerationTreeFreeze,
} from "./verify-generation-tree";
import { resolveMergeBaseTier1Baseline } from "./git-merge-base-baseline";
import type { Tier1ForbiddenEdge } from "./types";
import { loadTier1Baseline, verifyTier1Baseline } from "./verify-tier1";

export type RepoLayeringPaths = {
  tier1Baseline: string;
  generationTreeBaseline: string;
};

export type RepoLayeringVerifyResult =
  | { ok: true }
  | {
      ok: false;
      layer: "tier1" | "generation-tree";
      message: string;
      details?: unknown;
    };

export function defaultRepoLayeringPaths(repoRoot: string): RepoLayeringPaths {
  return {
    tier1Baseline: join(
      repoRoot,
      ".cursor/baselines/application-layering-tier1.json",
    ),
    generationTreeBaseline: join(
      repoRoot,
      ".cursor/baselines/application-layering-generation-tree.json",
    ),
  };
}

export function verifyRepoApplicationLayering(args: {
  repoRoot: string;
  paths?: Partial<RepoLayeringPaths>;
  mergeBaseBaselineOverride?: Tier1ForbiddenEdge[];
}): RepoLayeringVerifyResult {
  const paths = {
    ...defaultRepoLayeringPaths(args.repoRoot),
    ...args.paths,
  };

  const computedRaw = computeForbiddenTier1Edges(args.repoRoot);
  const baseline = loadTier1Baseline(paths.tier1Baseline);

  const mergeBaseBaseline =
    args.mergeBaseBaselineOverride ??
    resolveMergeBaseTier1Baseline({
      repoRoot: args.repoRoot,
      baselineAbsolutePath: paths.tier1Baseline,
    });

  const tier1 = verifyTier1Baseline({
    computed: computedRaw,
    baseline,
    mergeBaseBaseline,
  });
  if (!tier1.ok) {
    return {
      ok: false,
      layer: "tier1",
      message: tier1.message,
      details: tier1,
    };
  }

  const generationAllowlist = loadGenerationTreeAllowlist(
    paths.generationTreeBaseline,
  );
  const generation = verifyGenerationTreeFreeze({
    repoRoot: args.repoRoot,
    allowlist: generationAllowlist,
  });
  if (!generation.ok) {
    return {
      ok: false,
      layer: "generation-tree",
      message: generation.message,
      details: generation,
    };
  }

  return { ok: true };
}
