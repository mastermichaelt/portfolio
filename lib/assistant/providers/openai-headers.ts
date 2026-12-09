import { loadEnvFiles } from "@/lib/assistant/env/load-env";

/**
 * Optional OpenAI project scope for `sk-proj-*` keys (`OpenAI-Project` header).
 * When unset, requests use Authorization only (legacy behavior).
 */
export function resolveOpenAIProjectId(): string | undefined {
  loadEnvFiles();
  const projectId = process.env.OPENAI_PROJECT_ID?.trim();
  return projectId || undefined;
}

export function buildOpenAIRequestHeaders(
  apiKey: string,
  projectId: string | undefined = resolveOpenAIProjectId(),
): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  if (projectId) {
    headers["OpenAI-Project"] = projectId;
  }
  return headers;
}
