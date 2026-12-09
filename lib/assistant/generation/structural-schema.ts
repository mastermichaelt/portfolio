import { z } from "zod";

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

export type SupportLevel = (typeof SUPPORT_LEVELS)[number];
export type ClaimAttribution = (typeof CLAIM_ATTRIBUTIONS)[number];
export type AbstentionReason = (typeof ABSTENTION_REASONS)[number];
export type AssistantCitation = {
  evidence_id: string;
  unit_id: string;
};
export type AssistantClaim = {
  text: string;
  attribution: ClaimAttribution;
  citations?: AssistantCitation[];
};
export type AssistantModelGenerationResponse = {
  claims: AssistantClaim[];
  support_level: SupportLevel;
  abstained: boolean;
  abstention_reason?: AbstentionReason;
};

export type StructuralParseResult =
  | { ok: true; value: AssistantModelGenerationResponse }
  | { ok: false; errors: string[] };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateCitationShape(
  citation: unknown,
  path: string,
  errors: string[],
): void {
  if (!isPlainObject(citation)) {
    errors.push(`${path} must be an object`);
    return;
  }
  if (typeof citation.evidence_id !== "string" || !citation.evidence_id) {
    errors.push(`${path}.evidence_id must be a non-empty string`);
  }
  if (typeof citation.unit_id !== "string" || !citation.unit_id) {
    errors.push(`${path}.unit_id must be a non-empty string`);
  }
}

function validateModelStructure(
  value: Record<string, unknown>,
  errors: string[],
): void {
  const claims = value.claims;
  if (!Array.isArray(claims) || claims.length === 0) {
    errors.push("claims must be a non-empty array");
  } else {
    claims.forEach((claim, index) => {
      if (!isPlainObject(claim)) {
        errors.push(`claims[${index}] must be an object`);
        return;
      }
      if (typeof claim.text !== "string" || claim.text.trim() === "") {
        errors.push(`claims[${index}].text must be a non-empty string`);
      }
      const attribution = claim.attribution;
      if (
        typeof attribution !== "string" ||
        !CLAIM_ATTRIBUTIONS.includes(attribution as ClaimAttribution)
      ) {
        errors.push(
          `claims[${index}].attribution must be one of: ${CLAIM_ATTRIBUTIONS.join(", ")}`,
        );
      }
      if (claim.citations !== undefined) {
        if (!Array.isArray(claim.citations)) {
          errors.push(
            `claims[${index}].citations must be an array when present`,
          );
        } else {
          claim.citations.forEach((citation, cIndex) => {
            validateCitationShape(
              citation,
              `claims[${index}].citations[${cIndex}]`,
              errors,
            );
          });
        }
      }
    });
  }

  const supportLevel = value.support_level;
  if (
    typeof supportLevel !== "string" ||
    !SUPPORT_LEVELS.includes(supportLevel as SupportLevel)
  ) {
    errors.push(`support_level must be one of: ${SUPPORT_LEVELS.join(", ")}`);
  }

  const abstained = value.abstained;
  if (typeof abstained !== "boolean") {
    errors.push("abstained must be a boolean");
  }

  const abstentionReason = value.abstention_reason;
  if (abstained === true) {
    if (
      typeof abstentionReason !== "string" ||
      !ABSTENTION_REASONS.includes(abstentionReason as AbstentionReason)
    ) {
      errors.push(
        `abstention_reason is required when abstained is true and must be one of: ${ABSTENTION_REASONS.join(", ")}`,
      );
    }
  } else if (abstained === false && abstentionReason !== undefined) {
    errors.push("abstention_reason must be absent when abstained is false");
  }
}

/** Zod schema — structural rules enforced in superRefine (legacy error strings). */
export const assistantModelGenerationResponseSchema = z
  .object({
    claims: z.array(z.unknown()),
    support_level: z.unknown(),
    abstained: z.unknown(),
    abstention_reason: z.unknown().optional(),
  })
  .superRefine((value, ctx) => {
    const errors: string[] = [];
    validateModelStructure(value as Record<string, unknown>, errors);
    for (const message of errors) {
      ctx.addIssue({ code: "custom", message });
    }
  });

function materializeModel(
  value: Record<string, unknown>,
): AssistantModelGenerationResponse {
  const claims = (value.claims as unknown[]).map((claim) => {
    const record = claim as Record<string, unknown>;
    const parsed: AssistantClaim = {
      text: record.text as string,
      attribution: record.attribution as ClaimAttribution,
    };
    if (record.citations !== undefined) {
      parsed.citations = record.citations as AssistantCitation[];
    }
    return parsed;
  });

  const abstained = value.abstained as boolean;
  const model: AssistantModelGenerationResponse = {
    claims,
    support_level: value.support_level as SupportLevel,
    abstained,
  };
  if (abstained === true) {
    model.abstention_reason = value.abstention_reason as AbstentionReason;
  }
  return model;
}

/**
 * Authoritative structural parse for model JSON (Zod entrypoint; legacy error strings).
 */
export function parseStructuralAssistantModelGenerationResponse(
  raw: unknown,
): StructuralParseResult {
  let value: unknown = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return { ok: false, errors: ["Response is not valid JSON"] };
    }
  }

  if (!isPlainObject(value)) {
    return { ok: false, errors: ["Response must be a JSON object"] };
  }

  const result = assistantModelGenerationResponseSchema.safeParse(value);
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  return { ok: true, value: materializeModel(value) };
}
