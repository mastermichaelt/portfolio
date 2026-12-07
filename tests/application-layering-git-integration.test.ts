import { execSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

import { computeForbiddenTier1Edges } from "@/lib/application-layering/compute-forbidden-edges";
import { resolveTrustedTier1BaselineAtMergeBase } from "@/lib/application-layering/trusted-baseline";
import { verifyRepoApplicationLayering } from "@/lib/application-layering/verify-repo";
import type { Tier1ForbiddenEdge } from "@/lib/application-layering/types";

const fixtureWorkspace = join(
  resolve(fileURLToPath(new URL(".", import.meta.url)), ".."),
  "tests",
  ".layering-fixture-workspace",
);

const tempRoots: string[] = [];

afterEach(() => {
  for (const tempRoot of tempRoots.splice(0)) {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

function git(repoRoot: string, command: string) {
  execSync(command, { cwd: repoRoot, stdio: "pipe", shell: "/bin/bash" });
}

function makeGitRepo(prefix: string): string {
  mkdirSync(fixtureWorkspace, { recursive: true });
  const repoRoot = mkdtempSync(join(fixtureWorkspace, prefix));
  tempRoots.push(repoRoot);

  git(repoRoot, "git init -b main");
  git(repoRoot, "git config user.email layering@test.invalid");
  git(repoRoot, "git config user.name layering-test");

  writeFileSync(
    join(repoRoot, "tsconfig.json"),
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

  return repoRoot;
}

function pinOriginMain(repoRoot: string) {
  git(
    repoRoot,
    "git update-ref refs/remotes/origin/main $(git rev-parse main)",
  );
}

function writeTier1Baseline(
  repoRoot: string,
  edges: Tier1ForbiddenEdge[],
  underBaselines = true,
) {
  const dir = underBaselines
    ? join(repoRoot, ".cursor/baselines")
    : join(repoRoot, "baselines");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "application-layering-tier1.json");
  writeFileSync(file, JSON.stringify({ version: 1, edges }, null, 2));
}

function writeGenerationBaseline(repoRoot: string, allowlist: string[]) {
  mkdirSync(join(repoRoot, ".cursor/baselines"), { recursive: true });
  writeFileSync(
    join(
      repoRoot,
      ".cursor/baselines/application-layering-generation-tree.json",
    ),
    JSON.stringify({ version: 1, allowlist }, null, 2),
  );
}

const sampleEdge: Tier1ForbiddenEdge = {
  consumer: "lib/probe.ts",
  specifier: "@/scripts/assistant/generation/run-generation.mjs",
  resolved: "scripts/assistant/generation/run-generation.mjs",
  owningSlice: "generation-services",
  kind: "shared-implementation",
};

describe("application layering git integration", () => {
  it("bootstraps trusted tier-1 edges from merge-base sources when baseline file is absent", () => {
    const repoRoot = makeGitRepo("git-bootstrap-");
    mkdirSync(join(repoRoot, "lib"), { recursive: true });
    mkdirSync(join(repoRoot, "scripts/assistant/generation"), {
      recursive: true,
    });
    writeFileSync(
      join(repoRoot, "lib/probe.ts"),
      `import { runRagGeneration } from "@/scripts/assistant/generation/run-generation.mjs";\nexport const probe = runRagGeneration;\n`,
    );
    writeFileSync(
      join(repoRoot, "scripts/assistant/generation/run-generation.mjs"),
      "export const runRagGeneration = () => {};\n",
    );
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "main without baseline"');
    pinOriginMain(repoRoot);

    writeTier1Baseline(repoRoot, [sampleEdge]);
    writeGenerationBaseline(repoRoot, [
      "scripts/assistant/generation/run-generation.mjs",
    ]);
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "add trusted baselines"');

    const trusted = resolveTrustedTier1BaselineAtMergeBase({
      repoRoot,
      baselineRelativePath: ".cursor/baselines/application-layering-tier1.json",
    });
    expect(trusted.ok).toBe(true);
    if (!trusted.ok) {
      return;
    }
    expect(trusted.source).toBe("merge-base-computed-tree");
    expect(trusted.edges).toHaveLength(1);

    const verify = verifyRepoApplicationLayering({
      repoRoot,
      testOverrides: { skipBranchFreshness: true },
    });
    expect(verify).toEqual({ ok: true });
  });

  it("fails closed when git is unavailable", () => {
    const tempRoot = mkdtempSync(join(fixtureWorkspace, "no-git-"));
    tempRoots.push(tempRoot);
    mkdirSync(join(tempRoot, "lib"), { recursive: true });
    writeFileSync(join(tempRoot, "tsconfig.json"), "{}");

    const verify = verifyRepoApplicationLayering({ repoRoot: tempRoot });
    expect(verify.ok).toBe(false);
    if (verify.ok) {
      return;
    }
    expect(verify.code).toBe("git_unavailable");
  });

  it("rejects baseline widening versus merge-base trusted edges", () => {
    const repoRoot = makeGitRepo("git-widen-");
    mkdirSync(join(repoRoot, "lib"), { recursive: true });
    writeFileSync(join(repoRoot, "lib/probe.ts"), "export const probe = 1;\n");
    writeTier1Baseline(repoRoot, []);
    writeGenerationBaseline(repoRoot, []);
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "empty baseline on main"');
    pinOriginMain(repoRoot);

    writeTier1Baseline(repoRoot, [sampleEdge]);
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "widen baseline without imports"');

    const verify = verifyRepoApplicationLayering({
      repoRoot,
      testOverrides: { skipBranchFreshness: true },
    });
    expect(verify.ok).toBe(false);
    if (verify.ok) {
      return;
    }
    expect(verify.code).toBe("baseline_expansion_vs_merge_base");
  });

  it("allows successful tier-1 baseline shrinkage when imports are removed", () => {
    const repoRoot = makeGitRepo("git-shrink-");
    mkdirSync(join(repoRoot, "lib"), { recursive: true });
    mkdirSync(join(repoRoot, "scripts/assistant/generation"), {
      recursive: true,
    });
    writeFileSync(
      join(repoRoot, "lib/probe.ts"),
      `import { runRagGeneration } from "@/scripts/assistant/generation/run-generation.mjs";\nexport const probe = runRagGeneration;\n`,
    );
    writeFileSync(
      join(repoRoot, "scripts/assistant/generation/run-generation.mjs"),
      "export const runRagGeneration = () => {};\n",
    );
    writeTier1Baseline(repoRoot, [sampleEdge]);
    writeGenerationBaseline(repoRoot, [
      "scripts/assistant/generation/run-generation.mjs",
    ]);
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "main with dependency"');
    pinOriginMain(repoRoot);

    writeFileSync(join(repoRoot, "lib/probe.ts"), "export const probe = 1;\n");
    writeTier1Baseline(repoRoot, []);
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "shrink baseline and remove import"');

    const computed = computeForbiddenTier1Edges(repoRoot);
    expect(computed).toHaveLength(0);

    const verify = verifyRepoApplicationLayering({
      repoRoot,
      testOverrides: { skipBranchFreshness: true },
    });
    expect(verify).toEqual({ ok: true });
  });

  it("rejects reintroduced tier-1 dependencies after shrinkage on main", () => {
    const repoRoot = makeGitRepo("git-reintro-");
    mkdirSync(join(repoRoot, "lib"), { recursive: true });
    writeFileSync(join(repoRoot, "lib/probe.ts"), "export const probe = 1;\n");
    writeTier1Baseline(repoRoot, []);
    writeGenerationBaseline(repoRoot, []);
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "main without dependency"');
    pinOriginMain(repoRoot);

    mkdirSync(join(repoRoot, "scripts/assistant/generation"), {
      recursive: true,
    });
    writeFileSync(
      join(repoRoot, "lib/probe.ts"),
      `import { runRagGeneration } from "@/scripts/assistant/generation/run-generation.mjs";\nexport const probe = runRagGeneration;\n`,
    );
    writeFileSync(
      join(repoRoot, "scripts/assistant/generation/run-generation.mjs"),
      "export const runRagGeneration = () => {};\n",
    );
    writeTier1Baseline(repoRoot, []);
    git(repoRoot, "git add .");
    git(repoRoot, 'git commit -m "reintroduce import without baseline row"');

    const verify = verifyRepoApplicationLayering({
      repoRoot,
      testOverrides: { skipBranchFreshness: true },
    });
    expect(verify.ok).toBe(false);
    if (verify.ok) {
      return;
    }
    expect(verify.code).toBe("computed_not_subset_of_merge_base");
  });

  it("rejects branches behind origin/main (freshness)", () => {
    const repoRoot = makeGitRepo("git-stale-");
    writeFileSync(join(repoRoot, "README.md"), "v1\n");
    git(repoRoot, "git add README.md");
    git(repoRoot, 'git commit -m "main v1"');

    git(repoRoot, "git checkout -b feature");
    writeFileSync(join(repoRoot, "README.md"), "v2\n");
    git(repoRoot, "git add README.md");
    git(repoRoot, 'git commit -m "feature advance"');

    git(repoRoot, "git checkout main");
    writeFileSync(join(repoRoot, "README.md"), "v3\n");
    git(repoRoot, "git add README.md");
    git(repoRoot, 'git commit -m "main advance"');
    pinOriginMain(repoRoot);
    git(repoRoot, "git checkout feature");

    const verify = verifyRepoApplicationLayering({
      repoRoot,
    });
    expect(verify.ok).toBe(false);
    if (verify.ok) {
      return;
    }
    expect(verify.code).toBe("branch_behind_integration");
  });
});
