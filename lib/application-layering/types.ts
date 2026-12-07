export type Tier1EdgeKind = "shared-implementation" | "operational-bridge";

export type Tier1ForbiddenEdge = {
  consumer: string;
  specifier: string;
  resolved: string;
  owningSlice: string;
  kind: Tier1EdgeKind;
};

export type Tier1BaselineFile = {
  version: 1;
  edges: Tier1ForbiddenEdge[];
};

export type Tier1ViolationCode =
  | "computed_not_subset_of_merge_base"
  | "baseline_expansion_vs_merge_base"
  | "baseline_correspondence_mismatch";

export type Tier1VerifyResult =
  | { ok: true }
  | {
      ok: false;
      code: Tier1ViolationCode;
      message: string;
      computed?: Tier1ForbiddenEdge[];
      baseline?: Tier1ForbiddenEdge[];
      mergeBaseBaseline?: Tier1ForbiddenEdge[];
      extraInBaseline?: Tier1ForbiddenEdge[];
      missingInBaseline?: Tier1ForbiddenEdge[];
      newVsMergeBase?: Tier1ForbiddenEdge[];
    };

export type GenerationTreeVerifyResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      unexpectedFiles?: string[];
    };
