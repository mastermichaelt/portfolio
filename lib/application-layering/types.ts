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

export type GenerationTreeViolationCode =
  | "unexpected_files"
  | "stale_allowlist_entries"
  | "allowlist_expansion_vs_merge_base"
  | "reintroduced_generation_files";

export type GenerationTreeVerifyResult =
  | { ok: true }
  | {
      ok: false;
      code: GenerationTreeViolationCode;
      message: string;
      unexpectedFiles?: string[];
      staleAllowlistEntries?: string[];
      allowlistExpansion?: string[];
      reintroducedFiles?: string[];
    };

export type RepoLayeringFailureCode =
  | "git_unavailable"
  | "branch_behind_integration"
  | "integration_branch_unreachable"
  | "trusted_tier1_unresolved"
  | "trusted_generation_tree_unresolved"
  | Tier1ViolationCode
  | GenerationTreeViolationCode;
