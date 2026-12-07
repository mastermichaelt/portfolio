import { readFileSync } from "node:fs";

import { sortTier1Edges } from "./edge-key";
import type { Tier1BaselineFile, Tier1ForbiddenEdge } from "./types";

export type GenerationTreeBaselineFile = {
  version: 1;
  allowlist: string[];
};

export function parseTier1BaselineFile(contents: string): Tier1BaselineFile {
  const parsed = JSON.parse(contents) as Tier1BaselineFile;
  if (parsed.version !== 1 || !Array.isArray(parsed.edges)) {
    throw new Error("Invalid tier-1 baseline file shape (expected version 1).");
  }
  return {
    version: 1,
    edges: sortTier1Edges(parsed.edges),
  };
}

export function loadTier1BaselineFromString(
  contents: string,
): Tier1ForbiddenEdge[] {
  return parseTier1BaselineFile(contents).edges;
}

export function loadTier1Baseline(path: string): Tier1ForbiddenEdge[] {
  return loadTier1BaselineFromString(readFileSync(path, "utf8"));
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

export function loadGenerationTreeAllowlistFromString(
  contents: string,
): string[] {
  return parseGenerationTreeBaseline(contents);
}

export function loadGenerationTreeAllowlist(path: string): string[] {
  return loadGenerationTreeAllowlistFromString(readFileSync(path, "utf8"));
}
