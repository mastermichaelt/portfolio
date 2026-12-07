import { spawnSync } from "node:child_process";
import path from "node:path";

import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(import.meta.dirname, "..");

function runPlainNodeImport(expression: string) {
  return spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--import",
      "./scripts/assistant/okf/register-tsconfig-paths.mjs",
      "-e",
      expression,
    ],
    { cwd: repoRoot, encoding: "utf8" },
  );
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
});
