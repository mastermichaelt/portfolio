import type { z } from "zod";

import {
  ABSTENTION_REASONS,
  CLAIM_ATTRIBUTIONS,
  SUPPORT_LEVELS,
} from "./structural-schema-constants";

type ZodIssue = z.core.$ZodIssue;

export function formatLegacyStructuralPath(path: PropertyKey[]): string {
  let out = "";
  for (const segment of path) {
    if (typeof segment === "number") {
      out += `[${segment}]`;
    } else if (out === "") {
      out = String(segment);
    } else {
      out += `.${String(segment)}`;
    }
  }
  return out;
}

const ATTRIBUTION_LIST = CLAIM_ATTRIBUTIONS.join(", ");
const SUPPORT_LIST = SUPPORT_LEVELS.join(", ");
const ABSTENTION_LIST = ABSTENTION_REASONS.join(", ");

export function mapStructuralZodIssueToLegacyMessage(issue: ZodIssue): string {
  if (issue.code === "custom") {
    const path = formatLegacyStructuralPath(issue.path);
    switch (issue.message) {
      case "CLAIM_TEXT_EMPTY":
        return `${path} must be a non-empty string`;
      case "CLAIM_CITATIONS_NOT_ARRAY":
        return `${path} must be an array when present`;
      case "CITATION_NOT_OBJECT":
        return `${path} must be an object`;
      case "CITATION_EVIDENCE_EMPTY":
        return path.endsWith(".evidence_id")
          ? `${path} must be a non-empty string`
          : `${path}.evidence_id must be a non-empty string`;
      case "CITATION_UNIT_EMPTY":
        return path.endsWith(".unit_id")
          ? `${path} must be a non-empty string`
          : `${path}.unit_id must be a non-empty string`;
      case "ABSTENTION_REQUIRED":
      case "ABSTENTION_REASON_INVALID":
        return `abstention_reason is required when abstained is true and must be one of: ${ABSTENTION_LIST}`;
      case "ABSTENTION_FORBIDDEN":
        return "abstention_reason must be absent when abstained is false";
      default:
        return issue.message;
    }
  }

  const path = issue.path;
  const legacyPath = formatLegacyStructuralPath(path);

  if (path[0] === "claims" && path.length === 1) {
    if (
      issue.code === "too_small" ||
      issue.code === "invalid_type" ||
      issue.code === "invalid_value"
    ) {
      return "claims must be a non-empty array";
    }
  }

  if (
    path.length === 2 &&
    path[0] === "claims" &&
    typeof path[1] === "number"
  ) {
    if (issue.code === "invalid_type") {
      return `claims[${path[1]}] must be an object`;
    }
  }

  if (legacyPath.match(/^claims\[\d+\]\.text$/)) {
    return `${legacyPath} must be a non-empty string`;
  }

  if (legacyPath.match(/^claims\[\d+\]\.attribution$/)) {
    return `${legacyPath} must be one of: ${ATTRIBUTION_LIST}`;
  }

  if (legacyPath.match(/^claims\[\d+\]\.citations$/)) {
    return `${legacyPath} must be an array when present`;
  }

  if (legacyPath.match(/^claims\[\d+\]\.citations\[\d+\]$/)) {
    if (issue.code === "invalid_type") {
      return `${legacyPath} must be an object`;
    }
  }

  if (legacyPath.match(/^claims\[\d+\]\.citations\[\d+\]\.evidence_id$/)) {
    return `${legacyPath} must be a non-empty string`;
  }

  if (legacyPath.match(/^claims\[\d+\]\.citations\[\d+\]\.unit_id$/)) {
    return `${legacyPath} must be a non-empty string`;
  }

  if (path[0] === "support_level") {
    return `support_level must be one of: ${SUPPORT_LIST}`;
  }

  if (path[0] === "abstained") {
    return "abstained must be a boolean";
  }

  if (path[0] === "abstention_reason") {
    return `abstention_reason is required when abstained is true and must be one of: ${ABSTENTION_LIST}`;
  }

  return issue.message;
}

/** Lexicographic ordering aligned with the pre-Zod hand-rolled parser. */
export function legacyStructuralErrorSortKey(message: string): number[] {
  if (message === "claims must be a non-empty array") {
    return [0];
  }

  const claimObject = message.match(/^claims\[(\d+)\] must be an object$/);
  if (claimObject) {
    return [1, Number(claimObject[1]), 0];
  }

  const claimText = message.match(
    /^claims\[(\d+)\]\.text must be a non-empty string$/,
  );
  if (claimText) {
    return [1, Number(claimText[1]), 1];
  }

  const claimAttribution = message.match(
    /^claims\[(\d+)\]\.attribution must be one of:/,
  );
  if (claimAttribution) {
    return [1, Number(claimAttribution[1]), 2];
  }

  const claimCitationsArray = message.match(
    /^claims\[(\d+)\]\.citations must be an array when present$/,
  );
  if (claimCitationsArray) {
    return [1, Number(claimCitationsArray[1]), 3];
  }

  const citationObject = message.match(
    /^claims\[(\d+)\]\.citations\[(\d+)\] must be an object$/,
  );
  if (citationObject) {
    return [1, Number(citationObject[1]), 4, Number(citationObject[2]), 0];
  }

  const citationEvidence = message.match(
    /^claims\[(\d+)\]\.citations\[(\d+)\]\.evidence_id must be a non-empty string$/,
  );
  if (citationEvidence) {
    return [1, Number(citationEvidence[1]), 4, Number(citationEvidence[2]), 1];
  }

  const citationUnit = message.match(
    /^claims\[(\d+)\]\.citations\[(\d+)\]\.unit_id must be a non-empty string$/,
  );
  if (citationUnit) {
    return [1, Number(citationUnit[1]), 4, Number(citationUnit[2]), 2];
  }

  if (message.startsWith("support_level must be one of:")) {
    return [2, 0];
  }
  if (message === "abstained must be a boolean") {
    return [2, 1];
  }
  if (message.startsWith("abstention_reason")) {
    return [2, 2];
  }

  return [9];
}

export function compareLegacyStructuralErrors(a: string, b: string): number {
  const ka = legacyStructuralErrorSortKey(a);
  const kb = legacyStructuralErrorSortKey(b);
  const len = Math.max(ka.length, kb.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (ka[i] ?? -1) - (kb[i] ?? -1);
    if (diff !== 0) {
      return diff;
    }
  }
  return a.localeCompare(b);
}

export function mapAndSortStructuralZodIssues(issues: ZodIssue[]): string[] {
  const messages = issues.map((issue) =>
    mapStructuralZodIssueToLegacyMessage(issue),
  );
  return [...messages].sort(compareLegacyStructuralErrors);
}
