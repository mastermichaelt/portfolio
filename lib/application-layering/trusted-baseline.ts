import { relative } from "node:path";

import { computeForbiddenTier1EdgesAtGitRef } from "./compute-forbidden-edges";
import {
  gitShowBlob,
  isGitWorkTreeRoot,
  resolveMergeBaseWithIntegrationBranch,
} from "./git";
import { listGenerationTreeFilesAtGitRef } from "./verify-generation-tree";
import {
  parseGenerationTreeBaseline,
  parseTier1BaselineFile,
} from "./baseline-parse";
import type { Tier1ForbiddenEdge } from "./types";

export type TrustedResolveCode =
  "git_unavailable" | "merge_base_unresolved" | "bootstrap_compute_failed";

export type TrustedTier1Resolution =
  | {
      ok: true;
      mergeBaseSha: string;
      source: "merge-base-baseline-file" | "merge-base-computed-tree";
      edges: Tier1ForbiddenEdge[];
    }
  | { ok: false; code: TrustedResolveCode; message: string };

export type TrustedGenerationTreeResolution =
  | {
      ok: true;
      mergeBaseSha: string;
      source: "merge-base-baseline-file" | "merge-base-computed-tree";
      allowlist: string[];
    }
  | { ok: false; code: TrustedResolveCode; message: string };

export function resolveTrustedTier1BaselineAtMergeBase(args: {
  repoRoot: string;
  baselineRelativePath: string;
  integrationBranch?: string;
}): TrustedTier1Resolution {
  if (!isGitWorkTreeRoot(args.repoRoot)) {
    return {
      ok: false,
      code: "git_unavailable",
      message:
        "Trusted tier-1 baseline resolution requires a dedicated Git work tree root.",
    };
  }

  const integrationBranch = args.integrationBranch ?? "main";
  const mergeBase = resolveMergeBaseWithIntegrationBranch(
    args.repoRoot,
    integrationBranch,
  );
  if (!mergeBase.ok) {
    return {
      ok: false,
      code: "merge_base_unresolved",
      message:
        mergeBase.stderr ||
        `Could not resolve merge-base between HEAD and origin/${integrationBranch}.`,
    };
  }

  const blob = gitShowBlob(
    args.repoRoot,
    mergeBase.sha,
    args.baselineRelativePath,
  );
  if (blob !== null) {
    return {
      ok: true,
      mergeBaseSha: mergeBase.sha,
      source: "merge-base-baseline-file",
      edges: parseTier1BaselineFile(blob).edges,
    };
  }

  const computed = computeForbiddenTier1EdgesAtGitRef(
    args.repoRoot,
    mergeBase.sha,
  );
  if (computed === null) {
    return {
      ok: false,
      code: "bootstrap_compute_failed",
      message:
        "Tier-1 baseline file is absent at merge-base and forbidden-edge bootstrap scan failed.",
    };
  }

  return {
    ok: true,
    mergeBaseSha: mergeBase.sha,
    source: "merge-base-computed-tree",
    edges: computed,
  };
}

export function resolveTrustedGenerationTreeAllowlistAtMergeBase(args: {
  repoRoot: string;
  generationBaselineRelativePath: string;
  integrationBranch?: string;
}): TrustedGenerationTreeResolution {
  if (!isGitWorkTreeRoot(args.repoRoot)) {
    return {
      ok: false,
      code: "git_unavailable",
      message:
        "Trusted generation-tree baseline resolution requires a dedicated Git work tree root.",
    };
  }

  const integrationBranch = args.integrationBranch ?? "main";
  const mergeBase = resolveMergeBaseWithIntegrationBranch(
    args.repoRoot,
    integrationBranch,
  );
  if (!mergeBase.ok) {
    return {
      ok: false,
      code: "merge_base_unresolved",
      message:
        mergeBase.stderr ||
        `Could not resolve merge-base between HEAD and origin/${integrationBranch}.`,
    };
  }

  const blob = gitShowBlob(
    args.repoRoot,
    mergeBase.sha,
    args.generationBaselineRelativePath,
  );
  if (blob !== null) {
    return {
      ok: true,
      mergeBaseSha: mergeBase.sha,
      source: "merge-base-baseline-file",
      allowlist: parseGenerationTreeBaseline(blob),
    };
  }

  const computed = listGenerationTreeFilesAtGitRef(
    args.repoRoot,
    mergeBase.sha,
  );
  if (computed === null) {
    return {
      ok: false,
      code: "bootstrap_compute_failed",
      message:
        "Generation-tree baseline is absent at merge-base and directory bootstrap scan failed.",
    };
  }

  return {
    ok: true,
    mergeBaseSha: mergeBase.sha,
    source: "merge-base-computed-tree",
    allowlist: computed,
  };
}

export function assertGitAvailable(
  repoRoot: string,
): { ok: false; code: "git_unavailable"; message: string } | null {
  if (!isGitWorkTreeRoot(repoRoot)) {
    return {
      ok: false,
      code: "git_unavailable",
      message:
        "Application layering verification must run from a dedicated Git work tree root (not a subdirectory of another repository).",
    };
  }
  return null;
}

export function toRelativeBaselinePath(
  repoRoot: string,
  baselineAbsolutePath: string,
): string {
  return relative(repoRoot, baselineAbsolutePath).replaceAll("\\", "/");
}
