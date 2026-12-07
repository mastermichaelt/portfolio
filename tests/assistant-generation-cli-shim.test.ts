import { spawnSync } from "node:child_process";
import path from "node:path";

import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(import.meta.dirname, "..");

const nodeLoaderArgs = [
  "--experimental-strip-types",
  "--import",
  "./scripts/assistant/okf/register-tsconfig-paths.mjs",
] as const;

function runPlainNodeImport(expression: string) {
  return spawnSync(process.execPath, [...nodeLoaderArgs, "-e", expression], {
    cwd: repoRoot,
    encoding: "utf8",
  });
}

function runGenerationCli(scriptRelativePath: string) {
  return spawnSync(process.execPath, [...nodeLoaderArgs, scriptRelativePath], {
    cwd: repoRoot,
    encoding: "utf8",
  });
}

function runNpmGenerationEval() {
  return spawnSync("npm", ["run", "assistant:generation:eval", "--silent"], {
    cwd: repoRoot,
    encoding: "utf8",
    env: { ...process.env, npm_config_loglevel: "error" },
  });
}

function parseEvalCliOutput(stdout: string) {
  const trimmed = stdout.trim();
  expect(trimmed.length, "eval CLI must emit JSON results").toBeGreaterThan(0);
  return JSON.parse(trimmed) as {
    results: unknown[];
    failed_count: number;
  };
}

describe("assistant generation CLI re-export shims", () => {
  it("loads run-generation and openai-chat through script shims under plain Node", () => {
    const result = runPlainNodeImport(`
      const run = await import("./scripts/assistant/generation/run-generation.mjs");
      const chat = await import("./scripts/assistant/generation/openai-chat.mjs");
      if (typeof run.runRagGeneration !== "function") process.exit(2);
      if (typeof chat.requestChatCompletionJson !== "function") process.exit(3);
      console.log("ok");
    `);

    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(result.stdout).toContain("ok");
  });

  it("does not run generation eval when the shim is imported", () => {
    const result = runPlainNodeImport(`
      await import("./scripts/assistant/generation/eval.mjs");
      console.log("imported");
    `);

    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(result.stdout.trim()).toBe("imported");
    expect(result.stdout).not.toContain("failed_count");
  });

  it("runs generation eval when eval.mjs is the process entrypoint", () => {
    const result = runGenerationCli("scripts/assistant/generation/eval.mjs");

    expect(result.status, result.stderr || result.stdout).toBe(0);
    const payload = parseEvalCliOutput(result.stdout);
    expect(payload.results.length).toBeGreaterThan(0);
    expect(typeof payload.failed_count).toBe("number");
  });

  it("runs generation eval through the documented npm script", () => {
    const result = runNpmGenerationEval();

    expect(result.status, result.stderr || result.stdout).toBe(0);
    const payload = parseEvalCliOutput(result.stdout);
    expect(payload.results.length).toBeGreaterThan(0);
    expect(typeof payload.failed_count).toBe("number");
  });
});
