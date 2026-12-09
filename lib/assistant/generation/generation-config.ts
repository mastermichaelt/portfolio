import { loadEnvFiles } from "@/lib/assistant/env/load-env";
import { DEFAULT_EVIDENCE_CHARACTER_BUDGET } from "./evidence-packet";

export const DEFAULT_GENERATION_MODEL = "gpt-5.6-terra";
export const DEFAULT_GENERATION_TOP_K = 10;

/** Development default; production should set ASSISTANT_EVIDENCE_CHARACTER_BUDGET explicitly. */
export const DEV_DEFAULT_EVIDENCE_CHARACTER_BUDGET =
  DEFAULT_EVIDENCE_CHARACTER_BUDGET;

/** Heuristic chars-per-token for approximate prompt budgeting (not tokenizer-exact). */
export const APPROX_CHARS_PER_TOKEN = 4;

export type GenerationResourceConfig = {
  model: string;
  topK: number;
  evidenceCharacterBudget: number;
  approximatePromptTokenBudget: number;
  maxOutputTokens: number;
  requestTimeoutMs: number;
  maxQuestionLength: number;
  maxModelResponseJsonChars: number;
};

function parsePositiveIntEnv(
  raw: string | undefined,
  name: string,
  fallback: number,
): number {
  if (raw === undefined || raw === "") {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${name} must be a positive integer, received "${raw}"`);
  }
  return parsed;
}

/**
 * Load generation resource bounds from the environment (after `.env.local` / `.env`).
 */
export function resolveGenerationConfig(): GenerationResourceConfig {
  loadEnvFiles();

  const model =
    process.env.ASSISTANT_GENERATION_MODEL?.trim() || DEFAULT_GENERATION_MODEL;

  return {
    model,
    topK: parsePositiveIntEnv(
      process.env.ASSISTANT_GENERATION_TOP_K,
      "ASSISTANT_GENERATION_TOP_K",
      DEFAULT_GENERATION_TOP_K,
    ),
    evidenceCharacterBudget: parsePositiveIntEnv(
      process.env.ASSISTANT_EVIDENCE_CHARACTER_BUDGET,
      "ASSISTANT_EVIDENCE_CHARACTER_BUDGET",
      DEV_DEFAULT_EVIDENCE_CHARACTER_BUDGET,
    ),
    approximatePromptTokenBudget: parsePositiveIntEnv(
      process.env.ASSISTANT_GENERATION_PROMPT_TOKEN_BUDGET,
      "ASSISTANT_GENERATION_PROMPT_TOKEN_BUDGET",
      28_000,
    ),
    maxOutputTokens: parsePositiveIntEnv(
      process.env.ASSISTANT_GENERATION_MAX_OUTPUT_TOKENS,
      "ASSISTANT_GENERATION_MAX_OUTPUT_TOKENS",
      2_048,
    ),
    requestTimeoutMs: parsePositiveIntEnv(
      process.env.ASSISTANT_GENERATION_TIMEOUT_MS,
      "ASSISTANT_GENERATION_TIMEOUT_MS",
      120_000,
    ),
    maxQuestionLength: parsePositiveIntEnv(
      process.env.ASSISTANT_GENERATION_MAX_QUESTION_LENGTH,
      "ASSISTANT_GENERATION_MAX_QUESTION_LENGTH",
      4_000,
    ),
    maxModelResponseJsonChars: parsePositiveIntEnv(
      process.env.ASSISTANT_GENERATION_MAX_RESPONSE_JSON_CHARS,
      "ASSISTANT_GENERATION_MAX_RESPONSE_JSON_CHARS",
      24_000,
    ),
  };
}

export function checkApproximatePromptTokenBudget(
  system: string,
  user: string,
  tokenBudget: number,
): { ok: true } | { ok: false; approximateTokens: number } {
  const chars = system.length + user.length;
  const approximateTokens = Math.ceil(chars / APPROX_CHARS_PER_TOKEN);
  if (approximateTokens > tokenBudget) {
    return { ok: false, approximateTokens };
  }
  return { ok: true };
}
