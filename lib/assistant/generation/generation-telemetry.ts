import { createHash } from "node:crypto";

import { loadEnvFiles } from "@/lib/assistant/env/load-env";

export type GenerationExecutionContext = "cli" | "eval" | "api";

export type TelemetryCaptureProperties = Record<
  string,
  string | number | boolean | undefined
>;

export type GenerationTelemetry = {
  capture: (event: string, properties: TelemetryCaptureProperties) => void;
  flush: () => Promise<void>;
};

const DEFAULT_DISTINCT_ID = "assistant_generation_cli";
const DEFAULT_FLUSH_MS = 3_000;

export function resolveGenerationTelemetryConfig() {
  loadEnvFiles();
  const projectToken =
    process.env.ASSISTANT_GENERATION_POSTHOG_TOKEN?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim() ||
    undefined;
  const explicitOff =
    process.env.ASSISTANT_GENERATION_TELEMETRY?.trim().toLowerCase() ===
    "false";
  const enabled = Boolean(projectToken) && !explicitOff;
  const apiHost =
    process.env.ASSISTANT_GENERATION_POSTHOG_HOST?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() ||
    "https://us.i.posthog.com";
  const distinctId =
    process.env.ASSISTANT_GENERATION_TELEMETRY_DISTINCT_ID?.trim() ||
    DEFAULT_DISTINCT_ID;
  const flushTimeoutMs = Number(
    process.env.ASSISTANT_GENERATION_TELEMETRY_FLUSH_MS ?? DEFAULT_FLUSH_MS,
  );

  return {
    enabled,
    projectToken,
    apiHost: apiHost.replace(/\/$/, ""),
    distinctId,
    flushTimeoutMs:
      Number.isFinite(flushTimeoutMs) && flushTimeoutMs > 0
        ? flushTimeoutMs
        : DEFAULT_FLUSH_MS,
  };
}

export function sanitizeTelemetryProperties(
  properties: Record<string, string | number | boolean | undefined>,
): Record<string, string | number | boolean> {
  const sanitized: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(properties)) {
    if (value === undefined) {
      continue;
    }
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

export function flattenAttributionCounts(
  counts: Record<string, number>,
): Record<string, number> {
  const flat: Record<string, number> = {};
  for (const [key, value] of Object.entries(counts)) {
    if (Number.isFinite(value)) {
      flat[`attribution_${key}`] = value;
    }
  }
  return flat;
}

export function warnTelemetryDeliveryFailure(message: string) {
  console.warn(`[assistant-generation telemetry] ${message}`);
}

export function outputTokenUtilization(
  completionTokens: number | undefined,
  maxOutputTokens: number,
): number | undefined {
  if (
    typeof completionTokens !== "number" ||
    !Number.isFinite(completionTokens) ||
    maxOutputTokens < 1
  ) {
    return undefined;
  }
  return Math.round((completionTokens / maxOutputTokens) * 1000) / 1000;
}

/** Property names that must never appear on generation PostHog events. */
export const GENERATION_TELEMETRY_FORBIDDEN_PROPERTY_KEYS = [
  "question",
  "normalized_question",
  "user_question",
  "answer_text",
  "answer",
  "evidence_packet",
  "retrieval_text",
  "prompt",
  "system_prompt",
  "user_prompt",
  "citation_text",
  "claim_text",
] as const;

export function findForbiddenGenerationTelemetryPropertyKeys(
  properties: Record<string, unknown>,
): string[] {
  const found: string[] = [];
  for (const key of Object.keys(properties)) {
    if (
      (
        GENERATION_TELEMETRY_FORBIDDEN_PROPERTY_KEYS as readonly string[]
      ).includes(key)
    ) {
      found.push(key);
    }
  }
  return found;
}

export function createNoOpGenerationTelemetry(): GenerationTelemetry {
  return {
    capture() {},
    async flush() {},
  };
}

export type CreateGenerationTelemetryOptions = {
  executionContext?: GenerationExecutionContext;
  fetch?: typeof fetch;
  onCapture?: (
    event: string,
    properties: Record<string, string | number | boolean>,
  ) => void; // Post-sanitize snapshot for tests
};

export function createGenerationTelemetry(
  options: CreateGenerationTelemetryOptions = {},
): GenerationTelemetry {
  const config = resolveGenerationTelemetryConfig();
  if (!config.enabled || !config.projectToken) {
    return createNoOpGenerationTelemetry();
  }

  const executionContext = options.executionContext ?? "cli";
  const fetchFn = options.fetch ?? globalThis.fetch;
  const queue: Array<{
    event: string;
    properties: Record<string, string | number | boolean>;
  }> = [];

  return {
    capture(event: string, properties: TelemetryCaptureProperties) {
      try {
        const sanitized = sanitizeTelemetryProperties({
          ...properties,
          execution_context: executionContext,
          analytics_environment: "assistant_generation_tooling",
          telemetry_schema_version: 1,
        });
        options.onCapture?.(event, sanitized);
        queue.push({
          event,
          properties: sanitized,
        });
      } catch {
        // Telemetry must never fail generation.
      }
    },
    async flush() {
      if (queue.length === 0 || typeof fetchFn !== "function") {
        return;
      }

      const batch = queue.splice(0, queue.length);
      const captureUrl = `${config.apiHost}/capture/`;

      type SendOutcome =
        { ok: true } | { ok: false; status: number; event: string };

      const sendOne = async (item: {
        event: string;
        properties: Record<string, string | number | boolean>;
      }): Promise<SendOutcome> => {
        const body = JSON.stringify({
          api_key: config.projectToken,
          event: item.event,
          distinct_id: config.distinctId,
          properties: {
            ...item.properties,
            $lib: "portfolio-assistant-generation",
          },
        });
        const response = await fetchFn(captureUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
        if (!response.ok) {
          return { ok: false, status: response.status, event: item.event };
        }
        return { ok: true };
      };

      try {
        const outcomes = await new Promise<SendOutcome[]>((resolve, reject) => {
          const timeoutId = setTimeout(() => {
            reject(new Error("telemetry flush timeout"));
          }, config.flushTimeoutMs);

          Promise.all(batch.map((item) => sendOne(item))).then(
            (value) => {
              clearTimeout(timeoutId);
              resolve(value);
            },
            (error) => {
              clearTimeout(timeoutId);
              reject(error);
            },
          );
        });

        for (const outcome of outcomes) {
          if (!outcome.ok) {
            warnTelemetryDeliveryFailure(
              `PostHog capture failed for ${outcome.event} (HTTP ${outcome.status})`,
            );
          }
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === "telemetry flush timeout"
        ) {
          warnTelemetryDeliveryFailure("PostHog capture flush timed out");
        } else {
          warnTelemetryDeliveryFailure("PostHog capture flush failed");
        }
      }
    },
  };
}

export function hashOperationalDistinctId(seed: string): string {
  return createHash("sha256").update(seed).digest("hex").slice(0, 32);
}
