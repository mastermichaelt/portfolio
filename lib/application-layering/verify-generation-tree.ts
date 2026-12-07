import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { gitListPaths } from "./git";
import type { GenerationTreeVerifyResult } from "./types";

export function listGenerationTreeFilesAtGitRef(
  repoRoot: string,
  gitRef: string,
  generationRoot = "scripts/assistant/generation",
): string[] | null {
  const listed = gitListPaths(repoRoot, gitRef, generationRoot);
  if (listed === null) {
    return null;
  }
  return listed.map((file) => file.replaceAll("\\", "/")).sort();
}

function listFilesRecursive(dir: string): string[] {
  const files: string[] = [];
  if (!existsSync(dir)) {
    return files;
  }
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

export function listGenerationTreeFiles(
  repoRoot: string,
  generationRoot = "scripts/assistant/generation",
): string[] {
  const absoluteRoot = join(repoRoot, generationRoot);
  if (!existsSync(absoluteRoot)) {
    return [];
  }
  const files = listFilesRecursive(absoluteRoot);
  return files
    .map((file) => relative(repoRoot, file).replaceAll("\\", "/"))
    .sort();
}

export function verifyGenerationTreeBaseline(args: {
  repoRoot: string;
  allowlist: string[];
  mergeBaseAllowlist: string[];
  /**
   * Generation-tree paths present at merge-base (Git tree scan). When omitted,
   * reintroduced-file detection falls back to mergeBaseAllowlist (weaker).
   */
  mergeBaseOnDisk?: string[];
  generationRoot?: string;
}): GenerationTreeVerifyResult {
  const generationRoot = args.generationRoot ?? "scripts/assistant/generation";
  const onDisk = listGenerationTreeFiles(args.repoRoot, generationRoot);
  const allowlist = [...args.allowlist].sort();
  const mergeBaseAllowlist = new Set(args.mergeBaseAllowlist);
  const mergeBaseOnDisk = new Set(
    args.mergeBaseOnDisk ?? args.mergeBaseAllowlist,
  );

  const allowlistSet = new Set(allowlist);
  const onDiskSet = new Set(onDisk);

  const unexpectedFiles = onDisk.filter((file) => !allowlistSet.has(file));
  const staleAllowlistEntries = allowlist.filter(
    (file) => !onDiskSet.has(file),
  );
  const allowlistExpansion = allowlist.filter(
    (file) => !mergeBaseAllowlist.has(file),
  );
  const reintroducedFiles = onDisk.filter((file) => !mergeBaseOnDisk.has(file));

  if (unexpectedFiles.length > 0) {
    return {
      ok: false,
      code: "unexpected_files",
      message:
        "New file(s) under scripts/assistant/generation are not on the generation-tree allowlist.",
      unexpectedFiles,
    };
  }

  if (staleAllowlistEntries.length > 0) {
    return {
      ok: false,
      code: "stale_allowlist_entries",
      message:
        "Generation-tree allowlist lists file(s) that are not present on disk.",
      staleAllowlistEntries,
    };
  }

  if (allowlistExpansion.length > 0) {
    return {
      ok: false,
      code: "allowlist_expansion_vs_merge_base",
      message:
        "Generation-tree allowlist contains paths not authorized at merge-base.",
      allowlistExpansion,
    };
  }

  if (reintroducedFiles.length > 0) {
    return {
      ok: false,
      code: "reintroduced_generation_files",
      message:
        "Generation-tree contains file(s) that were not present at merge-base.",
      reintroducedFiles,
    };
  }

  return { ok: true };
}
