import { loadEnvFiles } from "@/lib/assistant/env/load-env";
import {
  SUPPORTED_EMBEDDING_MODEL,
  validateEmbeddingModel,
} from "./index-config";

export type EmbeddingConfig = {
  apiKey: string | undefined;
  model: string;
};

/**
 * Load OpenAI embedding settings from the environment (after `.env.local` / `.env`).
 * Validates the model against the fixed index config; does not require an API key
 * until a caller invokes the embeddings API.
 */
export function resolveEmbeddingConfig(): EmbeddingConfig {
  loadEnvFiles();
  const apiKey = process.env.OPENAI_API_KEY?.trim() || undefined;
  const model =
    process.env.ASSISTANT_EMBEDDING_MODEL?.trim() || SUPPORTED_EMBEDDING_MODEL;
  validateEmbeddingModel(model);
  return { apiKey, model };
}

export function requireOpenAIApiKey(): string {
  const { apiKey } = resolveEmbeddingConfig();
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is required for assistant embedding tooling (see .env.example)",
    );
  }
  return apiKey;
}
