import { requireOpenAIApiKey } from "@/lib/assistant/providers/embedding-config";
import { buildOpenAIRequestHeaders } from "@/lib/assistant/providers/openai-headers";
import { GenerationParseError } from "@/lib/assistant/generation/errors";
import { resolveGenerationConfig } from "@/lib/assistant/generation/generation-config";

export const OPENAI_CHAT_COMPLETIONS_URL =
  "https://api.openai.com/v1/chat/completions";

type FetchFn = typeof fetch;

const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

function raceWithReadDeadline<T>(
  promise: Promise<T>,
  budgetMs: number,
  requestTimeoutMs: number,
  onTimeout?: () => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      onTimeout?.();
      reject(
        new Error(`OpenAI chat request timed out after ${requestTimeoutMs}ms`),
      );
    }, budgetMs);

    promise.then(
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
}

function cancelResponseBody(response: Response) {
  if (!response?.body || response.bodyUsed) {
    return;
  }
  try {
    const cancelResult = response.body.cancel();
    if (cancelResult && typeof cancelResult.then === "function") {
      cancelResult.catch(() => {
        // Body may already be locked by an in-flight reader.
      });
    }
  } catch {
    // Best-effort — body may already be consumed or locked.
  }
}

export type ChatRequestDeadline = ReturnType<typeof createChatRequestDeadline>;

/**
 * End-to-end budget for one chat completion call (all attempts, retries, and body reads).
 */
export function createChatRequestDeadline(requestTimeoutMs: number) {
  const startedAt = Date.now();

  const remainingMs = () =>
    Math.max(0, requestTimeoutMs - (Date.now() - startedAt));

  const assertRemaining = () => {
    if (remainingMs() <= 0) {
      throw new Error(
        `OpenAI chat request timed out after ${requestTimeoutMs}ms`,
      );
    }
  };

  let attemptController: AbortController | null = null;
  let attemptAbortTimer: ReturnType<typeof setTimeout> | null = null;
  let attemptResponse: Response | null = null;

  const clearAttemptAbort = () => {
    if (attemptAbortTimer) {
      clearTimeout(attemptAbortTimer);
    }
    attemptAbortTimer = null;
    attemptController = null;
    attemptResponse = null;
  };

  const abortActiveAttempt = (response?: Response | null) => {
    attemptController?.abort();
    const target = response ?? attemptResponse;
    if (target) {
      cancelResponseBody(target);
    }
  };

  const armAttemptAbort = () => {
    clearAttemptAbort();
    attemptController = new AbortController();
    const budgetMs = remainingMs();
    if (budgetMs <= 0) {
      attemptController.abort();
      return attemptController;
    }
    attemptAbortTimer = setTimeout(() => {
      abortActiveAttempt();
    }, budgetMs);
    return attemptController;
  };

  const finishAttempt = () => {
    if (attemptAbortTimer) {
      clearTimeout(attemptAbortTimer);
    }
    attemptAbortTimer = null;
    attemptController = null;
    attemptResponse = null;
  };

  const timeoutError = () =>
    new Error(`OpenAI chat request timed out after ${requestTimeoutMs}ms`);

  return {
    remainingMs,
    assertRemaining,
    async sleep(ms: number) {
      assertRemaining();
      const waitMs = Math.min(ms, remainingMs());
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      assertRemaining();
    },
    async fetch(fetchFn: FetchFn, url: string, init: RequestInit) {
      assertRemaining();
      const controller = armAttemptAbort();
      try {
        const response = await fetchFn(url, {
          ...init,
          signal: controller.signal,
        });
        attemptResponse = response;
        return response;
      } catch (error) {
        finishAttempt();
        if (error instanceof Error && error.name === "AbortError") {
          throw timeoutError();
        }
        throw error;
      }
    },
    async readJson(response: Response): Promise<unknown> {
      assertRemaining();
      const budgetMs = remainingMs();
      try {
        const payload = await raceWithReadDeadline(
          response.json(),
          budgetMs,
          requestTimeoutMs,
          () => abortActiveAttempt(response),
        );
        assertRemaining();
        return payload;
      } catch (error) {
        abortActiveAttempt(response);
        if (error instanceof Error && error.name === "AbortError") {
          throw timeoutError();
        }
        throw error;
      } finally {
        finishAttempt();
      }
    },
    async readText(response: Response): Promise<string> {
      assertRemaining();
      const budgetMs = remainingMs();
      try {
        const text = await raceWithReadDeadline(
          response.text(),
          budgetMs,
          requestTimeoutMs,
          () => abortActiveAttempt(response),
        );
        assertRemaining();
        return text;
      } catch (error) {
        abortActiveAttempt(response);
        if (error instanceof Error && error.name === "AbortError") {
          throw timeoutError();
        }
        throw error;
      } finally {
        finishAttempt();
      }
    },
  };
}

async function readErrorBody(
  response: Response,
  deadline: ChatRequestDeadline,
): Promise<string> {
  try {
    const json = await deadline.readJson(response);
    if (
      json &&
      typeof json === "object" &&
      "error" in json &&
      json.error &&
      typeof json.error === "object" &&
      "message" in json.error &&
      typeof (json.error as { message?: unknown }).message === "string"
    ) {
      return (json.error as { message: string }).message;
    }
    return JSON.stringify(json);
  } catch {
    try {
      return await deadline.readText(response);
    } catch {
      return response.statusText || "Unknown error";
    }
  }
}

export type ChatCompletionUsage = {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
};

export function parseChatCompletionResponse(payload: unknown): {
  content: string;
  finishReason: string | null;
  usage: ChatCompletionUsage;
} {
  if (!payload || typeof payload !== "object") {
    throw new GenerationParseError("OpenAI chat response was not an object");
  }

  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) {
    throw new GenerationParseError("OpenAI chat response missing choices");
  }

  const first = choices[0] as {
    message?: { content?: unknown };
    finish_reason?: unknown;
  };
  const message = first?.message;
  const content =
    message && typeof message.content === "string" ? message.content : "";
  const finishReason =
    typeof first?.finish_reason === "string" ? first.finish_reason : null;

  const usageRaw = (payload as { usage?: Record<string, unknown> }).usage;
  const usage: ChatCompletionUsage = {
    prompt_tokens:
      typeof usageRaw?.prompt_tokens === "number"
        ? usageRaw.prompt_tokens
        : undefined,
    completion_tokens:
      typeof usageRaw?.completion_tokens === "number"
        ? usageRaw.completion_tokens
        : undefined,
    total_tokens:
      typeof usageRaw?.total_tokens === "number"
        ? usageRaw.total_tokens
        : undefined,
  };

  return { content, finishReason, usage };
}

export type RequestChatCompletionJsonOptions = {
  system: string;
  user: string;
  model?: string;
  maxOutputTokens?: number;
  requestTimeoutMs?: number;
  maxModelResponseJsonChars?: number;
  apiKey?: string;
  fetch?: FetchFn;
  url?: string;
  maxRetries?: number;
  baseRetryDelayMs?: number;
  deadline?: ChatRequestDeadline;
};

export async function requestChatCompletionJson(
  options: RequestChatCompletionJsonOptions,
): Promise<{
  content: string;
  usage: ChatCompletionUsage;
  finishReason: string | null;
  model: string;
}> {
  const resolved = resolveGenerationConfig();
  const apiKey = options.apiKey ?? requireOpenAIApiKey();
  const model = options.model ?? resolved.model;
  const maxOutputTokens = options.maxOutputTokens ?? resolved.maxOutputTokens;
  const requestTimeoutMs =
    options.requestTimeoutMs ?? resolved.requestTimeoutMs;
  const maxModelResponseJsonChars =
    options.maxModelResponseJsonChars ?? resolved.maxModelResponseJsonChars;
  const fetchFn = options.fetch ?? globalThis.fetch;

  if (typeof fetchFn !== "function") {
    throw new Error("fetch is not available; pass options.fetch");
  }

  const body = JSON.stringify({
    model,
    messages: [
      { role: "system", content: options.system },
      { role: "user", content: options.user },
    ],
    response_format: { type: "json_object" },
    reasoning_effort: "none",
    max_completion_tokens: maxOutputTokens,
  });

  const url = options.url ?? OPENAI_CHAT_COMPLETIONS_URL;
  const maxRetries = options.maxRetries ?? 3;
  const baseRetryDelayMs = options.baseRetryDelayMs ?? 200;

  const deadline =
    options.deadline ?? createChatRequestDeadline(requestTimeoutMs);

  let attempt = 0;
  while (true) {
    const response = await deadline.fetch(fetchFn, url, {
      method: "POST",
      headers: buildOpenAIRequestHeaders(apiKey),
      body,
    });

    if (response.ok) {
      const payload = await deadline.readJson(response);
      const parsed = parseChatCompletionResponse(payload);

      if (parsed.finishReason === "length") {
        throw new GenerationParseError(
          "Model output exceeded max_output_tokens (finish_reason=length)",
          {
            failure_category: "output_truncated",
            finish_reason: parsed.finishReason,
            max_output_tokens: maxOutputTokens,
            completion_tokens: parsed.usage.completion_tokens,
          },
        );
      }

      if (parsed.content.length > maxModelResponseJsonChars) {
        throw new GenerationParseError(
          `Model JSON response exceeds max size (${parsed.content.length} > ${maxModelResponseJsonChars} chars)`,
          {
            failure_category: "output_too_large",
            length: parsed.content.length,
            max: maxModelResponseJsonChars,
            max_output_tokens: maxOutputTokens,
          },
        );
      }

      return {
        content: parsed.content,
        usage: parsed.usage,
        finishReason: parsed.finishReason,
        model,
      };
    }

    const detail = await readErrorBody(response, deadline);
    const retryable = RETRYABLE_STATUS.has(response.status);
    if (!retryable || attempt >= maxRetries) {
      throw new Error(
        `OpenAI chat request failed (${response.status}): ${detail}`,
      );
    }

    const delayMs = baseRetryDelayMs * 2 ** attempt;
    await deadline.sleep(delayMs);
    attempt += 1;
  }
}
