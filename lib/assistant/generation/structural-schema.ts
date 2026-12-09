import { z } from "zod";

import {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  SUPPORT_LEVELS,
} from "./structural-schema-constants";
import {
  dedupeSortedLegacyStructuralErrors,
  mapAndSortStructuralZodIssues,
} from "./structural-schema-legacy-errors";

export {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  SUPPORT_LEVELS,
} from "./structural-schema-constants";

export const supportLevelSchema = z.enum(SUPPORT_LEVELS);
export const claimAttributionSchema = z.enum(CLAIM_ATTRIBUTIONS);
export const abstentionReasonSchema = z.enum(ABSTENTION_REASONS);

/** Non-empty after trim; does not mutate the stored string. */
export const claimTextSchema = z
  .string()
  .refine((value) => value.trim() !== "", {
    error: "CLAIM_TEXT_EMPTY",
  });

export const citationEvidenceIdSchema = z.string().min(1);
export const citationUnitIdSchema = z.string().min(1);

const assistantCitationFields = z.object({
  evidence_id: citationEvidenceIdSchema,
  unit_id: citationUnitIdSchema,
});

export const assistantCitationSchema = assistantCitationFields.catchall(
  z.unknown(),
);

const assistantClaimFields = z.object({
  text: claimTextSchema,
  attribution: claimAttributionSchema,
  citations: z.array(assistantCitationSchema).optional(),
});

export const assistantClaimSchema = assistantClaimFields.catchall(z.unknown());

export const assistantModelFields = z.object({
  claims: z.array(assistantClaimSchema).min(1),
  support_level: supportLevelSchema,
  abstained: z.boolean(),
  abstention_reason: z.unknown().optional(),
});

export const assistantModelGenerationResponseSchema = assistantModelFields;

/**
 * Conditional abstention semantics (legacy contract), validated independently so
 * unrelated claim failures do not suppress reason rules.
 */
export const abstentionSemanticsSchema = z
  .object({
    abstained: z.boolean(),
    abstention_reason: z.unknown().optional(),
  })
  .superRefine((model, ctx) => {
    if (model.abstained === true) {
      const reason = model.abstention_reason;
      if (
        typeof reason !== "string" ||
        !ABSTENTION_REASONS.includes(
          reason as (typeof ABSTENTION_REASONS)[number],
        )
      ) {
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
  support_level: z.infer<typeof supportLevelSchema>;
  abstained: z.infer<typeof assistantModelFields.shape.abstained>;
  abstention_reason?: AbstentionReason;
};

export type StructuralParseResult =
  | { ok: true; value: AssistantModelGenerationResponse }
  | { ok: false; errors: string[] };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toLegacySuccessfulModel(
  parsed: z.infer<typeof assistantModelFields>,
): AssistantModelGenerationResponse {
  return {
    claims: parsed.claims,
    support_level: parsed.support_level,
    abstained: parsed.abstained,
    abstention_reason: parsed.abstained
      ? (parsed.abstention_reason as AbstentionReason)
      : undefined,
  };
}

function collectStructuralZodIssues(
  value: Record<string, unknown>,
): z.core.$ZodIssue[] {
  const structural = assistantModelGenerationResponseSchema.safeParse(value);
  const abstention = abstentionSemanticsSchema.safeParse({
    abstained: value.abstained,
    abstention_reason: value.abstention_reason,
  });

  const issues: z.core.$ZodIssue[] = [];
  if (!structural.success) {
    issues.push(...structural.error.issues);
  }
  if (!abstention.success) {
    issues.push(...abstention.error.issues);
  }
  return issues;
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

  const issues = collectStructuralZodIssues(value);
  if (issues.length > 0) {
    return {
      ok: false,
      errors: dedupeSortedLegacyStructuralErrors(
        mapAndSortStructuralZodIssues(issues),
      ),
    };
  }

  const structural = assistantModelGenerationResponseSchema.safeParse(value);
  const abstention = abstentionSemanticsSchema.safeParse({
    abstained: value.abstained,
    abstention_reason: value.abstention_reason,
  });
  if (!structural.success || !abstention.success) {
    const lateIssues = [
      ...(structural.success ? [] : structural.error.issues),
      ...(abstention.success ? [] : abstention.error.issues),
    ];
    return {
      ok: false,
      errors: dedupeSortedLegacyStructuralErrors(
        mapAndSortStructuralZodIssues(lateIssues),
      ),
    };
  }

  return { ok: true, value: toLegacySuccessfulModel(structural.data) };
}
