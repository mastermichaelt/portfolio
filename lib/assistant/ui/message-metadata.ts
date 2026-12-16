import type {
  AssistantPublicAnswer,
  AssistantPublicUsage,
} from "@/lib/assistant/api/public-envelope";

/** `metadata.custom` key for grounded generate payloads on assistant messages. */
export const PORTFOLIO_GROUNDED_METADATA_KEY = "portfolioGrounded";

export type PortfolioGroundedMessageMetadata = {
  answer: AssistantPublicAnswer;
  usage?: AssistantPublicUsage;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readPortfolioGroundedMetadata(
  custom: Record<string, unknown> | undefined,
): PortfolioGroundedMessageMetadata | null {
  if (!custom) {
    return null;
  }
  const raw = custom[PORTFOLIO_GROUNDED_METADATA_KEY];
  if (!isPlainObject(raw) || !isPlainObject(raw.answer)) {
    return null;
  }
  return raw as PortfolioGroundedMessageMetadata;
}
