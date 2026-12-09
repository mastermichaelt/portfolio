import type { EvidencePacket } from "./evidence-packet";

type RetrievalSourceLike = {
  resource?: string;
};

export function normalizeEvidenceUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    parsed.hash = "";
    return parsed.href.replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function extractHttpUrlsFromText(text: string): string[] {
  if (typeof text !== "string" || text === "") {
    return [];
  }

  const pattern = /https?:\/\/[^\s<>"')\]]+/gi;
  const found: string[] = [];
  const seen = new Set<string>();
  for (const match of text.matchAll(pattern)) {
    const raw = match[0].replace(/[.,;:!?)]+$/, "");
    const normalized = normalizeEvidenceUrl(raw);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      found.push(normalized);
    }
  }
  return found;
}

function urlsFromSourcesJson(sources: unknown): string[] {
  if (!Array.isArray(sources)) {
    return [];
  }

  const urls: string[] = [];
  for (const item of sources) {
    if (!item || typeof item !== "object") {
      continue;
    }
    const resource = (item as RetrievalSourceLike).resource;
    if (typeof resource === "string") {
      const normalized = normalizeEvidenceUrl(resource);
      if (normalized) {
        urls.push(normalized);
      }
    }
  }
  return urls;
}

export function collectApprovedEvidenceUrls(
  packet: EvidencePacket,
): Set<string> {
  const approved = new Set<string>();

  for (const entry of packet.entries) {
    if (typeof entry.resource === "string") {
      const normalized = normalizeEvidenceUrl(entry.resource);
      if (normalized) {
        approved.add(normalized);
      }
    }

    for (const url of urlsFromSourcesJson(entry.sources)) {
      approved.add(url);
    }

    for (const url of extractHttpUrlsFromText(entry.retrieval_text)) {
      approved.add(url);
    }
  }

  return approved;
}

export function findUnapprovedUrlsInAnswer(
  answerText: string,
  approvedUrls: Set<string>,
): string[] {
  const cited = extractHttpUrlsFromText(answerText);
  const unapproved: string[] = [];

  for (const url of cited) {
    if (!approvedUrls.has(url)) {
      unapproved.push(url);
    }
  }

  return unapproved;
}
