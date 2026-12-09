import { z } from "zod";

import {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  SUPPORT_LEVELS,
} from "./structural-schema-constants";
import { mapAndSortStructuralZodIssues } from "./structural-schema-legacy-errors";

export {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  SUPPORT_LEVELS,
} from "./structural-schema-constants";

export const supportLevelSchema = z.enum(SUPPORT_LEVELS);
export const claimAttributionSchema = z.enum(CLAIM_ATTRIBUTIONS);
export const abstentionReasonSchema = z.enum(ABSTENTION_REASONS);

const assistantCitationFields = z.object({
  evidence_id: z.string(),
  unit_id: z.string(),
});

export const assistantCitationSchema = assistantCitationFields
  .catchall(z.unknown())
  .superRefine((citation, ctx) => {
    if (citation.evidence_id === "") {
      ctx.addIssue({
        code: "custom",
        message: "CITATION_EVIDENCE_EMPTY",
        path: ["evidence_id"],
      });
    }
    if (citation.unit_id === "") {
      ctx.addIssue({
        code: "custom",
        message: "CITATION_UNIT_EMPTY",
        path: ["unit_id"],
      });
    }
  });

const assistantClaimFields = z.object({
  text: z.string(),
  attribution: claimAttributionSchema,
  citations: z.array(assistantCitationSchema).optional(),
});

export const assistantClaimSchema = assistantClaimFields
  .catchall(z.unknown())
  .superRefine((claim, ctx) => {
    if (claim.text.trim() === "") {
      ctx.addIssue({
        code: "custom",
        message: "CLAIM_TEXT_EMPTY",
        path: ["text"],
      });
    }
  });

const assistantModelFields = z.object({
  claims: z.array(assistantClaimSchema).min(1),
  support_level: supportLevelSchema,
  abstained: z.boolean(),
  abstention_reason: abstentionReasonSchema.optional(),
});

export const assistantModelGenerationResponseSchema =
  assistantModelFields.superRefine((model, ctx) => {
    if (model.abstained === true) {
      if (model.abstention_reason === undefined) {
        ctx.addIssue({
          code: "custom",
          message: "ABSTENTION_REQUIRED",
          path: ["abstention_reason"],
        });
      }
    } else if (
      model.abstained === false &&
      model.abstention_reason !== undefined
    ) {
      ctx.addIssue({
        code: "custom",
        message: "ABSTENTION_FORBIDDEN",
        path: ["abstention_reason"],
      });
    }
  });

export type SupportLevel = z.infer<typeof supportLevelSchema>;
export type ClaimAttribution = z.infer<typeof claimAttributionSchema>;
export type AbstentionReason = z.infer<typeof abstentionReasonSchema>;
export type AssistantCitation = z.infer<typeof assistantCitationFields>;
export type AssistantClaim = z.infer<typeof assistantClaimFields>;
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

type ParsedModel = z.infer<typeof assistantModelFields>;

function toLegacySuccessfulModel(
  parsed: ParsedModel,
): AssistantModelGenerationResponse {
  return {
    claims: parsed.claims,
    support_level: parsed.support_level,
    abstained: parsed.abstained,
    abstention_reason: parsed.abstained ? parsed.abstention_reason : undefined,
  };
}

/**
 * Authoritative structural parse for model JSON (declarative Zod + legacy error contract).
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
      errors: mapAndSortStructuralZodIssues(result.error.issues),
    };
  }

  return { ok: true, value: toLegacySuccessfulModel(result.data) };
}
