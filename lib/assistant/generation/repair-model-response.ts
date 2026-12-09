import {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  type AbstentionReason,
  type ClaimAttribution,
} from "./response-schema";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidClaimAttribution(
  attribution: string,
): attribution is ClaimAttribution {
  return (CLAIM_ATTRIBUTIONS as readonly string[]).includes(attribution);
}

function isAbstentionReason(value: string): value is AbstentionReason {
  return (ABSTENTION_REASONS as readonly string[]).includes(
    value as AbstentionReason,
  );
}

/**
 * Model outputs sometimes put abstention vocabulary in `claims[].attribution`
 * (e.g. `"abstained"` or an `abstention_reason` value) while `abstained` is true.
 * Repair only that conflation — do not coerce unrelated malformed claims.
 */
export function repairAssistantModelGenerationJson(raw: unknown): unknown {
  if (!isPlainObject(raw)) {
    return raw;
  }

  if (raw.abstained !== true) {
    return raw;
  }

  const claims = raw.claims;
  if (!Array.isArray(claims)) {
    return raw;
  }

  const repairedClaims: unknown[] = [];

  for (const claim of claims) {
    if (!isPlainObject(claim)) {
      repairedClaims.push(claim);
      continue;
    }

    const attribution = claim.attribution;
    if (
      typeof attribution === "string" &&
      isValidClaimAttribution(attribution)
    ) {
      repairedClaims.push(claim);
      continue;
    }

    if (typeof attribution !== "string") {
      repairedClaims.push(claim);
      continue;
    }

    const normalized = attribution.trim().toLowerCase();
    const isAbstentionVocabulary =
      normalized === "abstained" ||
      normalized === "abstention" ||
      isAbstentionReason(normalized);

    if (!isAbstentionVocabulary) {
      repairedClaims.push(claim);
      continue;
    }

    repairedClaims.push({
      ...claim,
      attribution: "uncertain",
    });
  }

  return {
    ...raw,
    claims: repairedClaims,
  };
}
