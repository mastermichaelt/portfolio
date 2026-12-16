---
title: Portfolio assistant — RAG generation direction
subtitle: Design considerations for grounded answers after retrieval (shipped on main; roadmap follow-ons)
status: draft
version: 0.2.6
updated: 2026-10-30
related:
  - docs/assistant/architecture-direction.md
  - docs/assistant/assistant-database.md
  - docs/assistant/okf-normalization-experiment.md
  - docs/assistant/vector-retrieval-experiment.md
  - .cursor/plans/2026-10-30-assistant-roadmap.plan.md
  - .cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md
  - .cursor/plans/archive/2026-10-07-assistant-vector-retrieval-experiment.plan.md
---

# RAG generation direction

This note captures answer-generation architecture for the portfolio assistant. **Active orchestration:** [2026-10-30-assistant-roadmap.plan.md](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md). **Historical execution plan (archived, implementation shipped):** [2026-10-08-assistant-grounded-rag-generation.plan.md](../../.cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md). Operational acceptance before public reopen: [Phase 4 production reopening](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md). This direction doc remains design background.

**Locked for the current milestone (see plan):** `gpt-4o-mini` (superseded by `gpt-5.6-terra` (`reasoning_effort: none`), Nov 2026); default evidence assembly **`full_parent`** (OKF concept boundary, Postgres-backed units); eval baselines **`top_k_only`** and **`no_retrieval`** (model-only, eval-only); generation default top-K **10**; budget fail-closed **`EvidenceBudgetExceeded`** (no silent drop of matched retrieval units); **evidence-aware generation** (general knowledge allowed with honest attribution); **citation integrity** + structural claim rules (contract/runtime) vs **citation support** and **attribution accuracy** (generation-eval).

Sections use the same labels as [architecture-direction.md](./architecture-direction.md): **current implementation**, **proposed design option**, **open decision**, **architectural direction**.

**Explicit non-goals for this document:** opening new `.cursor/plans/` scope or changing shipped generation behaviour (model, retrieval policy, evidence-integrity rules). **Deferred capabilities** (not commitments): streaming answers, persistent conversational memory across sessions, agentic tool execution, live web search in the answer path — see [architecture-direction.md](./architecture-direction.md). **Shipped** generation code, `POST /api/assistant/generate`, and `/assistant` conversational UI are documented under **current implementation** below.

**Prerequisite corpus work (satisfied for the shipped milestone).** Grounded answers about career history should not rely on `content/about.ts` alone. Curated career inventory from `mastermichaelt/resumes` (`facts/`, `roles/`, allowlisted `meta/`) with an explicit **publication boundary** (no `applications/**`, `out/`, `stories/`, or per-variant résumé prose) **shipped in OKF before** grounded RAG generation landed on `main` (cross-repository corpus work, 2026-10-08) — see [career-inventory-corpus-direction.md](./career-inventory-corpus-direction.md). This is **historical gating** for the shipped milestone, not a blocker for current work.

---

## Implemented retrieval boundary (today)

**Current implementation.** Grounded generation ships via **`POST /api/assistant/generate`** and operator tooling; visitor UI at **`/assistant`** (conversational transcript). Milestone implementation slices from the [archived grounded RAG plan](../../.cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md) are on `main`. **Production retrieval index updates** remain operator-controlled `assistant:ingest` — automated corpus synchronization is a **deferred** direction in [architecture-direction.md](./architecture-direction.md#future-direction--corpus-synchronization).

**Current implementation (assistant dev tooling).** The bounded-corpus retrieval pipeline is shipped as CLIs outside the app bundle:

```text
canonical sources (content/, fixtures, selected repo/writing producers)
        ↓
npm run okf:build          → generated/okf/ (transient OKF concepts)
        ↓
npm run assistant:derive   → retrieval units (in-memory / JSON inspect)
        ↓
npm run assistant:ingest   → OpenAI embeddings + Postgres pgvector (derived index)
        ↓
npm run assistant:retrieve → top-K vector hits + provenance metadata (CLI)
        ↓
POST /api/assistant/generate → grounded answers (/assistant UI)
```

**Current implementation.** Retrieval-unit derivation is **structure-aware 1:N** from OKF concept bodies: deterministic `unit_id`, `content_hash`, parent `okf_concept_id`, optional `section_heading`, `chunk_index` / `chunk_count`, and OKF `sources` / `resource` on every unit. Chunking lives in `scripts/assistant/retrieval/` only — not in OKF producers. Ingest is granularity-agnostic (upsert/skip/delete by derived `unit_id` set).

**Current implementation.** Vector search uses `text-embedding-3-small` @ 1536 dimensions, pgvector cosine distance (`<=>`), exact search (no ANN index in the first experiment). Operator workflow: [assistant-database.md](./assistant-database.md).

**Current implementation.** Active experiment work includes **retrieval evaluation** (question fixtures against the ingested index) — measuring retrieval quality, not grounded answers.

### Boundary with answer generation (shipped)

**Current implementation.** **Retrieval** and **generation** are separate subsystems with a narrow, typed handoff on `main`:

| Stage                 | Owns                                                                                   | Does not own                                 |
| --------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------- |
| **Retrieval**         | Query embedding, similarity search, filters, hit ranking                               | Natural-language answers, citations in prose |
| **Evidence assembly** | Selecting, expanding, grouping, budgeting context for the LLM                          | Rewriting canonical sources as truth         |
| **Generation**        | Evidence-aware answer text, claim-level attribution, citation surfacing, abstention UX | OKF normalization, embedding index schema    |

**Current implementation.** `PortfolioRepository` and page routes do not depend on retrieval or generation. `POST /api/assistant/generate` calls the shared generation service; the browsable site remains valid with the assistant removed.

**Open decision (future).** Whether evidence assembly should move to a dedicated module or durable workflow — defer to Phase 2 consolidation planning; today it lives in the generation service path on `main`.

---

## Evidence assembly (retrieval → LLM context)

**Architectural direction.** Raw top-K vector hits are an **input** to evidence assembly, not the final prompt context. Assembly turns hits into a **bounded evidence packet**: ordered passages, stable citation keys, deduplicated parent coverage, and metadata the model can attribute.

**Proposed design option — minimal packet (baseline).** Concatenate top-K `retrieval_text` (or title + body slice) with fixed separators; attach parallel citation registry (`unit_id`, `okf_concept_id`, `resource`, `sources`, section/chunk fields). No expansion beyond retrieved rows.

**Proposed design option — parent-context expansion (“small-to-big”).** Retrieve at **chunk granularity** (precise vector match), then **expand** selected hits with additional text from the same parent OKF concept before generation. Motivation for this corpus:

- Bounded size (~tens of concepts, ~order 10² retrieval units after structure-aware chunking).
- Strong parent key: every unit carries `okf_concept_id` and shared `resource` / `sources`.
- Chunk hits may be locally relevant but omit neighbouring section context the model needs for coherent answers.

**This is a proposed design option, not an approved implementation requirement.** Evaluation (retrieval-eval and later answer-eval) should justify whether expansion helps more than it adds noise or token cost.

### Parent-context expansion patterns (options, not commitments)

| Pattern                          | Idea                                                                                                          | When it might help                                                             | Risk                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| **Neighbouring-chunk expansion** | After a hit on `unit/{concept}#{part}`, also include adjacent `chunk_index` ± N for the same `okf_concept_id` | Section-specific questions where the answer spans chunk boundaries             | Redundant or off-topic neighbouring text                                 |
| **Full-parent expansion**        | Replace or supplement the hit with all units sharing `okf_concept_id`                                         | Small concepts where the full OKF body fits comfortably in the evidence budget | Defeats purpose of chunking for long concepts; token blowups             |
| **Grouped deduplication**        | Multiple top-K hits on the same `okf_concept_id` merge into one parent group with ordered chunks              | Avoid repeating title/sources; present one citation per parent                 | Must preserve which chunk was the primary retrieval signal for debugging |
| **Selective parent fetch**       | Expand only parents of hits above a similarity threshold (or top rank per parent)                             | Balance sufficiency vs budget                                                  | Threshold tuning; open decision                                          |

**Open decision.** Expansion policy per question type (career fact vs runbook procedure vs article narrative) vs one global policy.

**Open decision.** Whether expansion reads from **re-derived units** (`assistant:derive`), **stored rows** in Postgres, or **OKF concept bodies** at answer time. Tradeoffs: consistency with embedded text vs freshness vs avoiding a second normalization path.

---

## Evidence token budgets and context quality

**Architectural direction.** Generation needs an explicit **evidence token budget** (and optionally a separate **generation budget**). Assembly must stop before unbounded parent expansion fills the context window.

**Architectural direction.** Optimize for two criteria that can conflict:

1. **Relevance** — passages most related to the query (vector rank, optional rerank later).
2. **Context sufficiency** — enough surrounding material to answer without inventing bridges between chunks.

**Proposed design option.** Allocate budget in layers: reserve slots for top hits first; spend remaining budget on parent expansion; drop lowest-similarity expanded chunks first when over budget.

**Proposed design option.** Deduplicate at text and citation level: identical `content_hash`, highly overlapping chunk bodies, or repeated canonical `resource` lines should not appear multiple times in the packet unless needed for disambiguation.

**Open decision.** Token counting strategy (model tokenizer vs heuristic) for budget enforcement pre-call.

**Open decision.** Whether to include OKF frontmatter fields in the model context or only `retrieval_text` + citation registry.

**Open decision (after generation ships).** Whether assembly should drop weak hits or require sufficiency checks before calling the model — the shipped milestone still uses `full_parent` / budget rules without post-retrieval filtering ([archived grounded RAG plan](../../.cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md)).

---

## Provenance and citations through to answers

**Current implementation.** Each retrieved row exposes `unit_id`, `okf_concept_id`, `source_class`, `title`, `resource`, `sources` (JSON), `retrieval_text`, and `metadata` (tags, chunk provenance, `generated.by`).

**Architectural direction (decision).** Visitor-visible citations must trace to **retrieval provenance**, not URLs invented by the model. Citation granularity may be:

- **Unit-level** — `unit_id` (including chunked `unit/{concept}#{partKey}`),
- **Parent-level** — canonical `resource` for the OKF concept,
- **Source-chain** — entries from OKF `sources[]` when the answer spans multiple originating sources.

**Architectural direction (milestone).** The model emits an ordered nonempty **`claims[]`** as the canonical answer; the service derives flat `answer_text` and a deduplicated top-level `citations[]` union. Each claim carries `attribution` (`evidence_supported`, `evidence_inferred`, `general_knowledge`, `uncertain`) and optional per-claim citations — evaluators and UI use the same representation.

**Proposed design option.** Map citation ids → portfolio routes and external URLs in the renderer.

**Open decision.** Whether answers cite the **chunk** that retrieved best, the **parent concept**, or both (chunk for precision, parent for stable human link).

**Open decision.** How to cite multi-chunk evidence from one parent without cluttering the UI (footnote list vs inline pills).

---

## Retrieval confidence, abstention, and out-of-corpus questions

**Architectural direction.** Published corpus knowledge is **bounded** for claims about Michael’s career and work. The assistant may answer **general technical questions** without retrieval when appropriate, but must not invent personal/professional facts. Questions outside indexed material (private life, employers’ internal data, unpublished plans) warrant **abstention** or explicit **`uncertain`** qualification — not confident invention.

**Current implementation.** No confidence scoring, refusal gates, or abstention UX — by design for early learning ([architecture-direction.md](./architecture-direction.md) grounding posture).

**Proposed design option — retrieval signals for gating (generation-time).** Use inspectable signals before calling the LLM:

- Top hit similarity / distance gap (best vs second-best),
- Whether any hit exceeds a minimum similarity floor,
- Whether top hits agree on `okf_concept_id` or `source_class`,
- Retrieval-eval fixtures documenting expected parents/units.

**Proposed design option — abstention responses.** When signals fail thresholds: short message that the corpus does not contain enough evidence; optional suggested portfolio links from coarse retrieval or static IA — **not** a fabricated answer.

**Architectural direction (milestone).** Distinguish abstention triggers: no hits; irrelevant evidence; partial evidence; general technical (may answer without abstaining); unsupported personal; conflicting evidence. Abstention is **not** required solely because retrieval is thin for a general engineering explanation.

**Architectural direction (milestone).** **`support_level`** measures **evidence coverage** only (a general-knowledge answer may be `none`). **`abstained`** + **`abstention_reason`** are separate — set only when the assistant actually refuses or explains a gap, not when the answer simply does not cite retrieval.

**Open decision.** Threshold values and whether some abstention paths are **fail-closed** (no LLM call) vs **qualified answer** (LLM with `uncertain` claims and `abstained: false`).

**Open decision.** Relationship between retrieval-eval pass/fail and production abstention (evaluation metric vs runtime policy).

**Architectural direction.** Distinguish **“no hits”** from **“weak hits”** from **“hits that do not answer the question”** — the last case may require answer-level evaluation, not retrieval alone.

---

## Evaluation: retrieval quality vs grounded answer quality

**Current implementation (shipped).** Retrieval-eval fixtures and harness exercise structure-aware retrieval on the ingested index when `DATABASE_URL` and `OPENAI_API_KEY` are set. See [vector-retrieval-experiment.md](./vector-retrieval-experiment.md).

**Architectural direction (decision).** **Evaluate retrieval separately from grounded generation** until both subsystems exist. Mixing them early obscures whether failures are chunking, embedding, ranking, assembly, or hallucination.

| Layer                 | What to measure (examples)                                                                                                                                                       | Typical artifacts                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Retrieval**         | Parent concept recall, chunk specificity, rank of expected unit, distance diagnostics, filter behaviour                                                                          | retrieval-eval fixtures, `assistant:retrieve --json` transcripts                                                     |
| **Evidence assembly** | Budget compliance, deduplication, expansion policy regressions                                                                                                                   | Unit tests + fixture packets (future)                                                                                |
| **Grounded answer**   | Answer correctness, claim-level attribution, citation integrity vs support, abstention appropriateness, retrieval contribution (`no_retrieval` vs `top_k_only` vs `full_parent`) | Frozen evidence-packet fixtures, deterministic scorers, operator-run live comparisons (LLM-as-judge not required CI) |

**Open decision.** When to introduce **answer-eval** fixtures (after minimal generation path exists).

**Open decision.** Whether to maintain a **negative question set** (e.g. unrelated topics) for abstention and distance inspection without `must_not_include` claim tests in retrieval-eval.

**Proposed design option.** Keep retrieval-eval as the regression gate for derivation/chunking changes; add answer-eval later that **consumes** frozen evidence packets where possible so assembly + generation can be tested without re-embedding.

### Field report follow-ons (2026-10)

Observed behaviour is recorded in [cross-repository-corpus-eval-findings.md](./cross-repository-corpus-eval-findings.md) and [vector-retrieval-experiment.md](./vector-retrieval-experiment.md). **Not active plan scope** — three compact follow-ons when justified by the next milestone:

1. **Retrieval diagnostics** — Keep expected-parent **rank** and **cosine distance** per fixture as the corpus/index evolves; treat rank movement after corpus growth as diagnostic, not automatic regression. If correct parents routinely fall **outside generation top-K** (e.g. Savepoints at parent rank 10 while retrieve CLI default is 5), investigate **wider candidate retrieval** and **reranking** into the evidence budget before adopting new retrieval stacks.
2. **Evidence sufficiency** — Similarity can return related passages without answerability (`nuclear-reactor-negative-inspection`). Compare positive vs negative_inspection distances as exploration only; **do not** assume a fixed distance threshold. Validate **insufficient-evidence** handling and **citation support** in generation-eval ([archived grounded RAG plan](../../.cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md)); retrieval-eval baseline stays unchanged.
3. **End-to-end evaluation** — Reuse representative questions across layers with different assertions. Exercise the **RAG service top-K (10)** and default **assembly**, not retrieve CLI default K=5 alone, alongside answer correctness and citation support.

---

## Relationship to the active vector retrieval experiment

**Current implementation.** The experiment plan stops at retrieval CLI + retrieval-eval + docs closure — **no answer generation slice**.

**Architectural direction.** Findings from structure-aware chunking and retrieval-eval should **inform** parent-context expansion and citation design, not automatically add generation scope to the same plan.

**Resolved.** The first generation experiment shipped as `POST /api/assistant/generate` and `/assistant`; the superseded `assistant:answer` CLI was retired in Phase 2 `cli-retirement`.

---

## Deferred future direction — AI-first conversational portfolio

> **Status: deferred product and UX milestone — not part of the current RAG implementation plan.** No prescribed visual layout, animation system, interaction framework, or homepage composition at this stage. Do not conflate with `generation-ui` (`/assistant` first ship).

**Architectural direction (long-term vision).** Evolve [michaeltruong.ai](https://michaeltruong.ai) from a primarily static, navigation-driven portfolio into an **AI-first, conversational portfolio** where the assistant becomes the **primary interface** for discovering and exploring Michael’s professional identity, engineering experience, projects, writing, technical decisions, and approach to software development.

Visitors should be able to **begin with natural-language questions** rather than needing to internalize the site’s information architecture first.

**Intended experience qualities (direction only):**

- **Conversational discovery on the homepage** — make assistant-driven exploration a first-class interaction, not a peripheral support channel.
- **Integral portfolio surface** — present the assistant as part of the portfolio product, not an embedded generic chatbot widget.
- **Answers plus navigation** — combine conversational responses with contextual links to relevant projects, articles, and experience content.
- **Guided exploration** — suggested questions and natural follow-up paths complement free-form queries.
- **Coexistence with classic IA** — preserve conventional navigation and direct URLs to existing portfolio pages and content modules.
- **Brand and craft** — maintain a distinctive visual identity consistent with the rest of the portfolio.
- **Resilience** — remain accessible, performant, SEO-friendly, and useful when the assistant is unavailable or abstains.

**Architectural direction (content, not replacement).** The goal is **not** to replace portfolio content with generated prose. Existing static content remains canonical; the assistant makes that content **more discoverable** through an intelligent, conversational layer.

**Relationship to the shipped milestone.** The [archived grounded RAG plan](../../.cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md) delivered a **reliable, evidence-aware assistant** with a **minimal usable interface** at **`/assistant`**. Reusable interaction components from that slice are an intentional stepping stone toward this direction; **homepage integration and AI-first composition are explicitly deferred** to a future product milestone (see [archived Phase 3 conversational UI](../../.cursor/plans/archive/2026-10-29-assistant-03-conversational-ui.plan.md)). **Non-goals for the shipped milestone** include homepage replacement, cinematic homepage redesign, floating site-wide chat widgets, streaming, conversational memory, and agentic tool execution.

---

## Visitor-visible model usage (`/assistant`)

**Architectural direction (decision).** The portfolio targets a **technical audience**. Visitors should see **actual OpenAI-reported** model and token usage for each **successful** assistant answer — a deliberate transparency choice that demonstrates the underlying AI implementation, aligned in spirit with [Codenames AI](https://codenames-ai.com) token display (not a shared component dependency).

### Reference behaviour — Codenames AI (read-only)

| Aspect           | Codenames AI convention                                                                      | Portfolio assistant adaptation                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Placement        | Per-turn inline suffix on clue history rows; optional cumulative pill in panel summary       | Single compact **footer** under each successful answer on `/assistant`                                  |
| Metrics shown    | `totalTokens` inline; `title` / `sr-only` expand **prompt** vs **completion** counts         | **Model display name** + **input** (`prompt_tokens`) + **output** (`completion_tokens`)                 |
| Formatting       | `toLocaleString()`; muted smaller type (`clue-history__tokens`, ~0.78em; badge ~0.72rem)     | Portfolio [design-system.md](../design-system.md) secondary/muted typography; locale-formatted integers |
| Unavailable data | Renders nothing when `usage` is absent on an entry                                           | Omit footer or partial fields — **never** show `0` for missing counts                                   |
| Accessibility    | `title` tooltips + `sr-only` detail strings                                                  | Sensible `title` optional; footer text readable at mobile sizes; no information conveyed by color alone |
| Responsive       | Grid stacks on narrow viewports; token suffix `white-space: nowrap` with wrap at panel level | Allow footer to wrap on small screens; keep answer/citations primary                                    |

### API surface (`generation-api`)

**Architectural direction.** The public HTTP response separates **`answer`** (existing generation contract) from optional **`usage`**:

- **Allowlisted `usage` fields:** `model`, `prompt_tokens`, `completion_tokens`, `total_tokens` — each optional; sourced from OpenAI Chat Completions `usage` and the resolved model id returned by the shared service.
- **Not in the client payload:** evidence packets, prompts, retrieved passages, `diagnostics`, approximate prompt budgets, `max_output_tokens`, `output_token_utilization`, retry counts, secrets, or raw error traces.
- **Failures:** no `usage` object on error, timeout, truncation, or incomplete generation.

### UI surface (`generation-ui`)

**Architectural direction.** Render a compact usage line only after a **successful** client response, e.g. `GPT-5.6 Terra · 1,842 input tokens · 326 output tokens`. Do not show estimated token counts, utilization percentages, or operator diagnostics. Do not add **browser-side PostHog** (or other client analytics) events for token usage.

### Operator telemetry (PostHog) — independent

**Current implementation (generation-cli).** Server-side PostHog events (`assistant_generation_completed`, `assistant_generation_failed`, `assistant_generation_truncated`, `assistant_retrieval_completed`) capture tokens, latencies, truncation, and failure categories for operators — see [assistant-database.md](./assistant-database.md). That instrumentation **does not** replace or duplicate the visitor footer; conversely, the footer **does not** feed analytics.

### Compatibility with service `diagnostics`

**Architectural direction.** `runRagGeneration` continues to record token usage in **`diagnostics`** for CLI `--json`, eval, and telemetry. The API route **projects** an allowlisted subset into public **`usage`**; the UI reads **`usage` only**, not CLI diagnostics.

---

## Changelog

| Date       | Change                                                                                                                                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-10-30 | Align subtitle and non-goals with shipped generation API/UI on `main`; reframe career-inventory prerequisite as satisfied historical gate; active orchestration → roadmap                 |
| 2026-10-29 | Current implementation: record shipped `POST /api/assistant/generate`; visitor `/assistant` UI still outstanding; corpus sync cross-ref unchanged                                         |
| 2026-10-16 | Visitor-visible OpenAI token usage on `/assistant` (API `usage` object + UI footer); Codenames AI as behavioural reference; PostHog server telemetry remains operator-only                |
| 2026-10-16 | Deferred future direction: AI-first conversational portfolio (product/UX milestone); current RAG milestone ships `/assistant` first — homepage integration out of scope                   |
| 2026-10-16 | Canonical `claims[]` with service-derived `answer_text`/`citations[]`; abstention orthogonal to `support_level`; reject overlong structured JSON (plan contract tightening)               |
| 2026-10-16 | Evidence-aware generation, claim-level attribution, three-way generation eval (`no_retrieval` / `top_k_only` / `full_parent`); align abstention and evaluation with active plan amendment |
| 2026-10-12 | Field report follow-ons: retrieval diagnostics, evidence sufficiency, end-to-end eval (trimmed catalogue)                                                                                 |
| 2026-10-08 | Initial draft: retrieval/generation boundary, evidence assembly options, parent-context expansion as proposed (not mandated), budgets, citations, abstention, split evaluation            |
| 2026-10-08 | Link active grounded-RAG execution plan; record locked assembly/citation/budget decisions for milestone                                                                                   |
