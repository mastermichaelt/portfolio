import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const repoRoot = resolve(process.cwd());
const ensureGitHooksHook = join(repoRoot, ".cursor/hooks/ensure-git-hooks.sh");
const ensureHooks = join(repoRoot, "scripts/ensure-hooks.sh");
const prepareGitHooks = join(repoRoot, "scripts/prepare-git-hooks.sh");
const verifyGitHooks = join(repoRoot, "scripts/verify-git-hooks.sh");
const huskyShimRepair = join(repoRoot, "scripts/husky-shim-repair.sh");
const cloudAgentInstall = join(repoRoot, "scripts/cloud-agent-install.sh");
const cloudAgentStart = join(repoRoot, "scripts/cloud-agent-start.sh");
const cloudAgentSessionPath = join(
  repoRoot,
  "scripts/cloud-agent-session-path.sh",
);
const cloudAgentBootstrapInstall = join(
  repoRoot,
  "scripts/cloud-agent-bootstrap-install.sh",
);
const sessionEnsureGitHooks = join(
  repoRoot,
  "scripts/session-ensure-git-hooks.sh",
);

/** team-harness 1.18.0 @ cursor-team-marketplace merge 09e837f */
const CANONICAL_TEAM_HARNESS_MERGE_SHA =
  "09e837f25f2bddf2afb5ee79ddcea958ee4e6a93";
const CANONICAL_SCRIPT_SHA256: Record<string, string> = {
  "cloud-agent-install.sh":
    "2040585e6d571e82c26bde8ff1a1c2b8aadf63b792396456dd939003989024a6",
  "cloud-agent-session-path.sh":
    "ea04c789da03f2dc9545022ddd1c610f0f75c4d2536b644319853c3e387e506f",
  "cloud-agent-start.sh":
    "18e330c6c0d4a59d44af57c25b775d86cbc6fe4333da9ded5dc8dbc9c7c2fa06",
  "session-ensure-git-hooks.sh":
    "e90ee33e3c06555146f359e456bd752571ba3907a781a1a92671385ed65518dd",
  "ensure-hooks.sh":
    "a453df567a7739b18a837c97c446514b9d69cfaeca4acc48abae0c177fc66b2a",
  "prepare-git-hooks.sh":
    "d696b775f6237745c5e1fa2d921ed8517db858cdeb3bddec7b10921a13372f4f",
  "verify-git-hooks.sh":
    "2d7466b9681b75714687ad28148f972d6f5e5d04149451f5aa6965b58b0b2f22",
  "husky-shim-repair.sh":
    "852caeebcb759c92dcd4a167e6618dca3cfda95ff0b1e130b89d75075c1f15fa",
};

function sha256File(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function resolveCanonicalScriptsDir(): string | null {
  const fromEnv = process.env.TEAM_HARNESS_CANONICAL_SCRIPTS;
  if (fromEnv && existsSync(join(fromEnv, "cloud-agent-start.sh"))) {
    return fromEnv;
  }
  const sibling = resolve(
    repoRoot,
    "../cursor-team-marketplace/plugins/team-harness/scripts",
  );
  if (existsSync(join(sibling, "cloud-agent-start.sh"))) {
    return sibling;
  }
  return null;
}

function runSessionPath(pathEnv: string): string[] {
  const result = execFileSync(
    "sh",
    ["-c", `. "${cloudAgentSessionPath}" && printf %s "$PATH"`],
    {
      encoding: "utf8",
      env: { ...process.env, PATH: pathEnv },
    },
  );
  return result.split(":").filter(Boolean);
}

function startRanMarkerPath(repo: string): string {
  return join(repo, "start-ran.marker");
}

function makeRepoWithStartStub(): string {
  const repo = makeTempDir("composed-start-");
  const scripts = join(repo, "scripts");
  mkdirSync(scripts, { recursive: true });
  copyFileSync(
    cloudAgentSessionPath,
    join(scripts, "cloud-agent-session-path.sh"),
  );
  chmodSync(join(scripts, "cloud-agent-session-path.sh"), 0o755);
  writeFileSync(
    join(scripts, "cloud-agent-start.sh"),
    `#!/usr/bin/env sh
printf started >"$CLOUD_AGENT_START_RAN_MARKER"
exit 0
`,
    { mode: 0o755 },
  );
  writeFileSync(
    join(scripts, "ensure-hooks.sh"),
    "#!/usr/bin/env sh\nexit 0\n",
    {
      mode: 0o755,
    },
  );
  return repo;
}

function runComposedStart(repo: string): ReturnType<typeof spawnSync> {
  const marker = startRanMarkerPath(repo);
  return spawnSync(
    "sh",
    [
      "-c",
      ". ./scripts/cloud-agent-session-path.sh && sh ./scripts/cloud-agent-start.sh",
    ],
    {
      cwd: repo,
      encoding: "utf8",
      env: envWithoutGit({
        HOME: repo,
        PATH: "/usr/bin:/bin",
        CLOUD_AGENT_START_RAN_MARKER: marker,
      }),
    },
  );
}

function expectExecutable(path: string): void {
  const mode = statSync(path).mode;
  expect(
    mode & 0o111,
    `${path} must be executable for Cursor command hooks`,
  ).toBeTruthy();
}

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  mkdirSync(join(repoRoot, ".tmp-hook-tests"), { recursive: true });
  const dir = mkdtempSync(join(repoRoot, ".tmp-hook-tests", prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

function envWithoutGit(
  overrides: Record<string, string | undefined>,
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    CURSOR_AGENT_SOCKET: "/nonexistent/cursor-agent.sock",
    ...overrides,
  };
  delete env.GIT_DIR;
  delete env.GIT_WORK_TREE;
  delete env.GIT_COMMON_DIR;
  return env;
}

describe("Cursor command hooks", () => {
  it("keeps hook scripts executable (Cursor requires +x + shebang)", () => {
    expectExecutable(ensureGitHooksHook);
    expectExecutable(ensureHooks);
    expectExecutable(prepareGitHooks);
    expectExecutable(verifyGitHooks);
    expectExecutable(huskyShimRepair);
    expectExecutable(cloudAgentInstall);
    expectExecutable(cloudAgentStart);
    expectExecutable(cloudAgentSessionPath);
    expectExecutable(cloudAgentBootstrapInstall);
    expectExecutable(sessionEnsureGitHooks);
  });
});

describe("Cloud Agent consumer configuration", () => {
  it("C1 — requires explicit session-path before start in environment.json", () => {
    const env = JSON.parse(
      readFileSync(join(repoRoot, ".cursor/environment.json"), "utf8"),
    ) as { install?: string; start?: string };
    expect(env.install).toBe("sh scripts/cloud-agent-bootstrap-install.sh");
    expect(env.start).toBe(
      ". scripts/cloud-agent-session-path.sh && sh scripts/cloud-agent-start.sh",
    );
    expect(readFileSync(cloudAgentBootstrapInstall, "utf8")).toContain(
      'CLOUD_AGENT_INSTALL_CMD="npm ci"',
    );
    expect(readFileSync(cloudAgentStart, "utf8")).not.toMatch(
      /\. ["']?\$SCRIPT_DIR\/cloud-agent-session-path\.sh/,
    );
  });

  it("C3 — vendored lifecycle + Layer-1 scripts match team-harness canonical", () => {
    const vendored = Object.keys(CANONICAL_SCRIPT_SHA256);
    const canonicalDir = resolveCanonicalScriptsDir();
    for (const name of vendored) {
      const consumerPath = join(repoRoot, "scripts", name);
      expect(sha256File(consumerPath), `${name} sha256`).toBe(
        CANONICAL_SCRIPT_SHA256[name],
      );
      if (canonicalDir) {
        const cmp = spawnSync("cmp", [consumerPath, join(canonicalDir, name)]);
        expect(
          cmp.status,
          `cmp ${name} vs ${CANONICAL_TEAM_HARNESS_MERGE_SHA}`,
        ).toBe(0);
      }
    }
  });

  it("C4 — sessionStart hook is exec-only wrapper to session-ensure-git-hooks.sh", () => {
    const hook = readFileSync(ensureGitHooksHook, "utf8");
    expect(hook.startsWith("#!/usr/bin/env sh\nexec sh ")).toBe(true);
    expect(hook).toContain("session-ensure-git-hooks.sh");
    expect(hook).not.toContain("ENSURE_HOOKS_MODE=wait");
    expect(readFileSync(sessionEnsureGitHooks, "utf8")).toContain(
      "ENSURE_HOOKS_MODE=wait",
    );
    expect(readFileSync(sessionEnsureGitHooks, "utf8")).toContain(
      "ENSURE_HOOKS_SESSION_WAIT_SECS:-30",
    );
  });
});

describe("session PATH correction (P1, P6–P8)", () => {
  it("P1 — explicit source puts /usr/local/bin first", () => {
    const parts = runSessionPath("/usr/bin:/bin:/usr/local/bin");
    expect(parts[0]).toBe("/usr/local/bin");
    expect(parts).toEqual(["/usr/local/bin", "/usr/bin", "/bin"]);
  });

  it("P6 — missing session-path prevents start from running", () => {
    const repo = makeRepoWithStartStub();
    rmSync(join(repo, "scripts", "cloud-agent-session-path.sh"));
    const marker = startRanMarkerPath(repo);
    const result = runComposedStart(repo);
    expect(result.status).not.toBe(0);
    expect(existsSync(marker)).toBe(false);
  });

  it("P7 — session-path exits non-zero prevents start", () => {
    const repo = makeRepoWithStartStub();
    const marker = startRanMarkerPath(repo);
    writeFileSync(
      join(repo, "scripts", "cloud-agent-session-path.sh"),
      "#!/usr/bin/env sh\nexit 1\n",
      { mode: 0o755 },
    );
    const result = runComposedStart(repo);
    expect(result.status).not.toBe(0);
    expect(existsSync(marker)).toBe(false);
  });

  it("P8 — non-executable session-path prevents start", () => {
    const repo = makeRepoWithStartStub();
    const marker = startRanMarkerPath(repo);
    const sessionPath = join(repo, "scripts", "cloud-agent-session-path.sh");
    chmodSync(sessionPath, 0o000);
    const result = runComposedStart(repo);
    expect(result.status).not.toBe(0);
    expect(existsSync(marker)).toBe(false);
    chmodSync(sessionPath, 0o755);
  });
});

describe("Cloud Agent environment lifecycle", () => {
  it("bootstrap delegates to portable install with npm ci", () => {
    expect(readFileSync(cloudAgentBootstrapInstall, "utf8")).toContain(
      'CLOUD_AGENT_INSTALL_CMD="npm ci"',
    );
  });

  it("blocks Cloud start until agent-hooks bridge is live (marketplace 1.10.2)", () => {
    const startScript = readFileSync(cloudAgentStart, "utf8");
    expect(startScript).toContain("ENSURE_HOOKS_MODE=wait");
    expect(startScript).toContain("ENSURE_HOOKS_START_WAIT_SECS:-120");
  });

  it("fails clearly when the portable install has no dependency command", () => {
    const work = makeTempDir("cloud-install-");
    mkdirSync(join(work, "scripts"), { recursive: true });
    writeFileSync(
      join(work, "scripts", "cloud-agent-install.sh"),
      readFileSync(cloudAgentInstall),
    );
    writeFileSync(
      join(work, "scripts", "cloud-agent-session-path.sh"),
      readFileSync(cloudAgentSessionPath),
    );
    chmodSync(join(work, "scripts", "cloud-agent-install.sh"), 0o755);
    chmodSync(join(work, "scripts", "cloud-agent-session-path.sh"), 0o755);

    const result = spawnSync(
      "sh",
      [join(work, "scripts", "cloud-agent-install.sh")],
      {
        cwd: work,
        encoding: "utf8",
        env: envWithoutGit({
          HOME: work,
          CLOUD_AGENT_INSTALL_CMD: "",
        }),
      },
    );
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CLOUD_AGENT_INSTALL_CMD");
  });
});

describe("sessionStart ensure-git-hooks hook", () => {
  it("exits 0 and chains when agent-hooks appear after prepare", () => {
    const home = makeTempDir("home-");
    const work = makeTempDir("repo-");
    const agentHooks = join(home, ".cursor", "agent-hooks", "test-id");
    mkdirSync(agentHooks, { recursive: true });
    writeFileSync(join(agentHooks, ".dispatcher"), "#!/bin/sh\n");
    chmodSync(join(agentHooks, ".dispatcher"), 0o755);

    mkdirSync(join(work, ".husky", "_"), { recursive: true });
    writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");
    mkdirSync(join(work, "scripts"), { recursive: true });
    mkdirSync(join(work, ".cursor", "hooks"), { recursive: true });
    writeFileSync(
      join(work, "scripts", "ensure-hooks.sh"),
      readFileSync(ensureHooks),
    );
    writeFileSync(
      join(work, "scripts", "verify-git-hooks.sh"),
      readFileSync(verifyGitHooks),
    );
    writeFileSync(
      join(work, "scripts", "husky-shim-repair.sh"),
      readFileSync(huskyShimRepair),
    );
    writeFileSync(
      join(work, "scripts", "session-ensure-git-hooks.sh"),
      readFileSync(sessionEnsureGitHooks),
    );
    chmodSync(join(work, "scripts", "session-ensure-git-hooks.sh"), 0o755);
    writeFileSync(
      join(work, ".cursor", "hooks", "ensure-git-hooks.sh"),
      readFileSync(ensureGitHooksHook),
    );
    chmodSync(join(work, ".cursor", "hooks", "ensure-git-hooks.sh"), 0o755);

    const gitInit = spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
    expect(gitInit.status).toBe(0);
    spawnSync("git", ["-C", work, "config", "core.hooksPath", ".husky/_"], {
      encoding: "utf8",
    });

    const result = spawnSync(
      "sh",
      [join(work, ".cursor/hooks/ensure-git-hooks.sh")],
      {
        cwd: work,
        encoding: "utf8",
        env: envWithoutGit({ HOME: home }),
      },
    );
    expect(result.status).toBe(0);

    const hooksPath = spawnSync(
      "git",
      ["-C", work, "config", "--get", "core.hooksPath"],
      {
        encoding: "utf8",
      },
    );
    expect(hooksPath.stdout.trim()).toBe(agentHooks);
    expect(
      readFileSync(
        join(agentHooks, ".cursor-original-hooks-path"),
        "utf8",
      ).trim(),
    ).toBe(join(home, ".cursor", "husky-bridge"));
  });
});

describe("ensure-hooks.sh", () => {
  it("supports ENSURE_HOOKS_MODE (best-effort, wait, require)", () => {
    const script = readFileSync(ensureHooks, "utf8");
    expect(script).toContain("ENSURE_HOOKS_MODE");
    expect(script).toContain("best-effort");
    expect(script).toContain("wait");
    expect(script).toContain("require");
  });

  it("require mode fails closed on Cloud when agent-hooks is absent", () => {
    const home = makeTempDir("home-");
    const work = makeTempDir("repo-");
    // Cloud VM: socket or agent-hooks dir present, but no dispatcher yet.
    mkdirSync(join(home, ".cursor", "agent-hooks"), { recursive: true });
    mkdirSync(join(work, ".husky"), { recursive: true });
    writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");

    const gitInit = spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
    expect(gitInit.status).toBe(0);
    spawnSync("git", ["-C", work, "config", "core.hooksPath", ".husky/_"], {
      encoding: "utf8",
    });

    const result = spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({
        HOME: home,
        ENSURE_HOOKS_MODE: "require",
      }),
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("agent-hooks");
  });

  it("no-ops when Cursor agent-hooks are absent", () => {
    const home = makeTempDir("home-");
    const work = makeTempDir("repo-");
    mkdirSync(join(work, ".husky"), { recursive: true });
    writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");

    const gitInit = spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
    expect(gitInit.status).toBe(0);
    spawnSync("git", ["-C", work, "config", "core.hooksPath", ".husky/_"], {
      encoding: "utf8",
    });

    const result = spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home }),
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
  });

  it("chains Cursor agent-hooks to Husky", () => {
    const home = makeTempDir("home-");
    const work = makeTempDir("repo-");
    const agentHooks = join(home, ".cursor", "agent-hooks", "test-id");
    mkdirSync(agentHooks, { recursive: true });
    writeFileSync(join(agentHooks, ".dispatcher"), "#!/bin/sh\n");
    chmodSync(join(agentHooks, ".dispatcher"), 0o755);

    mkdirSync(join(work, ".husky", "_"), { recursive: true });
    writeFileSync(join(work, ".husky", "pre-commit"), "#!/bin/sh\n");

    const gitInit = spawnSync("git", ["init"], { cwd: work, encoding: "utf8" });
    expect(gitInit.status).toBe(0);

    spawnSync("git", ["-C", work, "config", "core.hooksPath", ".husky/_"], {
      encoding: "utf8",
    });

    const result = spawnSync("sh", [ensureHooks], {
      cwd: work,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home }),
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Restored core.hooksPath");
    expect(result.stdout).toContain("Updated original hooks path");
    expect(result.stdout).toContain("Created pre-commit hook symlink");

    const hooksPath = spawnSync(
      "git",
      ["-C", work, "config", "--get", "core.hooksPath"],
      {
        encoding: "utf8",
      },
    );
    const bridgeDir = join(home, ".cursor", "husky-bridge");
    expect(hooksPath.stdout.trim()).toBe(agentHooks);
    expect(
      readFileSync(
        join(agentHooks, ".cursor-original-hooks-path"),
        "utf8",
      ).trim(),
    ).toBe(bridgeDir);
  });

  it("exits 0 outside a Git worktree", () => {
    const dir = mkdtempSync(join(tmpdir(), "ensure-hooks-no-git-"));
    tempDirs.push(dir);
    const result = spawnSync("sh", [ensureHooks], {
      cwd: dir,
      encoding: "utf8",
      env: envWithoutGit({ HOME: dir }),
    });
    expect(result.status).toBe(0);
  });
});

describe("prepare-git-hooks.sh", () => {
  it("skips husky on Vercel", () => {
    const home = makeTempDir("home-");
    const result = spawnSync("sh", [prepareGitHooks], {
      cwd: repoRoot,
      encoding: "utf8",
      env: envWithoutGit({ HOME: home, VERCEL: "1", HUSKY: "" }),
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Skipping husky install (CI)");
  });

  it("skips husky when CI is set and Cursor Cloud is not detected", () => {
    const home = makeTempDir("home-");
    const result = spawnSync("sh", [prepareGitHooks], {
      cwd: repoRoot,
      encoding: "utf8",
      env: envWithoutGit({
        HOME: home,
        CI: "true",
        VERCEL: "",
        GITHUB_ACTIONS: "",
        HUSKY: "",
      }),
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Skipping husky install (CI)");
  });

  it("exits 0 outside a Git worktree", () => {
    const dir = mkdtempSync(join(tmpdir(), "prepare-hooks-no-git-"));
    tempDirs.push(dir);
    const result = spawnSync("sh", [prepareGitHooks], {
      cwd: dir,
      encoding: "utf8",
      env: envWithoutGit({
        HOME: dir,
        CI: "true",
        VERCEL: "",
        GITHUB_ACTIONS: "",
        HUSKY: "",
      }),
    });
    expect(result.status).toBe(0);
  });
});
