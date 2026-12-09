/**
 * Retrieval unit shape derived from OKF concepts (in-memory / pre-persist).
 * Structure-aware 1:N mapping per OKF concept when body structure warrants it.
 */

export type SourceClass =
  "portfolio" | "repo" | "writing" | "about" | "career" | "tooling";

export type RetrievalSource = {
  id: string;
  title: string;
  resource: string;
};

export type RetrievalUnit = {
  /** Stable deterministic id (`unit/{okf_concept_id}` or `unit/{okf_concept_id}#{partKey}`) */
  unit_id: string;
  /** OKF concept path without `.md` */
  okf_concept_id: string;
  /** OKF bundle version (e.g. `0.2`) */
  okf_version: string;
  /** Namespace prefix of the concept id */
  source_class: SourceClass;
  /** OKF frontmatter `type` */
  type: string;
  /** Human-readable title */
  title: string;
  /** Canonical URL for the concept */
  resource: string;
  /** OKF provenance chain */
  sources: RetrievalSource[];
  /** OKF tags for filtering */
  tags: string[];
  /** Embedding input (`{title}\n\n{body}`) */
  text: string;
  /** SHA-256 hex digest of `text` */
  content_hash: string;
  /** Heading for this chunk when split by structure */
  section_heading?: string;
  /** Zero-based index when split (omitted for single-chunk concepts) */
  chunk_index?: number;
  /** Total chunks for parent concept when split */
  chunk_count?: number;
  /** Filterable facets (generated, chunk provenance) */
  metadata: Record<string, unknown>;
};
