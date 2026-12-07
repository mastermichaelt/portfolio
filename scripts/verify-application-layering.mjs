#!/usr/bin/env node
/**
 * Git-trusted application layering enforcement (merge-base + branch freshness).
 * Ordinary `npm test` uses inventory-only checks; CI runs this via
 * `npm run verify:application-layering` and `application-layering-ci-enforcement`.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const result = spawnSync(
  "npx",
  ["vitest", "run", "tests/application-layering-ci-enforcement.test.ts"],
  {
    cwd: repoRoot,
    stdio: "inherit",
    env: { ...process.env, CI: "true" },
    shell: process.platform === "win32",
  },
);

process.exit(result.status ?? 1);
