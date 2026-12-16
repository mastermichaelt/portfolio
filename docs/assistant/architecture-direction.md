---
title: Portfolio assistant architecture direction
subtitle: Another view over published knowledge — not a site redesign
status: draft
version: 0.4.6
updated: 2026-12-16
related:
  - docs/assistant/prior-art.md
  - docs/assistant/rag-generation-direction.md
  - docs/architecture/overview.md
  - PRODUCT.md
---

# Portfolio assistant architecture direction

Architectural intent for the portfolio assistant on [michaeltruong.ai](https://michaeltruong.ai). Grounded RAG generation, the generate API, and `/assistant` are **shipped on `main`**; active work is orchestrated by [2026-10-30-assistant-roadmap.plan.md](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md). This note does **not** prescribe implementation file layout, TypeScript interfaces, or per-slice execution detail — those live in child `.cursor/plans/` artifacts.

**Prior art:** [nyaomaru-portfolio](./prior-art.md) — studied, not normative.

Sections are labeled **current implementation**, **architectural direction**, **future acceptance milestone**, or **experimental hypothesis** where useful.

## Planning process

```text
architecture direction (this note)
      ↓
choose next smallest useful experiment
      ↓
write a fresh Cursor plan for that experiment only
      ↓
ship it
      ↓
observe what happened
      ↓
update this note if needed
      ↓
decide what to plan next
```

Individual `.cursor/plans/*.plan.md` files are temporary execution handoffs. They are archived after shipping and do not govern future work.

**Superseded master-planning pass.** A staged implementation plan covering corpus → RAG core → API → landing UI was opened in [PR #14](https://github.com/mastermichaelt/portfolio/pull/14) and **abandoned before implementation**. It prematurely prescribed later milestones. Do **not** merge that plan or revive it as governing structure. Future implementation plans should be authored from this architecture direction and shipped evidence available at that time.

## What we are trying to build

**Architectural direction.** A landing-page assistant that lets visitors ask questions about Michael Truong's published work, experience, projects, and writing — using deliberately selected, attributable published knowledge, while the browsable portfolio remains independently useful without the assistant.

**Architectural direction.** The assistant is **another view** over the portfolio knowledge system. The browsable site remains primary:

- Routes (`/`, `/about`, `/projects`, `/articles`, `/ecosystem`) stay independently useful.
- Navigation, case studies, articles, and the ecosystem map are not subordinated to chat.
- The assistant UX (when built) is **additive** — prominent on the landing page, not a replacement for structured browsing.

**Architectural direction.** Evidence for retrieval comes from deliberately selected, attributable published material — consistent with [PRODUCT.md](../../PRODUCT.md). Portfolio `content/` is one high-quality curated source, not the entire knowledge corpus. The initial assistant should use retrieved material as its context; stricter unsupported-claim or refusal behaviour remains an empirical follow-up rather than an architectural gate.

**Architectural direction.** This is partly a **learning project**. We want to observe real retrieval and generation behaviour before committing to refusal machinery, hybrid retrieval, or persistent vector infrastructure.

## Why it belongs in the portfolio

The portfolio already presents evidence-backed narrative across case studies, articles, about, and an ecosystem map. Visitors evaluating senior engineering work often want a fast path from question to proof. A grounded assistant compresses that path without replacing the structured site — similar to how Savepoints separates durable learning from raw retrieval, but here the “learning” is the published portfolio itself.

The feature also exercises RAG mechanics in the same Next.js codebase that hosts the content, which keeps experiments honest about corpus quality and citation fidelity.

## Current implementation

**Current implementation (browsable site).** Static-first Next.js portfolio:

- Pages read through `PortfolioRepository` → typed modules under `content/`.
- Routes (`/`, `/about`, `/projects`, `/articles`, `/ecosystem`) remain independently useful without the assistant.
- Optional client-side PostHog only; orthogonal to content.

```text
app/ pages → PortfolioRepository → content/ modules
```

**Current implementation (assistant — shipped on `main`).**

| Capability                         | Evidence                                                                                                                                                                                                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Grounded RAG generation**        | TypeScript service under `lib/assistant/generation/**` (orchestration, evidence packet, Zod structural + evidence validation, Phase 1 recovery); thin `scripts/assistant/generation/{eval,run-generation,openai-chat}.mjs` re-exports for plain-Node operator tooling |
| **`POST /api/assistant/generate`** | `app/api/assistant/generate/route.ts`, `lib/assistant/api/handle-generate-post.ts`                                                                                                                                                                                    |
| **Visitor `/assistant` UI**        | Conversational transcript + composer (`AssistantExperience` and related components)                                                                                                                                                                                   |
| **Evaluation observability**       | `assistant_generation_evaluations`, fail-open API persist, review/cleanup CLIs — [evaluation-observability.md](./evaluation-observability.md)                                                                                                                         |
| **Retrieval index**                | Drizzle + pgvector (`lib/assistant/db/*`, `db/schema.ts`); operator `okf:build`, `assistant:derive`, `assistant:ingest`, `assistant:retrieve`                                                                                                                         |

Design background for the generation contract: [rag-generation-direction.md](./rag-generation-direction.md). Historical milestone: [archived grounded RAG plan](../../.cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md).

**Planned work (roadmap — not implied shipped).** Orchestration: [2026-10-30-assistant-roadmap.plan.md](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md).

| Phase   | Intent                                                                                                                                               | Status on `main`                                                                                                                                                                                                                                                                                                                                                                                    |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0**   | Reversible **maintenance mode** (public generation off)                                                                                              | **Shipped** — `ASSISTANT_PUBLIC_ENABLED` ([maintenance-mode.md](./maintenance-mode.md))                                                                                                                                                                                                                                                                                                             |
| **1**   | Generation **validation recovery** ([PR #107](https://github.com/mastermichaelt/portfolio/pull/107)) + observability                                 | **Shipped** (2026-10-30)                                                                                                                                                                                                                                                                                                                                                                            |
| **2**   | TypeScript **service consolidation**, **layering enforcement** ([application-layering.md](../../.cursor/standards/application-layering.md)), **Zod** | **Shipped** (2026-12-09) — [archive/02-typescript-consolidation](../../.cursor/plans/archive/2026-10-30-assistant-02-typescript-consolidation.plan.md); tier-1 deny permanent (empty baseline)                                                                                                                                                                                                      |
| **3**   | Conversational UI verification (functional contract + live generate)                                                                                 | **Complete** (2026-12-16) — UI [PR #104](https://github.com/mastermichaelt/portfolio/pull/104); fail-closed nav [PR #182](https://github.com/mastermichaelt/portfolio/pull/182); verification [PR #184](https://github.com/mastermichaelt/portfolio/pull/184); [03 Verification record](../../.cursor/plans/archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) archived |
| **3.1** | Conversational UX refinement (runtime adoption, conversational layout, Playwright O3, Preview acceptance)                                            | **Active** — [03-1 plan](../../.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md); runtime adoption [PR #188](https://github.com/mastermichaelt/portfolio/pull/188); `conversational-layout` queued                                                                                                                                                                      |
| **4**   | Production **operational acceptance** and public **reopen**                                                                                          | Queued after Phases **3 + 3.1** milestones — [04-production-reopening](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md); **part 1** pre-reopen readiness → operator approval → **part 2** post-enable verification (slice `completed`)                                                                                                                                     |

**Public access policy (roadmap O2):** Code default is **off** until explicit `ASSISTANT_PUBLIC_ENABLED=true` (fail-closed; [PR #182](https://github.com/mastermichaelt/portfolio/pull/182), [maintenance-mode.md](./maintenance-mode.md)). **Production** stays public-off through Phase 4 **`operational-acceptance` part 1** (pre-reopen readiness); operator re-enable after separate approval; slice **`completed`** only after **part 2** post-enable verification ([record](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record)). Local and preview set `true` when verifying the visitor surface.

**Current implementation (assistant dev tooling).** OKF normalization and the **retrieval index pipeline** are also shipped as CLIs outside the Next.js app bundle:

- Producers under `scripts/assistant/okf/`; `npm run okf:build` writes an inspectable, gitignored corpus to `generated/okf/` (**production corpus scope** below; retrieval machinery validated in [vector retrieval experiment findings](./vector-retrieval-experiment.md)).
- **Structure-aware retrieval-unit derivation** (`npm run assistant:derive`): 1..N units per OKF concept from markdown structure (headings, paragraph safeguards, fence-aware splits), deterministic `unit_id` / `content_hash`, parent `okf_concept_id`, chunk provenance.
- **Embeddings + pgvector index** (`npm run assistant:ingest`): idempotent sync to Postgres (`assistant_retrieval_units`); operator workflow [assistant-database.md](./assistant-database.md).
- **Inspectable retrieval** (`npm run assistant:retrieve`): top-K cosine search + provenance fields (operator smoke — stops before LLM answer step).
- **Retrieval evaluation** (shipped): fixture harness against the ingested index when `DATABASE_URL` and `OPENAI_API_KEY` are set — retrieval quality only ([vector-retrieval-experiment.md](./vector-retrieval-experiment.md)).
- **Grounded answers:** `POST /api/assistant/generate`, operator generation path, and `/assistant` UI (above).

When maintenance or consolidation phases land, the assistant layers on top of the existing site without redesigning it. Portfolio presentation continues through `PortfolioRepository` → `content/`; corpus producers normalize curated sources alongside selected repositories and published writing into the OKF pipeline.

**Documentation reconciliation (deferred).** [cross-repository-source-inventory.md](./cross-repository-source-inventory.md) still lists RAG answer generation as not implemented (pre-existing drift; see inventory status table). Reconcile in Phase 4 `plan-closure` ([04 plan](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md#slice--plan-closure)) — does not block Phase 3 local verification.

**Orchestration baseline (2026-12-09):** Planning reconciliation anchored at `f0c011995ab00f8ad1ac98143fe20d5ab8972b40` after Phase 2 verification [PR #165](https://github.com/mastermichaelt/portfolio/pull/165) and administrative archive [PR #166](https://github.com/mastermichaelt/portfolio/pull/166); Phase 3 functional verification signed off 2026-12-16 (`d3c7c35` tested); durable evidence in the [archived 03 Verification record](../../.cursor/plans/archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record). Session-local chat is **not** contextual multi-turn AI — deferred post-reopen ([roadmap O1](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md#product-direction--contextual-multi-turn-known-future-not-committed-work)).

## Corpus boundary

**Architectural direction (decision).** The bounded OKF corpus defines canonical indexed knowledge about Michael's published work and technical reasoning. It does **not** permanently restrict every evidence source a future assistant may consult. Portfolio `content/` is one high-quality curated source, not necessarily the entire knowledge corpus.

External web results retrieved to answer a question are **not** automatically part of the canonical OKF corpus merely because they were retrieved.

```text
canonical knowledge about Michael
        ↓
bounded OKF corpus
        ↓
corpus retrieval
        ┐
        ├──→ evidence available to assistant
        │
future live web retrieval
        ┘
```

**Source classes:**

| Class                             | Role                                                                            | Notes                                                                                                                                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Curated portfolio content**     | Canonical for portfolio **presentation**                                        | About, case studies, summaries, ecosystem, article metadata under `content/`                                                                                                                                                                                                     |
| **Career inventory**              | Canonical **evidence** for career Q&A (facts, metrics, role scope)              | **Snapshot-backed** — reviewed excerpts under `tests/fixtures/assistant-okf/career-inventory/` → `career/*` OKF (`source_class: career`). Private `mastermichaelt/resumes` is not read in CI; see [career-inventory-corpus-direction.md](./career-inventory-corpus-direction.md) |
| **Selected project repositories** | Architecture notes, READMEs, design decisions, published technical explanations | ~7 repos; **not** whole-repo automatic ingestion. Exclude agent docs, plans, secrets, gitignored artifacts, private operational material                                                                                                                                         |
| **Published writing**             | Full DEV article bodies (not just portfolio summaries)                          | **Shipped (dev tooling):** one pinned fixture per `content/articles.ts` row under `tests/fixtures/assistant-okf/published/` → `writing/*` OKF concepts                                                                                                                           |
| **Résumé variants**               | Job-search positioning per application                                          | **Exclude** from assistant corpus — `applications/**/out/` and tailoring intent are not public knowledge                                                                                                                                                                         |
| **Comments / discussions**        | Open corpus-policy question                                                     | No decision yet                                                                                                                                                                                                                                                                  |

**Current implementation (production OKF corpus scope).** After [corpus coverage expansion](./corpus-coverage-expansion.md) ([#45](https://github.com/mastermichaelt/portfolio/pull/45)), `okf:build` normalizes:

- **Supporting + flagship cases** — all `content/supporting-cases.ts` blocks and `content/project-cases.ts` flagship case studies (catalog + block-level concepts).
- **Article catalog** — every `content/articles.ts` row (metadata on the portfolio side; full bodies in `writing/`).
- **About** — `content/about.ts` career record.
- **Ecosystem** — entity inventory, relationship graph, and curated workflow views from `content/ecosystem.ts` (layout coordinates omitted).
- **Selected repo runbook** — pinned Renovate workflow fixture (not whole-repo ingestion).
- **Published DEV bodies** — slug-aligned fixtures synced from the editorial hub master (`editorial-workflow/docs/dev.to/published/`).

**Cross-repository corpus (shipped 2026-10-08):** career inventory snapshots, marketplace engineering docs, Savepoints architecture excerpt, and bounded Codenames engineering docs are in OKF via pinned fixtures and deterministic producers — research: [cross-repository-source-inventory.md](./cross-repository-source-inventory.md); eval: [cross-repository-corpus-eval-findings.md](./cross-repository-corpus-eval-findings.md); archived plan: [2026-10-08-assistant-cross-repository-corpus.plan.md](../../.cursor/plans/archive/2026-10-08-assistant-cross-repository-corpus.plan.md). **Visitor-facing generation:** shipped on `main` via `lib/assistant/generation/**` and `POST /api/assistant/generate` — design background [rag-generation-direction.md](./rag-generation-direction.md).

**Out of scope (for now):** `content/timeline.ts` (empty placeholder), homepage/production-line metaphor copy, additional sibling-repo runbooks, live DEV/network fetch at build time, whole-resumes-repo ingestion. `tests/okf-content-coverage.test.ts` pins `content/` module hashes so producer updates stay paired with content edits.

**Operational follow-up (published article fixtures — not live fetch).** Corpus expansion deliberately uses **pinned** markdown under `tests/fixtures/assistant-okf/published/`, not runtime DEV or hub pulls. `assertPublishedArticleFixtureCoverage()` only proves every `content/articles.ts` slug has a fixture file — not that the fixture matches the latest published body. A future ingestion workflow should distinguish at least:

| Situation                     | Meaning                                                               | Today                                                                     |
| ----------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Missing corpus row**        | New article in `articles.ts` (or hub) with no fixture / OKF concept   | Caught by coverage tests when slug inventory diverges                     |
| **Body changed upstream**     | Hub or live DEV post updated; fixture copy in portfolio is unchanged  | Not detected automatically; re-copy fixture + re-ingest when intentional  |
| **Fixture present but stale** | File exists and passes slug coverage but content hash lags hub master | Same as body changed — operator/process concern until a sync check exists |

Do not add live DEV fetching in the OKF build path without an explicit slice; prefer hub-to-fixture sync with recorded provenance (commit message / optional fixture manifest hashes) when refreshing bodies.

**Architectural direction (decision).** Exclude agent docs, planning artifacts, private sibling-repo references, and internal review provenance (e.g. `CaseFigure.source` / inventory fact ids used only for editorial verification).

**Future acceptance milestone.** Timeline and production-line metaphor may enter the corpus when content ships and retrieval eval shows gaps.

## Future direction — Corpus synchronization

**Deferred architectural direction — not an approved implementation plan.** This section captures intent only. It does **not** authorize automatic production ingestion, does **not** add scope to the [assistant roadmap](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md), and does **not** change the shipped `okf:build` → `assistant:ingest` pipeline, database schema, GitHub Actions workflows, or application code.

**Goal.** Keep the **production** Neon retrieval index synchronized with changes to its source repositories (portfolio `content/`, pinned OKF fixtures, editorial-hub published bodies, cross-repository snapshots, and future deliberately selected sources) **without requiring manual operator ingest** for every source change. Today, operators run `okf:build` → `assistant:ingest` explicitly; deployments and CI do **not** mutate the hosted index ([assistant-database.md](./assistant-database.md)).

**Proposed approach (direction only).**

- **Reuse existing pipeline** — same OKF build, structure-aware derive, embedding ingest, stale-unit delete, and `assistant:db:verify` gates; no parallel ingestion service in the first iteration.
- **Triggering** — initially prefer **scheduled and manually triggered GitHub Actions** over a dedicated long-running ingestion service; final schedule and event strategy remain **open decisions** (not prescribed here).
- **Incremental embeddings** — rely on ingest idempotency (`content_hash` skip) so unchanged units do not re-call the Embeddings API.
- **Multi-repository completeness** — treat a full, intentional corpus build as an explicit **safety requirement** before applying production deletes; **prevent partial source collection** (failed clone, missing fixture checkout, truncated OKF manifest) from pruning valid production retrieval units.
- **Pre-apply validation** — validate corpus integrity (concept/unit counts, manifest digest, optional diff against last accepted run) **before** writing to production `DATABASE_URL`.
- **Operator credentials** — preserve human control over production database credentials and write permissions; unattended production writes require explicit approval workflow and recovery design first.
- **Observability** — surface run outcomes: added, updated, unchanged, deleted, failures, and embedding API cost; record runs in `assistant_ingestion_runs` (or successor metadata) for audit.
- **Failure recovery** — define retry, partial-failure, and rollback behaviour **before** enabling unattended production sync (open decision: fail closed on incomplete corpus vs staged apply).

**Boundaries.**

- Corpus synchronization is **future work** — plan it in a fresh `.cursor/plans/` slice when operator pain justifies it, not as part of the current generation milestone.
- Related but separate: **fixture refresh** from editorial hub or sibling repos (today manual) and **live fetch at build time** remain out of scope until explicitly sliced; sync automation should not silently widen corpus policy.

## Architectural direction — pipeline shape

We are currently exploring a **bounded-corpus semantic RAG** pipeline over a multi-source knowledge base:

```text
canonical published sources
        │
        ├── portfolio content
        ├── selected project repositories
        ├── DEV / published writing
        └── future deliberately selected sources
        ↓
source-specific producers / adapters
        ↓
              OKF
     + minimal extensions
        ↓
retrieval-unit derivation
        ↓
embeddings / retrieval index
        ↓
retrieval
        ↓
RAG and other future consumers
```

**Producer fidelity:**

```text
DEV article ───────→ DEV producer ──────┐
                                        │
repo document ─────→ repo producer ─────┼→ OKF corpus
                                        │
portfolio content ─→ portfolio producer ┘
```

**Knowledge vs retrieval:**

```text
OKF knowledge → retrieval-unit derivation → embedding → vector index
```

Multiple retrieval chunks may derive from one OKF concept. Chunks are retrieval artifacts, not canonical knowledge objects.

### Five layers (do not conflate)

| Layer                         | Role                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Canonical sources**         | Where published material originates                                                                           |
| **OKF**                       | Normalized knowledge representation / interchange                                                             |
| **Storage**                   | Where normalized / indexing / application data may physically live (no new persistence decision in this note) |
| **Embeddings / vector index** | Retrieval representation                                                                                      |
| **RAG**                       | One consumer of retrieved knowledge                                                                           |

Neon remains a likely future Postgres provider where Postgres is appropriate. **OKF ≠ Postgres.** OKF is not an embedding format, a vector index, or a storage engine.

**Two Postgres concerns (do not conflate).** The portfolio site and the assistant retrieval index may both use Postgres (likely Neon as hosted provider), but they are separate schema and lifecycle concerns:

| Concern                       | Role                                               | Status                                                                                        |
| ----------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Site content persistence**  | Future `PortfolioRepository` adapter (Milestone 4) | Not started; see [architecture overview](../architecture/overview.md)                         |
| **Assistant embedding index** | Derived pgvector store for semantic retrieval      | Shipped (bounded corpus) — [vector-retrieval-experiment.md](./vector-retrieval-experiment.md) |

They may share a Neon **account or organization** in development but must not share databases, connection strings, tables, or migration paths.

**Local vs hosted assistant index (decision — vector retrieval experiment).**

| Target                               | Role                                           | Configuration                                                                                                                                                 |
| ------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Local Docker Postgres + pgvector** | Default development and migration verification | `docker compose up -d`; `DATABASE_URL` points at local container                                                                                              |
| **Neon Postgres + pgvector**         | Persistent hosted assistant retrieval index    | `DATABASE_URL` via gitignored `.env` or secrets; Drizzle Kit migrations via `npm run assistant:db:migrate` ([assistant-database.md](./assistant-database.md)) |

Typed schema and forward DDL for the assistant index use **Drizzle ORM** (`db/schema.ts`) and **Drizzle Kit** (`drizzle/`). Historical SQL under `db/migrations/` is read-only evidence. Operator workflow: [assistant-database.md](./assistant-database.md). Hosted Neon deployment is a dedicated plan slice (`neon-deployment`) and a **prerequisite before `ingest-sync`**.

This is **directional**. It is not a commitment to any particular API shape forever. The active vector retrieval experiment uses direct primitives only — **no LangChain, LlamaIndex, or dedicated vector SaaS** (see experiment plan).

### OKF as canonical normalized representation

**Architectural direction (decision).** [Open Knowledge Format (OKF)](https://github.com/GoogleCloudPlatform/open-knowledge-format) is the canonical normalized knowledge representation for the assistant corpus. Source-specific ingestion converts deliberately selected source material into OKF-compatible knowledge. Portfolio-specific requirements should be expressed through minimal extensions to OKF rather than through a parallel proprietary knowledge-document model.

Do not design an alternative generic `KnowledgeDocument` format alongside OKF. Learning focus: RAG, retrieval, corpus construction, ingestion, provenance, and assistant behaviour — not designing a competing knowledge interchange specification.

**OKF maturity (as of 2026-10):** v0.1 announced June 2026; [specification](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md) now v0.2 draft; explicitly evolving.

**Primary references:**

- [Google Cloud blog — OKF introduction](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing) (June 2026; introduces v0.1)
- [OKF specification (current)](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md) — v0.2 Draft
- [open-knowledge-format repo](https://github.com/GoogleCloudPlatform/open-knowledge-format)

### OKF extensions policy

**OKF + extensions** approach. Before adding any extension:

1. Verify base OKF does not already represent the requirement (`resource`, `sources`, `generated.by`, `tags`, etc.)
2. Prefer standard OKF semantics where sufficient
3. Add the smallest portfolio-specific extension necessary
4. Keep extensions clearly distinguishable from standard OKF
5. Document why each extension exists
6. Avoid extensions that encode retrieval-engine implementation details

Extensions emerge from concrete ingestion / retrieval needs — not from speculative design in this note.

### Dependencies on the current site

| Existing piece        | Role for the assistant                                                        |
| --------------------- | ----------------------------------------------------------------------------- |
| `content/`            | One curated corpus source; canonical for portfolio **presentation**           |
| `domain/`             | Presentation models that should inform retrieval unit boundaries              |
| `PortfolioRepository` | How pages access content today; portfolio producer should read the same truth |
| `lib/site.ts`         | Canonical on-site URLs for provenance links                                   |
| Browsable routes      | Citation targets; remain useful without the assistant                         |

**Architectural direction.** `PortfolioRepository` and page components should not depend on retrieval or LLM infrastructure. The assistant layer imports toward content / repository and corpus producers, not the reverse.

### Meaningful retrieval units

**Architectural direction (decision).** Do not embed the entire corpus as one document (contrast [prior art](./prior-art.md)). Units should align with how evidence is already structured — e.g. an experience entry, a case-study block, an article body, an ecosystem entity, a repo README section — so retrieval returns inspectable slices.

**Experimental hypothesis.** Optimal unit size and whether long narratives need sub-splitting will be learned from retrieval behaviour, not specified here.

### Source provenance and citations

**Architectural direction (decision).** Retrieved units carry enough metadata to identify their source: stable identity, human-readable title, canonical URL (portfolio route or external published URL), and section context where useful.

**Architectural direction (decision).** Visitor-visible citations should be derived from **retrieval provenance**, not URLs invented by the model.

**Future acceptance milestone.** Landing-page UI presents answers with links back into the portfolio and, where applicable, published writing.

### Retrieval observability

**Architectural direction (decision).** Development should make the pipeline inspectable: question, retrieved units, relevance signals where available, provenance metadata, generated answer, and mapped citations. This is essential because early milestones are learning exercises.

**Experimental hypothesis.** How observability is exposed (debug responses, CLI, logs) is an implementation choice per experiment.

### Simple semantic RAG first

**Architectural direction (decision).** Start with straightforward semantic retrieval over derived units rather than prematurely building the “final” architecture.

**Architectural direction (decision).** The first semantic RAG experiments remain **corpus-only** so retrieval behaviour can be observed and evaluated cleanly. Live web retrieval could mask corpus, chunking, embedding, or retrieval failures by independently finding the answer. This is an experimental sequencing decision, not a permanent product restriction.

**Architectural direction (decision — vector retrieval experiment).** **Postgres + pgvector is the retrieval backbone** for the current experiment family. The prior in-memory-first hypothesis (see [changelog](#changelog)) is superseded for this work: a small bounded corpus still warrants a real derived index so distance semantics, sync, and inspectability match production-shaped learning.

**Architectural direction (decision — vector retrieval experiment).** Use **direct primitives only** — thin OpenAI embeddings adapter, `pg` driver, cosine distance via pgvector `<=>`, exact search (no ANN index in the first experiment). **LangChain** was a reasonable learning hypothesis (see [prior art](./prior-art.md)); it is **explicitly not used** in this experiment.

**Architectural direction (decision — vector retrieval experiment).** The embedding index representation is **fixed**: `text-embedding-3-small` at **1536 dimensions** (`vector(1536)` in schema). Model or dimension changes require a schema migration and full re-embed — not a runtime env swap. A small chat model for grounded answers remains a later milestone.

### Grounding posture

**Architectural direction (decision).** **Canonical knowledge boundary** — knowledge indexed as Michael's published work is bounded to deliberately selected, attributable material normalized through OKF. Future external retrieval may supplement that corpus without automatically becoming canonical corpus knowledge. **Strict epistemic enforcement is not.**

The first corpus-only experiments should use a lightweight grounding prompt (e.g. answer from supplied corpus context and cite relevant sources). Do **not** introduce strong refusal gates, confidence thresholds, unsupported-claim rejection, or elaborate biographical inference filters before observing actual failure modes.

**Future acceptance milestone.** Grounding, evaluation, and refusal policies may be added after retrieval and generation behaviour are understood.

## First implementation milestone (directional)

**Resolved:** “What generic knowledge representation should we invent?” → **OKF**.

**Shipped (2026-10-06):** OKF normalization — representative portfolio, repository, and published-writing sources normalized into an inspectable corpus with no schema extensions required. Findings: [okf-normalization-experiment.md](./okf-normalization-experiment.md).

**Shipped (2026-10-08):** Vector retrieval over a bounded OKF corpus — structure-aware retrieval-unit derivation, OpenAI embeddings, Postgres+pgvector persistence, idempotent ingest, inspectable retrieval CLI, and retrieval-eval. **No answer generation, chat UI, or RAG frameworks** in that experiment. Findings: [vector-retrieval-experiment.md](./vector-retrieval-experiment.md). Archived plan: [2026-10-07-assistant-vector-retrieval-experiment.plan.md](../../.cursor/plans/archive/2026-10-07-assistant-vector-retrieval-experiment.plan.md).

**Shipped (2026-10-08):** Production portfolio OKF corpus scope — expanded producers, pinned published-article fixtures, ecosystem coverage, and `content/` hash coverage tests; same structure-aware derive + ingest pipeline. Findings: [corpus-coverage-expansion.md](./corpus-coverage-expansion.md). Archived plan: [2026-10-08-assistant-corpus-coverage-expansion.plan.md](../../.cursor/plans/archive/2026-10-08-assistant-corpus-coverage-expansion.plan.md).

**Shipped (2026-10-08):** Cross-repository professional evidence — career inventory publication boundary, marketplace/Savepoints/Codenames pinned producers, retrieval-eval expansion. Findings: [cross-repository-corpus-eval-findings.md](./cross-repository-corpus-eval-findings.md). Archived plan: [2026-10-08-assistant-cross-repository-corpus.plan.md](../../.cursor/plans/archive/2026-10-08-assistant-cross-repository-corpus.plan.md). **Assistant orchestration:** [2026-10-30-assistant-roadmap.plan.md](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md); historical grounded RAG milestone [archived](../../.cursor/plans/archive/2026-10-08-assistant-grounded-rag-generation.plan.md); design background [rag-generation-direction.md](./rag-generation-direction.md).

## Vector retrieval experiment (shipped)

**Status:** Experiment archived 2026-10-08. Retrieval pipeline and eval harness remain dev tooling on `main`. **Grounded answer generation, the generate API, and `/assistant` shipped afterward** (grounded RAG milestone on `main`; see [Current implementation](#current-implementation) and roadmap).

**Target pipeline (retrieval stage — implemented in dev tooling; generation stage shipped on `main`):**

```text
Canonical portfolio sources (content/ + fixtures)
        ↓
OKF producers (okf:build)
        ↓
Structure-aware retrieval-unit derivation (1..N per OKF concept)
        ↓
OpenAI embeddings (text-embedding-3-small, 1536 dims — fixed index config)
        ↓
Postgres + pgvector (derived index only; exact cosine search)
        ↓
Inspectable top-K evidence + provenance (assistant:retrieve CLI)
        ↓
Evidence assembly + grounded generation (shipped — API, service, /assistant UI)
        ↓
(retrieval-eval) + (generation-eval / observability on main)
```

**Canonical vs derived:**

| Artifact             | Canonical?     | Location                      |
| -------------------- | -------------- | ----------------------------- |
| `content/`, repo/DEV | Yes            | Git                           |
| OKF concepts         | No (transient) | `generated/okf/` (gitignored) |
| Retrieval units      | No             | Derived at ingest             |
| Embeddings / vectors | No             | Postgres (rebuildable)        |

**Explicit non-goals for the retrieval-only experiment (historical):** chatbot UI, answer generation, LangChain/LlamaIndex, ANN indexes (HNSW/IVFFlat), hybrid lexical+semantic search, public API routes — at the time of the vector experiment. Generation and public API/UI were added in the later grounded RAG milestone.

Closure findings: [vector-retrieval-experiment.md](./vector-retrieval-experiment.md).

### Answer generation (shipped — roadmap follow-ons)

**Current implementation.** Grounded **evidence assembly** and **generation** (answer + citations + abstention) ship on `main` via the shared generation service, `POST /api/assistant/generate`, and `/assistant`. Parent-context expansion, token budgets, and split retrieval-vs-answer evaluation remain **design options** in [rag-generation-direction.md](./rag-generation-direction.md).

**Planned (roadmap, not duplicate milestones):** Phase 0 maintenance mode (**shipped**); Phase 1 validation recovery (**shipped**, [PR #107](https://github.com/mastermichaelt/portfolio/pull/107)); Phase 2 TypeScript consolidation + Zod; Phase 4 production acceptance and reopen. [Phase 4 production reopening](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md): pre-reopen readiness (production public-off) before operator re-enable; **`operational-acceptance` slice `completed`** only after post-enable verification (part 2).

## Boundaries that should remain true

1. **Additive UX** — assistant does not replace or block existing navigation and page content.
2. **Single presentation truth** — no parallel hand-maintained `profile.json` or biography database forked from `content/` for the browsable site; corpus normalization flows through OKF, not a competing proprietary document model.
3. **Canonical knowledge boundary** — knowledge indexed as Michael's published work is bounded to deliberately selected, attributable material normalized through OKF; future external retrieval may supplement that corpus without automatically becoming canonical corpus knowledge.
4. **Provenance-backed citations** — links trace to retrieved source metadata.
5. **Observe before gating** — no aggressive filtering until behaviour is understood.
6. **Repository independence** — browsable site stays coherent if the assistant is removed.
7. **Just-in-time planning** — no master multi-slice implementation plan prescribing all future work.
8. **Layer separation** — do not conflate canonical sources, OKF normalization, storage, embeddings, and RAG consumers.

## Likely future capabilities (directional only)

These are **not** scheduled slices. They name areas future experiments may touch after earlier work ships:

- Source-specific producers normalizing portfolio content, repo docs, and published writing into OKF — **shipped (production scope)** — see [Corpus boundary](#corpus-boundary)
- Inspectable OKF corpus before embeddings — **shipped**
- Retrieval-unit derivation from OKF knowledge — **shipped** (structure-aware 1:N; vector retrieval experiment)
- Retrieval quality evaluation — **shipped** ([vector-retrieval-experiment.md](./vector-retrieval-experiment.md))
- Evidence assembly + grounded answer generation — **shipped** on `main` (grounded RAG milestone); reliability, consolidation, and production acceptance per [roadmap](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md)
- First end-to-end semantic RAG experiment (server-side, credentials required)
- Citation / source presentation in responses and UI
- Landing-page interaction (suggested questions, additive placement)
- Retrieval and corpus tuning driven by observed misses
- Possible persistence, hybrid retrieval, reranking
- Possible grounding or refusal policy **after** behaviour is observed
- **Corpus + external retrieval** — after corpus-only RAG behaviour is understood, evaluate whether live web retrieval improves questions requiring current, comparative, or external context while preserving clear provenance between canonical corpus evidence and transient external evidence
- **Context-aware retrieval** — after basic corpus retrieval is understood, evaluate whether the visitor's current portfolio context should influence retrieval (e.g. `/about` for career context, `/projects/savepoints` biasing toward Savepoints evidence, an article route making that article particularly relevant; landing page remains global corpus search). Current page or interaction context may become an additional retrieval signal without making the assistant incapable of retrieving relevant evidence elsewhere in the corpus. Not part of initial RAG; no filtering, metadata schemas, routing algorithms, or weighting strategies prescribed here.
- **Retrieval + answer evaluation** — after real retrieval behaviour exists, evolve from manual inspection toward repeatable evaluation cases built from observed questions. Potential evidence per case: question, expected/relevant evidence, retrieved units, retrieval ranking/signals, generated answer, citations, comparison with existing ChatGPT + web baseline where useful. Field-report follow-ons (rank/distance diagnostics, evidence sufficiency, generation-aligned eval) live in [rag-generation-direction.md](./rag-generation-direction.md) — not a technique catalogue in this note. No evaluation framework, metrics suite, test schema, or vendor selection yet.
- **Public assistant hardening** — once the assistant is a public portfolio feature, evaluate production concerns based on observed behaviour and usage: streaming response UX, rate limiting / abuse protection, latency, token/model cost, reliability / failure behaviour, provider/model fallback if justified. No Redis, queues, rate-limit providers, fallback architecture, or infrastructure prescribed yet. **Streaming / SSE** — server-to-client answer streaming is a natural future experiment (SSE or framework-provided streaming primitives not committed yet): portfolio UX benefit (visitors read before generation completes) and systems-learning exercise (long-lived HTTP, incremental delivery, disconnects, cancellation, proxies/timeouts, failure behaviour). Delivery of generated output to the browser is separate from retrieval itself.
- **Automated corpus synchronization** — **deferred** — production Neon index updates today are operator-controlled ingest only; future unattended sync intent in [Future direction — Corpus synchronization](#future-direction--corpus-synchronization)

Directional sequencing only — not a roadmap or fixed phases:

```text
OKF normalization
    ↓
retrieval units
    ↓
semantic retrieval
    ↓
RAG
    ↓
citations / portfolio integration
    ↓
observe real behaviour
    ↓
later experiments as justified:
  - context-aware retrieval
  - repeatable evaluation
  - corpus + web retrieval
  - streaming / production hardening
  - other retrieval improvements
```

**pgvector** is adopted for the active vector retrieval experiment (exact search baseline). Hybrid retrieval, reranking, ANN indexes, and strict grounding may follow **only if** usage and failure analysis justify them.

## What we have learned so far

**Experimental evidence (2026-10-06).**

- A single monolithic profile document (nyaomaru pattern) is a poor fit for this content-rich portfolio; meaningful units and metadata matter for citations.
- Prescribing all implementation slices upfront (PR #14) created planning weight without shipped evidence; the Savepoints-style split — durable direction + just-in-time plans — is the preferred process.
- The site's existing `PortfolioRepository` / `content/` split is the right seam for portfolio presentation; a read projection for `content/` does not require a new content store to start learning.
- The corpus spans more than `content/` alone — project repositories and published writing are part of the knowledge boundary; OKF provides a standard normalization layer so we do not invent a parallel knowledge format.

**Experimental evidence (2026-10-06, OKF normalization).**

- OKF v0.2 is sufficient for representative portfolio, repo, and writing sources without extensions.
- OKF concepts are transient normalization output; embeddings and vector rows are disposable projections rebuildable from canonical sources.
- Concept granularity should follow source semantics (case blocks, runbook sections, article body) — not fixed-token chunking at normalization time.

**Direction (2026-10-07, vector retrieval experiment).**

- Postgres+pgvector replaces the prior in-memory-first hypothesis for retrieval learning.
- Fixed embedding representation (`text-embedding-3-small`, 1536 dims) is a schema constraint, not a swappable runtime knob.
- Exact cosine search establishes the quality baseline before any ANN optimization.

**Experimental evidence (2026-10-08, vector retrieval).**

- Structure-aware 1:N retrieval units (heading splits + token safeguards) are the **production derivation strategy**; 1:1 units validated infrastructure only.
- On the bounded corpus, fixture eval positive cases pass on an ingested structure-aware index; broad infra questions may hit the right parent while optional chunk patterns miss (`optional_unit_miss`).
- Unsupported and out-of-corpus questions still return top-K neighbors — distance gaps are modest; abstention thresholds belong to grounded generation, not retrieval-only eval.
- Corpus gaps (e.g. agent memory / Savepoints) surface as missing dedicated evidence, not as reasons to weaken eval fixtures.

**Direction (2026-10-08, retrieval → generation boundary).**

- Structure-aware units link chunk-level search to parent `okf_concept_id` — a natural hook for future parent-context expansion, but expansion is **not** an approved implementation requirement.
- Retrieval-eval measures retrieval in isolation; grounded answer quality and abstention are covered by generation paths and eval harnesses on `main` ([rag-generation-direction.md](./rag-generation-direction.md)).

## Changelog

| Date       | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-16 | Phase **3.1 Active** — assistant-ui adoption plan ([03-1](../../.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md), plan [PR #186](https://github.com/mastermichaelt/portfolio/pull/186)); roadmap reconciliation — [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) fail-closed (explicit `true` only); **V1–V5**; Phase 4 **`operational-acceptance`** two-part (pre-reopen readiness vs slice `completed` after post-enable prod live generate) — [04 record](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record) |
| 2026-12-09 | Owner decisions O1–O4 — production public-off until Phase 4 acceptance (O2); Playwright smoke in reopening-checklist (O3); contextual multi-turn deferred post-reopen (O1); verification on current `main` with recorded commit                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-09 | Roadmap reconciliation (Phases 3–5) — Phase 3 implementation vs verification split; durable Verification record in 03 plan; Phase 4 matrix in 04 plan; baseline `f0c01199`                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-12-09 | Phase 2 **plan-closure** — child plan archived; roadmap Phase 2 complete; Phase 3 verification **active next**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-09 | Phase 2 steady state — TS-first `lib/assistant/generation/**`, permanent tier-1 layering, trimmed generation CLI shims                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-10-30 | Reconcile **current implementation** with shipped RAG API/UI; distinguish roadmap phases 0–4; defer [cross-repository-source-inventory.md](./cross-repository-source-inventory.md) reconciliation to Phase 4 plan-closure                                                                                                                                                                                                                                                                                                                                                                                          |
| 2026-10-12 | Point field-report follow-ons to rag-generation-direction (avoid duplicating hypotheses in this note)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-10-08 | Shipped cross-repository corpus ([cross-repository-source-inventory.md](./cross-repository-source-inventory.md), [archived plan](../../.cursor/plans/archive/2026-10-08-assistant-cross-repository-corpus.plan.md), [eval findings](./cross-repository-corpus-eval-findings.md)); superseded career-only plan archived                                                                                                                                                                                                                                                                                             |
| 2026-10-08 | Archived [corpus coverage expansion](../../.cursor/plans/archive/2026-10-08-assistant-corpus-coverage-expansion.plan.md) — findings [corpus-coverage-expansion.md](./corpus-coverage-expansion.md); operator acceptance completed 2026-10-08                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-10-08 | Documented career inventory corpus gap and direction ([career-inventory-corpus-direction.md](./career-inventory-corpus-direction.md)) — resumes `facts/`/`roles/` before RAG generation; execution via cross-repository plan                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-10-08 | Expanded OKF producers to production corpus scope (all supporting cases, article catalog + DEV bodies, ecosystem inventory, content coverage tests); [#45](https://github.com/mastermichaelt/portfolio/pull/45)                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-10-08 | Shipped vector retrieval experiment — [vector-retrieval-experiment.md](./vector-retrieval-experiment.md); archived plan; follow-on corpus coverage expansion (now shipped)                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-10-08 | Added [rag-generation-direction.md](./rag-generation-direction.md); updated current implementation for retrieval pipeline + structure-aware derivation; clarified generation as future work                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-10-07 | Reconciled for vector retrieval experiment: OKF normalization marked shipped; Postgres+pgvector as retrieval backbone; superseded in-memory-first hypothesis; LangChain non-use for this experiment; two Postgres concerns documented; OKF dev tooling in current implementation                                                                                                                                                                                                                                                                                                                                   |
| 2026-10-06 | Added future context-aware retrieval, retrieval + answer evaluation, and public-assistant hardening/streaming experiments (directional only)                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-10-06 | Clarified canonical OKF corpus vs future external retrieval; corpus-only first experiments; opening goal and current-implementation posture no longer tied to `content/`-only stack                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-10-06 | Corpus boundary broadened beyond `content/` alone; OKF adopted as canonical normalized representation; five-layer separation documented; supersedes v0.1.0 `content/`-only corpus assumption                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-10-06 | Initial direction note; split from monolithic architecture doc; recorded abandoned PR #14 master plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
