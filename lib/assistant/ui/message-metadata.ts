import type {
  AssistantPublicAnswer,
  AssistantPublicUsage,
} from "@/lib/assistant/api/public-envelope";
import { parseAssistantGenerateSuccessBody } from "@/lib/assistant/api/parse-generate-success-body";

/** `metadata.custom` key for grounded generate payloads on assistant messages. */
export const PORTFOLIO_GROUNDED_METADATA_KEY = "portfolioGrounded";

export type PortfolioGroundedMessageMetadata = {
  answer: AssistantPublicAnswer;
  usage?: AssistantPublicUsage;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Validates grounded metadata with the same rules as a successful generate response. */
export function readPortfolioGroundedMetadata(
  custom: Record<string, unknown> | undefined,
): PortfolioGroundedMessageMetadata | null {
  if (!custom) {
    return null;
  }
  const raw = custom[PORTFOLIO_GROUNDED_METADATA_KEY];
  if (!isPlainObject(raw)) {
    return null;
  }
  const parsed = parseAssistantGenerateSuccessBody({
    answer: raw.answer,
    usage: raw.usage,
  });
  if (!parsed) {
    return null;
  }
  return { answer: parsed.answer, usage: parsed.usage };
}
