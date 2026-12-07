// @ts-nocheck — behavior port from scripts; structural typing lands in zod-structural.
import { loadEnvFiles } from "@/lib/assistant/env/load-env.ts";

export function resolveAssistantDatabaseUrl(): string | undefined {
  loadEnvFiles();
  const url = process.env.DATABASE_URL?.trim();
  return url || undefined;
}

export function getAssistantDatabaseUrl(): string {
  const url = resolveAssistantDatabaseUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL is required for assistant retrieval tooling (see .env.example and docs/assistant/assistant-database.md)",
    );
  }
  return url;
}
