import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

import { resolveIntegrationRef } from "./integration-ref";

export type GitRunResult =
  | { ok: true; stdout: string }
  | { ok: false; stderr: string; status: number | null };

export function runGit(repoRoot: string, args: string[]): GitRunResult {
  const result = spawnSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    return {
      ok: false,
      stderr: (result.stderr || result.stdout || "").trim(),
      status: result.status,
    };
  }
  return { ok: true, stdout: (result.stdout ?? "").trim() };
}

export function resolveMergeBaseWithIntegrationBranch(
  repoRoot: string,
  integrationBranch = "main",
):
  | { ok: true; sha: string }
  | { ok: false; stderr: string; status: number | null } {
  const integrationRef = resolveIntegrationRef(repoRoot, integrationBranch);
  if (!integrationRef) {
    return {
      ok: false,
      stderr: `Integration ref for ${integrationBranch} is not available (fetch origin/${integrationBranch}).`,
      status: 1,
    };
  }

  const mergeBase = runGit(repoRoot, ["merge-base", "HEAD", integrationRef]);
  if (!mergeBase.ok) {
    return mergeBase;
  }
  return { ok: true, sha: mergeBase.stdout };
}

export function gitShowBlob(
  repoRoot: string,
  gitRef: string,
  relativePath: string,
): string | null {
  const result = runGit(repoRoot, ["show", `${gitRef}:${relativePath}`]);
  if (!result.ok) {
    return null;
  }
  return result.stdout;
}

export function resolveGitWorkTreeRoot(repoRoot: string): string | null {
  const result = runGit(repoRoot, ["rev-parse", "--show-toplevel"]);
  if (!result.ok) {
    return null;
  }
  return resolve(result.stdout);
}

export function isGitWorkTreeRoot(repoRoot: string): boolean {
  const topLevel = resolveGitWorkTreeRoot(repoRoot);
  if (!topLevel) {
    return false;
  }
  return topLevel === resolve(repoRoot);
}

export function gitListPaths(
  repoRoot: string,
  gitRef: string,
  pathPrefix: string,
): string[] | null {
  const result = runGit(repoRoot, [
    "ls-tree",
    "-r",
    "--name-only",
    gitRef,
    "--",
    pathPrefix,
  ]);
  if (!result.ok) {
    return null;
  }
  if (!result.stdout) {
    return [];
  }
  return result.stdout.split("\n").filter(Boolean);
}
