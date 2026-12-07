import { spawnSync } from "node:child_process";
import { relative } from "node:path";

import { loadTier1Baseline, parseTier1BaselineFile } from "./verify-tier1";
import type { Tier1ForbiddenEdge } from "./types";

function runGit(repoRoot: string, args: string[]): string | null {
  const result = spawnSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    return null;
  }
  const stdout = result.stdout.trim();
  return stdout.length > 0 ? stdout : null;
}

export function loadTier1BaselineAtMergeBaseWithMain(args: {
  repoRoot: string;
  baselineRelativePath: string;
  integrationBranch?: string;
}): Tier1ForbiddenEdge[] | null {
  const integrationBranch = args.integrationBranch ?? "main";
  const mergeBase = runGit(args.repoRoot, [
    "merge-base",
    "HEAD",
    `origin/${integrationBranch}`,
  ]);
  if (!mergeBase) {
    return null;
  }

  const blob = runGit(args.repoRoot, [
    "show",
    `${mergeBase}:${args.baselineRelativePath}`,
  ]);
  if (!blob) {
    return null;
  }

  return parseTier1BaselineFile(blob).edges;
}

export function resolveMergeBaseTier1Baseline(args: {
  repoRoot: string;
  baselineAbsolutePath: string;
}): Tier1ForbiddenEdge[] {
  const relativePath = relative(
    args.repoRoot,
    args.baselineAbsolutePath,
  ).replaceAll("\\", "/");

  const fromGit = loadTier1BaselineAtMergeBaseWithMain({
    repoRoot: args.repoRoot,
    baselineRelativePath: relativePath,
  });
  if (fromGit) {
    return fromGit;
  }

  return loadTier1Baseline(args.baselineAbsolutePath);
}
