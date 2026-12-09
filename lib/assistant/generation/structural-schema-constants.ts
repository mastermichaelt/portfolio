export const SUPPORT_LEVELS = ["full", "partial", "none"] as const;
export const CLAIM_ATTRIBUTIONS = [
  "evidence_supported",
  "evidence_inferred",
  "general_knowledge",
  "uncertain",
] as const;
export const ABSTENTION_REASONS = [
  "no_retrieval_hits",
  "irrelevant_evidence",
  "unsupported_personal_claim",
  "conflicting_evidence",
  "policy_refusal",
  "other",
] as const;
