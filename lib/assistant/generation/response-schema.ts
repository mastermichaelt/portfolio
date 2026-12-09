import {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  SUPPORT_LEVELS,
  parseStructuralAssistantModelGenerationResponse,
  type AbstentionReason,
  type AssistantCitation,
  type AssistantClaim,
  type AssistantModelGenerationResponse,
  type ClaimAttribution,
  type SupportLevel,
} from "./structural-schema";

export {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  SUPPORT_LEVELS,
  type AbstentionReason,
  type AssistantCitation,
  type AssistantClaim,
  type AssistantModelGenerationResponse,
  type ClaimAttribution,
  type SupportLevel,
};
export { assistantModelGenerationResponseSchema } from "./structural-schema";

export type AssistantGenerationDiagnostics = {
  assembly_mode?: string;
  truncated?: boolean;
  retrieval_latency_ms?: number;
  assembly_latency_ms?: number;
  generation_latency_ms?: number;
  model?: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  evidence_entry_count?: number;
  evidence_character_count?: number;
  evidence_character_budget?: number;
  attribution_counts?: Record<string, number>;
  error_category?: string;
  recovery_deterministic_repair_applied?: boolean;
  recovery_model_retry_attempted?: boolean;
  recovery_model_retry_succeeded?: boolean;
  recovery_graceful_degradation_applied?: boolean;
  recovery_validation_stage?: string;
  recovery_validation_issue_count?: number;
  recovery_validation_issue_codes?: string;
  recovery_claims_removed_count?: number;
  recovery_citations_normalized_count?: number;
  total_latency_ms?: number;
};

export type AssistantGenerationResponse = AssistantModelGenerationResponse & {
  answer_text: string;
  citations: AssistantCitation[];
};

export type ParseAssistantModelGenerationResult =
  | { ok: true; value: AssistantModelGenerationResponse }
  | { ok: false; errors: string[] };

export type ParseAssistantGenerationResult =
  | { ok: true; value: AssistantGenerationResponse }
  | { ok: false; errors: string[] };

export function parseAssistantModelGenerationResponse(
  raw: unknown,
): ParseAssistantModelGenerationResult {
  return parseStructuralAssistantModelGenerationResponse(raw);
}

export function deriveAnswerTextFromClaims(claims: AssistantClaim[]): string {
  return claims
    .map((claim) => claim.text.trim())
    .filter((text) => text.length > 0)
    .join("\n\n");
}

export function deriveCitationsFromClaims(
  claims: AssistantClaim[],
): AssistantCitation[] {
  const merged: AssistantCitation[] = [];
  const seenEvidenceIds = new Set<string>();

  for (const claim of claims) {
    const citations = claim.citations ?? [];
    for (const citation of citations) {
      if (seenEvidenceIds.has(citation.evidence_id)) {
        continue;
      }
      seenEvidenceIds.add(citation.evidence_id);
      merged.push({
        evidence_id: citation.evidence_id,
        unit_id: citation.unit_id,
      });
    }
  }

  return merged;
}

export function buildPublicGenerationResponse(
  model: AssistantModelGenerationResponse,
): AssistantGenerationResponse {
  const answerText = deriveAnswerTextFromClaims(model.claims);
  const citations = deriveCitationsFromClaims(model.claims);

  return {
    ...model,
    answer_text: answerText,
    citations,
  };
}

export function parseAssistantGenerationResponse(
  raw: unknown,
): ParseAssistantGenerationResult {
  const modelParsed = parseAssistantModelGenerationResponse(raw);
  if (!modelParsed.ok) {
    return modelParsed;
  }

  const publicResponse = buildPublicGenerationResponse(modelParsed.value);
  if (publicResponse.answer_text.trim() === "") {
    return { ok: false, errors: ["derived answer_text must be non-empty"] };
  }

  return { ok: true, value: publicResponse };
}

export function assertAssistantGenerationResponse(
  raw: unknown,
): AssistantGenerationResponse {
  const parsed = parseAssistantGenerationResponse(raw);
  if (!parsed.ok) {
    throw new Error(parsed.errors.join("; "));
  }
  return parsed.value;
}

export function countAttributions(
  claims: AssistantClaim[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const attribution of CLAIM_ATTRIBUTIONS) {
    counts[attribution] = 0;
  }
  for (const claim of claims) {
    counts[claim.attribution] = (counts[claim.attribution] ?? 0) + 1;
  }
  return counts;
}
