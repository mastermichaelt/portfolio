import { runGit } from "./git";

export function resolveIntegrationRef(
  repoRoot: string,
  integrationBranch = "main",
): string | null {
  const candidates = [
    `origin/${integrationBranch}`,
    `refs/remotes/origin/${integrationBranch}`,
  ];

  for (const candidate of candidates) {
    if (runGit(repoRoot, ["rev-parse", "--verify", candidate]).ok) {
      return candidate;
    }
  }

  return null;
}
