/**
 * Frozen behavioral reference: structural parse from `origin/main` @ 57eaa95
 * (pre–zod-structural). Characterization tests compare the Zod implementation
 * against this module only — not production code.
 */

export const REFERENCE_CLAIM_ATTRIBUTIONS = [
  "evidence_supported",
  "evidence_inferred",
  "general_knowledge",
  "uncertain",
] as const;

export const REFERENCE_SUPPORT_LEVELS = ["full", "partial", "none"] as const;

export const REFERENCE_ABSTENTION_REASONS = [
  "no_retrieval_hits",
  "irrelevant_evidence",
  "unsupported_personal_claim",
  "conflicting_evidence",
  "policy_refusal",
  "other",
] as const;

export type ReferenceModelGenerationResponse = {
  claims: Array<Record<string, unknown>>;
  support_level: (typeof REFERENCE_SUPPORT_LEVELS)[number];
  abstained: boolean;
  abstention_reason?: (typeof REFERENCE_ABSTENTION_REASONS)[number];
};

export type ReferenceParseResult =
  | { ok: true; value: ReferenceModelGenerationResponse }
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

/** @internal Exported for tests that assert reference behaviour directly. */
export function referenceParseAssistantModelGenerationResponse(
  raw: unknown,
): ReferenceParseResult {
  const errors: string[] = [];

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
        !REFERENCE_CLAIM_ATTRIBUTIONS.includes(
          attribution as (typeof REFERENCE_CLAIM_ATTRIBUTIONS)[number],
        )
      ) {
        errors.push(
          `claims[${index}].attribution must be one of: ${REFERENCE_CLAIM_ATTRIBUTIONS.join(", ")}`,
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
    !REFERENCE_SUPPORT_LEVELS.includes(
      supportLevel as (typeof REFERENCE_SUPPORT_LEVELS)[number],
    )
  ) {
    errors.push(
      `support_level must be one of: ${REFERENCE_SUPPORT_LEVELS.join(", ")}`,
    );
  }

  const abstained = value.abstained;
  if (typeof abstained !== "boolean") {
    errors.push("abstained must be a boolean");
  }

  const abstentionReason = value.abstention_reason;
  if (abstained === true) {
    if (
      typeof abstentionReason !== "string" ||
      !REFERENCE_ABSTENTION_REASONS.includes(
        abstentionReason as (typeof REFERENCE_ABSTENTION_REASONS)[number],
      )
    ) {
      errors.push(
        `abstention_reason is required when abstained is true and must be one of: ${REFERENCE_ABSTENTION_REASONS.join(", ")}`,
      );
    }
  } else if (abstained === false && abstentionReason !== undefined) {
    errors.push("abstention_reason must be absent when abstained is false");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      claims: claims as Array<Record<string, unknown>>,
      support_level: supportLevel as (typeof REFERENCE_SUPPORT_LEVELS)[number],
      abstained: abstained as boolean,
      abstention_reason:
        abstained === true
          ? (abstentionReason as (typeof REFERENCE_ABSTENTION_REASONS)[number])
          : undefined,
    },
  };
}
