import {
  DEFAULT_EMBEDDING_BATCH_SIZE,
  EXPECTED_EMBEDDING_DIMENSIONS,
  OPENAI_EMBEDDINGS_URL,
  parseEmbeddingVector,
  validateEmbeddingModel,
} from "./index-config";
import {
  requireOpenAIApiKey,
  resolveEmbeddingConfig,
} from "./embedding-config";
import { buildOpenAIRequestHeaders } from "./openai-headers";

type FetchFn = typeof fetch;

type SleepFn = (ms: number) => Promise<void>;

const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

export function chunkTexts(texts: string[], size: number): string[][] {
  if (size < 1) {
    throw new Error(`batch size must be at least 1, received ${size}`);
  }
  const batches: string[][] = [];
  for (let i = 0; i < texts.length; i += size) {
    batches.push(texts.slice(i, i + size));
  }
  return batches;
}

async function readErrorBody(response: Response): Promise<string> {
  try {
    const json: unknown = await response.json();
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
      return await response.text();
    } catch {
      return response.statusText || "Unknown error";
    }
  }
}

export function parseEmbeddingsResponse(
  payload: unknown,
  expectedCount: number,
): number[][] {
  if (!payload || typeof payload !== "object") {
    throw new Error("OpenAI embeddings response was not an object");
  }
  const data = (payload as { data?: unknown }).data;
  if (!Array.isArray(data)) {
    throw new Error("OpenAI embeddings response missing data array");
  }
  if (data.length !== expectedCount) {
    throw new Error(
      `OpenAI embeddings response returned ${data.length} vectors, expected ${expectedCount}`,
    );
  }

  const byIndex = new Map<number, number[]>();

  for (let i = 0; i < data.length; i++) {
    const item = data[i] as { index?: unknown; embedding?: unknown };
    const rawIndex = item?.index;
    if (typeof rawIndex !== "number" || !Number.isInteger(rawIndex)) {
      throw new Error(
        `OpenAI embeddings response item ${i} has invalid index (expected integer 0..${expectedCount - 1})`,
      );
    }
    if (rawIndex < 0 || rawIndex >= expectedCount) {
      throw new Error(
        `OpenAI embeddings response index ${rawIndex} is out of range (expected 0..${expectedCount - 1})`,
      );
    }
    if (byIndex.has(rawIndex)) {
      throw new Error(
        `OpenAI embeddings response has duplicate index ${rawIndex}`,
      );
    }

    const vector = parseEmbeddingVector(
      item?.embedding,
      `OpenAI embeddings response item index ${rawIndex}`,
    );
    byIndex.set(rawIndex, vector);
  }

  const vectors: number[][] = [];
  for (let index = 0; index < expectedCount; index++) {
    const vector = byIndex.get(index);
    if (!vector) {
      throw new Error(`OpenAI embeddings response missing index ${index}`);
    }
    vectors.push(vector);
  }

  return vectors;
}

export type RequestEmbeddingsBatchOptions = {
  input: string[];
  model: string;
  apiKey: string;
  fetch: FetchFn;
  url?: string;
  maxRetries?: number;
  baseRetryDelayMs?: number;
  sleep?: SleepFn;
};

export async function requestEmbeddingsBatch(
  options: RequestEmbeddingsBatchOptions,
): Promise<number[][]> {
  const {
    input,
    model,
    apiKey,
    fetch: fetchFn,
    url = OPENAI_EMBEDDINGS_URL,
    maxRetries = 3,
    baseRetryDelayMs = 200,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  } = options;

  validateEmbeddingModel(model);

  const body = JSON.stringify({
    input,
    model,
    dimensions: EXPECTED_EMBEDDING_DIMENSIONS,
  });

  let attempt = 0;
  while (true) {
    const response = await fetchFn(url, {
      method: "POST",
      headers: buildOpenAIRequestHeaders(apiKey),
      body,
    });

    if (response.ok) {
      const payload: unknown = await response.json();
      return parseEmbeddingsResponse(payload, input.length);
    }

    const detail = await readErrorBody(response);
    const retryable = RETRYABLE_STATUS.has(response.status);
    if (!retryable || attempt >= maxRetries) {
      throw new Error(
        `OpenAI embeddings request failed (${response.status}): ${detail}`,
      );
    }

    const delayMs = baseRetryDelayMs * 2 ** attempt;
    await sleep(delayMs);
    attempt += 1;
  }
}

export type EmbedTextsOptions = {
  apiKey?: string;
  model?: string;
  batchSize?: number;
  fetch?: FetchFn;
  url?: string;
  maxRetries?: number;
  baseRetryDelayMs?: number;
  sleep?: SleepFn;
};

/**
 * Embed texts via the OpenAI API with batching and transient retries.
 */
export async function embedTexts(
  texts: string[],
  options: EmbedTextsOptions = {},
): Promise<number[][]> {
  if (!Array.isArray(texts)) {
    throw new Error("embedTexts expects an array of strings");
  }
  if (texts.length === 0) {
    return [];
  }

  const resolved = resolveEmbeddingConfig();
  const apiKey = options.apiKey ?? requireOpenAIApiKey();
  const model = options.model ?? resolved.model;
  const batchSize = options.batchSize ?? DEFAULT_EMBEDDING_BATCH_SIZE;
  const fetchFn = options.fetch ?? globalThis.fetch;

  if (typeof fetchFn !== "function") {
    throw new Error("fetch is not available; pass options.fetch");
  }

  validateEmbeddingModel(model);

  const batches = chunkTexts(texts, batchSize);
  const vectors: number[][] = [];

  for (const batch of batches) {
    const batchVectors = await requestEmbeddingsBatch({
      input: batch,
      model,
      apiKey,
      fetch: fetchFn,
      url: options.url,
      maxRetries: options.maxRetries,
      baseRetryDelayMs: options.baseRetryDelayMs,
      sleep: options.sleep,
    });
    vectors.push(...batchVectors);
  }

  return vectors;
}

export {
  DEFAULT_EMBEDDING_BATCH_SIZE,
  EXPECTED_EMBEDDING_DIMENSIONS,
  SUPPORTED_EMBEDDING_MODEL,
} from "./index-config";
