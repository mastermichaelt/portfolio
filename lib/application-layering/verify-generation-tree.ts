import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import type { GenerationTreeVerifyResult } from "./types";

export type GenerationTreeBaselineFile = {
  version: 1;
  allowlist: string[];
};

function listFilesRecursive(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const absolutePath = join(dir, entry);
    const stats = statSync(absolutePath);
    if (stats.isDirectory()) {
      files.push(...listFilesRecursive(absolutePath));
      continue;
    }
    files.push(absolutePath);
  }
  return files;
}

export function parseGenerationTreeBaseline(contents: string): string[] {
  const parsed = JSON.parse(contents) as GenerationTreeBaselineFile;
  if (parsed.version !== 1 || !Array.isArray(parsed.allowlist)) {
    throw new Error(
      "Invalid generation-tree baseline file shape (expected version 1).",
    );
  }
  return [...parsed.allowlist].sort();
}

export function loadGenerationTreeAllowlist(path: string): string[] {
  return parseGenerationTreeBaseline(readFileSync(path, "utf8"));
}

export function listGenerationTreeFiles(
  repoRoot: string,
  generationRoot = "scripts/assistant/generation",
): string[] {
  const absoluteRoot = join(repoRoot, generationRoot);
  const files = listFilesRecursive(absoluteRoot);
  return files
    .map((file) => relative(repoRoot, file).replaceAll("\\", "/"))
    .sort();
}

export function verifyGenerationTreeFreeze(args: {
  repoRoot: string;
  allowlist: string[];
  generationRoot?: string;
}): GenerationTreeVerifyResult {
  const onDisk = listGenerationTreeFiles(args.repoRoot, args.generationRoot);
  const allowlist = new Set(args.allowlist);
  const unexpectedFiles = onDisk.filter((file) => !allowlist.has(file));
  if (unexpectedFiles.length > 0) {
    return {
      ok: false,
      message:
        "New file(s) under scripts/assistant/generation are not on the generation-tree allowlist.",
      unexpectedFiles,
    };
  }
  return { ok: true };
}
