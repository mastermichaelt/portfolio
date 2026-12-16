/** Server-only configuration for the assistant generation API route. */

/** Visitor-safe copy when public generation is disabled. */
export const ASSISTANT_PUBLIC_DISABLED_MESSAGE =
  "Public assistant generation is temporarily unavailable. Please check back later.";

/**
 * Public assistant availability for navigation, `/assistant`, and the generation API.
 *
 * Fail-closed: only `true` (case-insensitive, trimmed) enables the assistant.
 * Unset, empty, `false`/`0`/`no`, and any other value keep public surfaces off.
 */
export function resolveAssistantPublicEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const raw = env.ASSISTANT_PUBLIC_ENABLED;
  if (raw === undefined) {
    return false;
  }
  return raw.trim().toLowerCase() === "true";
}

function parsePositiveInt(
  raw: string | undefined,
  name: string,
  fallback: number,
): number {
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${name} must be a positive integer, received "${raw}"`);
  }
  return parsed;
}

const RATE_LIMIT_TRUE_VALUES = new Set(["1", "true", "yes"]);

function parseBoolean(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }
  return RATE_LIMIT_TRUE_VALUES.has(raw.trim().toLowerCase());
}

export type AssistantApiConfig = {
  /** When false, POST /api/assistant/generate returns 503 and /assistant shows maintenance UX. */
  publicEnabled: boolean;
  maxBodyBytes: number;
  rateLimitEnabled: boolean;
  perClientPerMinute: number;
  perClientPerHour: number;
  perClientPerDay: number;
  globalPerDay: number;
};

export function resolveAssistantApiConfig(
  env: NodeJS.ProcessEnv = process.env,
): AssistantApiConfig {
  return {
    publicEnabled: resolveAssistantPublicEnabled(env),
    maxBodyBytes: parsePositiveInt(
      env.ASSISTANT_API_MAX_BODY_BYTES,
      "ASSISTANT_API_MAX_BODY_BYTES",
      16_384,
    ),
    rateLimitEnabled: parseBoolean(env.ASSISTANT_API_RATE_LIMIT_ENABLED, true),
    perClientPerMinute: parsePositiveInt(
      env.ASSISTANT_API_RATE_LIMIT_PER_MINUTE,
      "ASSISTANT_API_RATE_LIMIT_PER_MINUTE",
      8,
    ),
    perClientPerHour: parsePositiveInt(
      env.ASSISTANT_API_RATE_LIMIT_PER_HOUR,
      "ASSISTANT_API_RATE_LIMIT_PER_HOUR",
      40,
    ),
    perClientPerDay: parsePositiveInt(
      env.ASSISTANT_API_RATE_LIMIT_PER_DAY,
      "ASSISTANT_API_RATE_LIMIT_PER_DAY",
      120,
    ),
    globalPerDay: parsePositiveInt(
      env.ASSISTANT_API_RATE_LIMIT_GLOBAL_PER_DAY,
      "ASSISTANT_API_RATE_LIMIT_GLOBAL_PER_DAY",
      2_000,
    ),
  };
}
