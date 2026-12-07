import { join } from "node:path";

import { verifyBranchFreshness } from "./branch-freshness";
import { computeForbiddenTier1Edges } from "./compute-forbidden-edges";
import {
  loadGenerationTreeAllowlist,
  loadTier1Baseline,
} from "./baseline-parse";
import {
  assertGitAvailable,
  resolveTrustedGenerationTreeAllowlistAtMergeBase,
  resolveTrustedTier1BaselineAtMergeBase,
  toRelativeBaselinePath,
} from "./trusted-baseline";
import type { RepoLayeringFailureCode, Tier1ForbiddenEdge } from "./types";
import {
  listGenerationTreeFiles,
  listGenerationTreeFilesAtGitRef,
  verifyGenerationTreeBaseline,
} from "./verify-generation-tree";
import { verifyTier1Baseline } from "./verify-tier1";

export type RepoLayeringPaths = {
  tier1Baseline: string;
  generationTreeBaseline: string;
};

export type RepoLayeringVerifyResult =
  | { ok: true }
  | {
      ok: false;
      code: RepoLayeringFailureCode;
      message: string;
      details?: unknown;
    };

export type ApplicationLayeringTrustPolicy = "inventory" | "git-trusted";

export type VerifyRepoApplicationLayeringOptions = {
  repoRoot: string;
  paths?: Partial<RepoLayeringPaths>;
  integrationBranch?: string;
  /**
   * - `inventory` — baseline ↔ computed correspondence and generation allowlist ↔
   *   disk only (no merge-base trust). Safe for ordinary local `npm test`.
   * - `git-trusted` — merge-base non-expansion + branch freshness (CI / release).
   */
  trustPolicy?: ApplicationLayeringTrustPolicy;
  /**
   * Test-only escape hatches. Production callers must omit these so Git-backed
   * trusted resolution and branch freshness run for real.
   */
  testOverrides?: {
    skipGit?: boolean;
    skipBranchFreshness?: boolean;
    trustedTier1Baseline?: Tier1ForbiddenEdge[];
    trustedGenerationTreeAllowlist?: string[];
    trustedGenerationTreeOnDisk?: string[];
  };
};

function verifyApplicationLayeringInventory(args: {
  repoRoot: string;
  paths: RepoLayeringPaths;
}): RepoLayeringVerifyResult {
  const computedRaw = computeForbiddenTier1Edges(args.repoRoot);
  const baseline = loadTier1Baseline(args.paths.tier1Baseline);

  const tier1 = verifyTier1Baseline({
    computed: computedRaw,
    baseline,
    mergeBaseBaseline: baseline,
  });
  if (!tier1.ok) {
    return {
      ok: false,
      code: tier1.code,
      message: tier1.message,
      details: tier1,
    };
  }

  const generationAllowlist = loadGenerationTreeAllowlist(
    args.paths.generationTreeBaseline,
  );
  const onDisk = listGenerationTreeFiles(args.repoRoot);
  const generation = verifyGenerationTreeBaseline({
    repoRoot: args.repoRoot,
    allowlist: generationAllowlist,
    mergeBaseAllowlist: generationAllowlist,
    mergeBaseOnDisk: onDisk,
  });
  if (!generation.ok) {
    return {
      ok: false,
      code: generation.code,
      message: generation.message,
      details: generation,
    };
  }

  return { ok: true };
}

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

export function verifyRepoApplicationLayering(
  args: VerifyRepoApplicationLayeringOptions,
): RepoLayeringVerifyResult {
  const paths = {
    ...defaultRepoLayeringPaths(args.repoRoot),
    ...args.paths,
  };
  const integrationBranch = args.integrationBranch ?? "main";
  const testOverrides = args.testOverrides;
  const trustPolicy = args.trustPolicy ?? "git-trusted";

  if (trustPolicy === "inventory") {
    return verifyApplicationLayeringInventory({
      repoRoot: args.repoRoot,
      paths,
    });
  }

  if (!testOverrides?.skipGit) {
    const git = assertGitAvailable(args.repoRoot);
    if (git) {
      return {
        ok: false,
        code: git.code,
        message: git.message,
        details: git,
      };
    }
  }

  if (!testOverrides?.skipBranchFreshness) {
    const freshness = verifyBranchFreshness({
      repoRoot: args.repoRoot,
      integrationBranch,
    });
    if (!freshness.ok) {
      return {
        ok: false,
        code: freshness.code,
        message: freshness.message,
        details: freshness,
      };
    }
  }

  const tier1Relative = toRelativeBaselinePath(
    args.repoRoot,
    paths.tier1Baseline,
  );
  const generationRelative = toRelativeBaselinePath(
    args.repoRoot,
    paths.generationTreeBaseline,
  );

  const trustedTier1 =
    testOverrides?.trustedTier1Baseline !== undefined
      ? {
          ok: true as const,
          mergeBaseSha: "test-override",
          source: "merge-base-baseline-file" as const,
          edges: testOverrides.trustedTier1Baseline,
        }
      : resolveTrustedTier1BaselineAtMergeBase({
          repoRoot: args.repoRoot,
          baselineRelativePath: tier1Relative,
          integrationBranch,
        });

  if (!trustedTier1.ok) {
    return {
      ok: false,
      code: "trusted_tier1_unresolved",
      message: trustedTier1.message,
      details: trustedTier1,
    };
  }

  const trustedGeneration =
    testOverrides?.trustedGenerationTreeAllowlist !== undefined
      ? {
          ok: true as const,
          mergeBaseSha: "test-override",
          source: "merge-base-baseline-file" as const,
          allowlist: testOverrides.trustedGenerationTreeAllowlist,
        }
      : resolveTrustedGenerationTreeAllowlistAtMergeBase({
          repoRoot: args.repoRoot,
          generationBaselineRelativePath: generationRelative,
          integrationBranch,
        });

  if (!trustedGeneration.ok) {
    return {
      ok: false,
      code: "trusted_generation_tree_unresolved",
      message: trustedGeneration.message,
      details: trustedGeneration,
    };
  }

  const computedRaw = computeForbiddenTier1Edges(args.repoRoot);
  const baseline = loadTier1Baseline(paths.tier1Baseline);

  const tier1 = verifyTier1Baseline({
    computed: computedRaw,
    baseline,
    mergeBaseBaseline: trustedTier1.edges,
  });
  if (!tier1.ok) {
    return {
      ok: false,
      code: tier1.code,
      message: tier1.message,
      details: tier1,
    };
  }

  const generationAllowlist = loadGenerationTreeAllowlist(
    paths.generationTreeBaseline,
  );

  const mergeBaseGenerationOnDisk =
    testOverrides?.trustedGenerationTreeOnDisk !== undefined
      ? testOverrides.trustedGenerationTreeOnDisk
      : listGenerationTreeFilesAtGitRef(
          args.repoRoot,
          trustedGeneration.mergeBaseSha,
        );

  if (mergeBaseGenerationOnDisk === null) {
    return {
      ok: false,
      code: "trusted_generation_tree_unresolved",
      message:
        "Could not list generation-tree paths at merge-base for reintroduced-file detection.",
      details: { mergeBaseSha: trustedGeneration.mergeBaseSha },
    };
  }

  const generation = verifyGenerationTreeBaseline({
    repoRoot: args.repoRoot,
    allowlist: generationAllowlist,
    mergeBaseAllowlist: trustedGeneration.allowlist,
    mergeBaseOnDisk: mergeBaseGenerationOnDisk,
  });
  if (!generation.ok) {
    return {
      ok: false,
      code: generation.code,
      message: generation.message,
      details: generation,
    };
  }

  return { ok: true };
}
