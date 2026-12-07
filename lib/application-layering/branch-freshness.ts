import { isGitWorkTreeRoot, runGit } from "./git";

export type BranchFreshnessResult =
  | { ok: true }
  | {
      ok: false;
      code:
        | "git_unavailable"
        | "integration_branch_unreachable"
        | "branch_behind_integration";
      message: string;
      commitsBehind?: number;
    };

export function verifyBranchFreshness(args: {
  repoRoot: string;
  integrationBranch?: string;
}): BranchFreshnessResult {
  if (!isGitWorkTreeRoot(args.repoRoot)) {
    return {
      ok: false,
      code: "git_unavailable",
      message:
        "Branch freshness checks require a dedicated Git work tree root.",
    };
  }

  const integrationBranch = args.integrationBranch ?? "main";
  const remoteRef = `origin/${integrationBranch}`;

  const ancestor = runGit(args.repoRoot, [
    "merge-base",
    "--is-ancestor",
    remoteRef,
    "HEAD",
  ]);
  if (ancestor.ok) {
    return { ok: true };
  }

  const behind = runGit(args.repoRoot, [
    "rev-list",
    "--count",
    `HEAD..${remoteRef}`,
  ]);
  if (!behind.ok) {
    return {
      ok: false,
      code: "integration_branch_unreachable",
      message: `Cannot compare HEAD with ${remoteRef}. Fetch ${integrationBranch} before running layering verification.`,
    };
  }

  const commitsBehind = Number.parseInt(behind.stdout, 10);
  if (Number.isNaN(commitsBehind)) {
    return {
      ok: false,
      code: "git_unavailable",
      message: "Git branch freshness check failed to parse rev-list output.",
    };
  }

  return {
    ok: false,
    code: "branch_behind_integration",
    message: `HEAD is behind ${remoteRef} by ${commitsBehind} commit(s). Merge or rebase onto latest ${integrationBranch} before verifying layering.`,
    commitsBehind,
  };
}
