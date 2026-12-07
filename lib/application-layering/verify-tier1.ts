import {
  tier1EdgeIdentitiesEqual,
  tier1EdgeKey,
  sortTier1Edges,
} from "./edge-key";
import type { Tier1ForbiddenEdge, Tier1VerifyResult } from "./types";

function diffIdentities(
  computed: Tier1ForbiddenEdge[],
  baseline: Tier1ForbiddenEdge[],
): {
  extraInBaseline: Tier1ForbiddenEdge[];
  missingInBaseline: Tier1ForbiddenEdge[];
} {
  const computedKeys = new Set(sortTier1Edges(computed).map(tier1EdgeKey));
  const baselineKeys = new Set(sortTier1Edges(baseline).map(tier1EdgeKey));

  const extraInBaseline = sortTier1Edges(baseline).filter(
    (edge) => !computedKeys.has(tier1EdgeKey(edge)),
  );
  const missingInBaseline = sortTier1Edges(computed).filter(
    (edge) => !baselineKeys.has(tier1EdgeKey(edge)),
  );

  return { extraInBaseline, missingInBaseline };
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

  if (!tier1EdgeIdentitiesEqual(computed, baseline)) {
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

export {
  loadGenerationTreeAllowlist,
  loadGenerationTreeAllowlistFromString,
  loadTier1Baseline,
  loadTier1BaselineFromString,
  parseGenerationTreeBaseline,
  parseTier1BaselineFile,
} from "./baseline-parse";
