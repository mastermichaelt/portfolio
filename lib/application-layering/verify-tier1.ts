import { readFileSync } from "node:fs";

import { sortTier1Edges, tier1EdgeKey } from "./edge-key";
import { stripTier1EdgeMetadata } from "./strip-edge";
import type {
  Tier1BaselineFile,
  Tier1ForbiddenEdge,
  Tier1VerifyResult,
} from "./types";

function edgeIdentitiesEqual(
  left: Tier1ForbiddenEdge[],
  right: Tier1ForbiddenEdge[],
): boolean {
  const normalizedLeft = sortTier1Edges(left).map(stripTier1EdgeMetadata);
  const normalizedRight = sortTier1Edges(right).map(stripTier1EdgeMetadata);
  if (normalizedLeft.length !== normalizedRight.length) {
    return false;
  }
  return normalizedLeft.every(
    (edge, index) =>
      tier1EdgeKey({
        ...edge,
        owningSlice: "",
        kind: "shared-implementation",
      }) ===
      tier1EdgeKey({
        ...normalizedRight[index]!,
        owningSlice: "",
        kind: "shared-implementation",
      }),
  );
}

function diffIdentities(
  computed: Tier1ForbiddenEdge[],
  baseline: Tier1ForbiddenEdge[],
): {
  extraInBaseline: Tier1ForbiddenEdge[];
  missingInBaseline: Tier1ForbiddenEdge[];
} {
  const computedKeys = new Set(
    sortTier1Edges(computed).map((edge) =>
      tier1EdgeKey({
        ...stripTier1EdgeMetadata(edge),
        owningSlice: "",
        kind: "shared-implementation",
      }),
    ),
  );
  const baselineKeys = new Set(
    sortTier1Edges(baseline).map((edge) =>
      tier1EdgeKey({
        ...stripTier1EdgeMetadata(edge),
        owningSlice: "",
        kind: "shared-implementation",
      }),
    ),
  );

  const extraInBaseline = sortTier1Edges(baseline).filter(
    (edge) =>
      !computedKeys.has(
        tier1EdgeKey({
          ...stripTier1EdgeMetadata(edge),
          owningSlice: "",
          kind: "shared-implementation",
        }),
      ),
  );
  const missingInBaseline = sortTier1Edges(computed).filter(
    (edge) =>
      !baselineKeys.has(
        tier1EdgeKey({
          ...stripTier1EdgeMetadata(edge),
          owningSlice: "",
          kind: "shared-implementation",
        }),
      ),
  );

  return { extraInBaseline, missingInBaseline };
}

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

export function loadTier1Baseline(path: string): Tier1ForbiddenEdge[] {
  return parseTier1BaselineFile(readFileSync(path, "utf8")).edges;
}

export function verifyTier1Baseline(args: {
  computed: Tier1ForbiddenEdge[];
  baseline: Tier1ForbiddenEdge[];
  mergeBaseBaseline: Tier1ForbiddenEdge[];
}): Tier1VerifyResult {
  const computed = sortTier1Edges(args.computed);
  const baseline = sortTier1Edges(args.baseline);
  const mergeBaseBaseline = sortTier1Edges(args.mergeBaseBaseline);

  const mergeBaseKeys = new Set(mergeBaseBaseline.map(tier1EdgeKey));
  const newVsMergeBase = computed.filter(
    (edge) => !mergeBaseKeys.has(tier1EdgeKey(edge)),
  );
  if (newVsMergeBase.length > 0) {
    return {
      ok: false,
      code: "computed_not_subset_of_merge_base",
      message:
        "Computed forbidden tier-1 edges include imports not present on the merge-base baseline (non-expansion violated).",
      computed,
      mergeBaseBaseline,
      newVsMergeBase,
    };
  }

  const expansionRows = baseline.filter(
    (edge) => !mergeBaseKeys.has(tier1EdgeKey(edge)),
  );
  const unauthorizedExpansion = expansionRows.filter(
    (edge) => !computed.some((c) => tier1EdgeKey(c) === tier1EdgeKey(edge)),
  );
  if (unauthorizedExpansion.length > 0) {
    return {
      ok: false,
      code: "baseline_expansion_vs_merge_base",
      message:
        "Tier-1 baseline contains rows that were not authorized on the merge-base baseline.",
      baseline,
      mergeBaseBaseline,
      extraInBaseline: unauthorizedExpansion,
    };
  }

  if (!edgeIdentitiesEqual(computed, baseline)) {
    const { extraInBaseline, missingInBaseline } = diffIdentities(
      computed,
      baseline,
    );
    return {
      ok: false,
      code: "baseline_correspondence_mismatch",
      message:
        "Tier-1 baseline does not exactly match computed forbidden edges (canonical identity).",
      computed,
      baseline,
      extraInBaseline,
      missingInBaseline,
    };
  }

  return { ok: true };
}

export function summarizeTier1Inventory(edges: Tier1ForbiddenEdge[]): {
  total: number;
  sharedImplementation: number;
  operationalBridge: number;
} {
  let sharedImplementation = 0;
  let operationalBridge = 0;
  for (const edge of edges) {
    if (edge.kind === "operational-bridge") {
      operationalBridge += 1;
    } else {
      sharedImplementation += 1;
    }
  }
  return {
    total: edges.length,
    sharedImplementation,
    operationalBridge,
  };
}
