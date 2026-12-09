import {
  collectApprovedEvidenceUrls,
  findUnapprovedUrlsInAnswer,
} from "./approved-urls";
import type { EvidencePacket } from "./evidence-packet";
import {
  ABSTENTION_REASONS,
  parseAssistantModelGenerationResponse,
  type AbstentionReason,
  type AssistantCitation,
  type AssistantClaim,
  type AssistantModelGenerationResponse,
  type SupportLevel,
} from "./response-schema";
import { validateGenerationResponse } from "./validate-response";
import {
  inferValidationStage,
  stableValidationIssueCodes,
  summarizeValidationIssues,
} from "./validation-issues";

export type RecoveryDiagnostics = {
  deterministic_repair_applied: boolean;
  model_retry_attempted: boolean;
  model_retry_succeeded: boolean;
  graceful_degradation_applied: boolean;
  validation_stage?: string;
  validation_issue_count?: number;
  validation_issue_codes?: string;
  claims_removed_count?: number;
  citations_normalized_count?: number;
};

export type ResolveValidatedModelResponseResult =
  | {
      ok: true;
      model: AssistantModelGenerationResponse;
      recovery: RecoveryDiagnostics;
    }
  | {
      ok: false;
      stage: string;
      errors: string[];
      recovery: RecoveryDiagnostics;
    };

function isAbstentionReason(value: string): value is AbstentionReason {
  return (ABSTENTION_REASONS as readonly string[]).includes(
    value as AbstentionReason,
  );
}

export function stripHttpUrlsFromClaimText(text: string): string {
  return text
    .replace(/https?:\/\/[^\s)\]>]+/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function normalizeCitationsForPacket(
  citations: AssistantCitation[],
  packet: EvidencePacket,
): { citations: AssistantCitation[]; normalizedCount: number } {
  const registryByEvidenceId = new Map(
    packet.entries.map((entry) => [entry.evidence_id, entry]),
  );
  const normalized: AssistantCitation[] = [];
  const seen = new Set<string>();
  let normalizedCount = 0;

  for (const citation of citations) {
    const entry = registryByEvidenceId.get(citation.evidence_id);
    if (!entry) {
      continue;
    }
    if (seen.has(citation.evidence_id)) {
      normalizedCount += 1;
      continue;
    }
    seen.add(citation.evidence_id);
    if (citation.unit_id !== entry.unit_id) {
      normalizedCount += 1;
    }
    normalized.push({
      evidence_id: citation.evidence_id,
      unit_id: entry.unit_id,
    });
  }

  return { citations: normalized, normalizedCount };
}

function normalizeClaimForRecovery(
  claim: AssistantClaim,
  packet: EvidencePacket,
): AssistantClaim | null {
  let text = claim.text?.trim() ?? "";
  if (!text) {
    return null;
  }

  const attribution = claim.attribution;
  let citations = claim.citations ?? [];

  if (attribution === "general_knowledge" || attribution === "uncertain") {
    text = stripHttpUrlsFromClaimText(text);
    if (!text) {
      return null;
    }
    return { text, attribution, citations: undefined };
  }

  if (
    attribution === "evidence_supported" ||
    attribution === "evidence_inferred"
  ) {
    const approvedUrls = collectApprovedEvidenceUrls(packet);
    const unapproved = findUnapprovedUrlsInAnswer(text, approvedUrls);
    if (unapproved.length > 0) {
      return null;
    }

    const normalized = normalizeCitationsForPacket(citations, packet);
    citations = normalized.citations;

    if (attribution === "evidence_supported" && citations.length === 0) {
      return null;
    }

    if (citations.length === 0) {
      return { text, attribution, citations: undefined };
    }

    return { text, attribution, citations };
  }

  return null;
}

function cloneModel(
  model: AssistantModelGenerationResponse,
): AssistantModelGenerationResponse {
  return structuredClone(model);
}

export function inferSupportLevelFromClaims(
  claims: AssistantClaim[],
  abstained: boolean,
): SupportLevel {
  if (abstained) {
    return "none";
  }
  const hasEvidenceBacked = claims.some(
    (claim) =>
      claim.attribution === "evidence_supported" ||
      claim.attribution === "evidence_inferred",
  );
  const hasGeneral = claims.some(
    (claim) =>
      claim.attribution === "general_knowledge" ||
      claim.attribution === "uncertain",
  );
  if (hasEvidenceBacked && hasGeneral) {
    return "partial";
  }
  if (hasEvidenceBacked) {
    return "full";
  }
  return "none";
}

export function buildSafeAbstentionModel(
  reason: AbstentionReason = "irrelevant_evidence",
): AssistantModelGenerationResponse {
  const abstentionReason = isAbstentionReason(reason) ? reason : "other";

  return {
    claims: [
      {
        text: "I could not verify a grounded answer from the available evidence. Try rephrasing or ask about a specific project or published work.",
        attribution: "uncertain",
      },
    ],
    support_level: "none",
    abstained: true,
    abstention_reason: abstentionReason,
  };
}

export function tryDeterministicRecovery(
  model: AssistantModelGenerationResponse,
  packet: EvidencePacket,
): {
  recovered: boolean;
  model?: AssistantModelGenerationResponse;
  citations_normalized_count?: number;
  claims_removed_count?: number;
} {
  const working = cloneModel(model);
  let citationsNormalizedCount = 0;
  let claimsRemovedCount = 0;

  const nextClaims: AssistantClaim[] = [];

  for (const claim of working.claims) {
    const beforeCitations = claim.citations?.length ?? 0;
    const normalized = normalizeClaimForRecovery(claim, packet);
    if (!normalized) {
      claimsRemovedCount += 1;
      continue;
    }
    const afterCitations = normalized.citations?.length ?? 0;
    if (beforeCitations > afterCitations) {
      citationsNormalizedCount += beforeCitations - afterCitations;
    }
    nextClaims.push(normalized);
  }

  working.claims = nextClaims;
  working.support_level = inferSupportLevelFromClaims(
    working.claims,
    working.abstained,
  );

  const validation = validateGenerationResponse(working, packet);
  if (validation.valid) {
    return {
      recovered: true,
      model: working,
      citations_normalized_count: citationsNormalizedCount,
      claims_removed_count: claimsRemovedCount,
    };
  }

  return {
    recovered: false,
    citations_normalized_count: citationsNormalizedCount,
    claims_removed_count: claimsRemovedCount,
  };
}

function resolveAbstentionReasonForRecovery(
  reason: AbstentionReason | undefined,
): AbstentionReason {
  if (reason && isAbstentionReason(reason)) {
    return reason;
  }
  return "other";
}

function tryGracefulDegradationForAbstained(
  model: AssistantModelGenerationResponse,
  packet: EvidencePacket,
): {
  recovered: boolean;
  model?: AssistantModelGenerationResponse;
  claims_removed_count?: number;
} {
  const abstentionReason = resolveAbstentionReasonForRecovery(
    model.abstention_reason as AbstentionReason | undefined,
  );
  const normalizedClaims: AssistantClaim[] = [];

  for (const claim of model.claims) {
    const normalized = normalizeClaimForRecovery(claim, packet);
    if (normalized) {
      normalizedClaims.push(normalized);
    }
  }

  if (normalizedClaims.length > 0) {
    const repaired: AssistantModelGenerationResponse = {
      claims: normalizedClaims,
      support_level: "none",
      abstained: true,
      abstention_reason: abstentionReason,
    };
    if (validateGenerationResponse(repaired, packet).valid) {
      return {
        recovered: true,
        model: repaired,
        claims_removed_count: model.claims.length - normalizedClaims.length,
      };
    }
  }

  const safe = buildSafeAbstentionModel(abstentionReason);
  if (validateGenerationResponse(safe, packet).valid) {
    return {
      recovered: true,
      model: safe,
      claims_removed_count: model.claims.length,
    };
  }

  return { recovered: false, claims_removed_count: model.claims.length };
}

export function tryGracefulDegradation(
  model: AssistantModelGenerationResponse,
  packet: EvidencePacket,
): {
  recovered: boolean;
  model?: AssistantModelGenerationResponse;
  claims_removed_count?: number;
} {
  if (model.abstained === true) {
    return tryGracefulDegradationForAbstained(model, packet);
  }

  const kept: AssistantClaim[] = [];

  for (const claim of model.claims) {
    const candidate = normalizeClaimForRecovery(claim, packet);
    if (!candidate) {
      continue;
    }
    const singleModel: AssistantModelGenerationResponse = {
      ...model,
      claims: [candidate],
      abstained: false,
      abstention_reason: undefined,
      support_level: inferSupportLevelFromClaims([candidate], false),
    };
    if (validateGenerationResponse(singleModel, packet).valid) {
      kept.push(candidate);
    }
  }

  if (kept.length === 0) {
    const abstention = buildSafeAbstentionModel("irrelevant_evidence");
    if (validateGenerationResponse(abstention, packet).valid) {
      return {
        recovered: true,
        model: abstention,
        claims_removed_count: model.claims.length,
      };
    }
    return { recovered: false, claims_removed_count: model.claims.length };
  }

  const degraded: AssistantModelGenerationResponse = {
    ...model,
    claims: kept,
    abstained: false,
    abstention_reason: undefined,
    support_level: inferSupportLevelFromClaims(kept, false),
  };

  if (!validateGenerationResponse(degraded, packet).valid) {
    return { recovered: false, claims_removed_count: model.claims.length };
  }

  return {
    recovered: true,
    model: degraded,
    claims_removed_count: model.claims.length - kept.length,
  };
}

export function resolveValidatedModelResponse(
  modelJson: unknown,
  packet: EvidencePacket,
  recovery: Partial<RecoveryDiagnostics> = {},
): ResolveValidatedModelResponseResult {
  const meta: RecoveryDiagnostics = {
    deterministic_repair_applied:
      recovery.deterministic_repair_applied ?? false,
    model_retry_attempted: recovery.model_retry_attempted ?? false,
    model_retry_succeeded: recovery.model_retry_succeeded ?? false,
    graceful_degradation_applied:
      recovery.graceful_degradation_applied ?? false,
  };

  const parsed = parseAssistantModelGenerationResponse(modelJson);
  if (!parsed.ok) {
    meta.validation_stage = "schema_parse";
    meta.validation_issue_count = parsed.errors.length;
    meta.validation_issue_codes = stableValidationIssueCodes(
      parsed.errors,
    ).join(",");
    return {
      ok: false,
      stage: "schema_parse",
      errors: parsed.errors,
      recovery: meta,
    };
  }

  const model = parsed.value;
  const validation = validateGenerationResponse(model, packet);
  if (validation.valid) {
    return { ok: true, model, recovery: meta };
  }

  meta.validation_stage = inferValidationStage(validation.errors);
  meta.validation_issue_count = validation.errors.length;
  meta.validation_issue_codes = stableValidationIssueCodes(
    validation.errors,
  ).join(",");

  const deterministic = tryDeterministicRecovery(model, packet);
  if (deterministic.recovered && deterministic.model) {
    meta.deterministic_repair_applied = true;
    meta.claims_removed_count = deterministic.claims_removed_count;
    meta.citations_normalized_count = deterministic.citations_normalized_count;
    return { ok: true, model: deterministic.model, recovery: meta };
  }

  const graceful = tryGracefulDegradation(model, packet);
  if (graceful.recovered && graceful.model) {
    meta.graceful_degradation_applied = true;
    meta.claims_removed_count = graceful.claims_removed_count;
    return { ok: true, model: graceful.model, recovery: meta };
  }

  return {
    ok: false,
    stage: meta.validation_stage ?? "evidence_integrity",
    errors: validation.errors,
    recovery: meta,
  };
}

export function logGenerationRecoveryDiagnostics(
  recovery: RecoveryDiagnostics,
  errors: string[] = [],
) {
  const summary = summarizeValidationIssues(errors);
  console.warn(
    `[assistant-generation recovery] ${JSON.stringify({
      validation_stage: recovery.validation_stage,
      validation_issue_count: recovery.validation_issue_count,
      validation_issue_codes: recovery.validation_issue_codes,
      deterministic_repair_applied: recovery.deterministic_repair_applied,
      model_retry_attempted: recovery.model_retry_attempted,
      model_retry_succeeded: recovery.model_retry_succeeded,
      graceful_degradation_applied: recovery.graceful_degradation_applied,
      claims_removed_count: recovery.claims_removed_count,
      citations_normalized_count: recovery.citations_normalized_count,
      issue_summary: summary,
    })}`,
  );
}
