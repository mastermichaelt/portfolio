---
name: Assistant TypeScript consolidation
overview: TypeScript-first RAG under lib/assistant with thin HTTP/CLI adapters, Zod structural validation, and proactive layering enforcement (tier-1 repo-wide import rule, assistant tier-2 checks, negative guard verification) alongside debt migration; preserve Phase 1 recovery and shipped Terra generation defaults.
todos:
  - id: module-boundaries
    content: "PR: tier-1/tier-2 verifiers, shrinking baseline, negative guard tests, AGENTS + doc reconciliation, generation-tree freeze"
    status: completed
  - id: layering-alignment
    content: "Same PR as module-boundaries — mark completed with module-boundaries (AGENTS.md + docs per Drift prevention)"
    status: completed
  - id: generation-services
    content: "PR: migrate generation orchestration to lib/assistant/generation; API imports services only"
    status: completed
  - id: zod-structural
    content: "PR: Zod owns structural model JSON; schema-derived types; legacy structural/recovery parity; typed structural modules only"
    status: completed
  - id: generation-strict-typing
    content: "PR: strict TypeScript for remaining generation-services ports (generation, providers, env)"
    status: completed
  - id: evaluation-and-supporting
    content: "PR: consolidate remaining production lib→scripts imports; providers/embeddings TS"
    status: completed
  - id: cli-retirement
    content: "PR: remove superseded CLIs; thin operational adapters; docs and package scripts"
    status: completed
  - id: architecture-verification
    content: "PR: dependency-direction verification, tests/build, architecture doc updates"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — # Shipped note, archive plan, roadmap Phase 2 complete"
    status: pending
isProject: false
---

# Assistant TypeScript consolidation (Phase 2)

## Parent plan

|                         |                                                                                                                                                                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap**      | [2026-10-30-assistant-roadmap.plan.md](./2026-10-30-assistant-roadmap.plan.md)                                                                                                                                                                              |
| **Phase**               | **2** — TypeScript consolidation & layering enforcement                                                                                                                                                                                                     |
| **Phase objective**     | Shared TypeScript application services; **proactive** dependency enforcement ([application-layering.md](../standards/application-layering.md)); Zod structural validation; preserve behavior (including Phase 1 recovery and **Terra** defaults on `main`). |
| **Entry criteria**      | **Phase 0 complete** (maintenance shipped); **Phase 1 complete** on `main` ([archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md#phase-1-exit-criteria), including **#107 merged** — satisfied 2026-10-30).   |
| **Dependencies**        | **Merged #107 recovery baseline on `main`** before `generation-services` / `zod-structural`. Phase 0 before **any Phase 2 implementation** PRs. Phase 0 policy recommended before **production deploy** of migration PRs (deploy ≠ merge).                  |
| **Completion criteria** | [Phase 2 exit criteria](#phase-2-exit-criteria) and all slices through `architecture-verification`.                                                                                                                                                         |

**Non-goals:** Prompt-quality experiments; retrieval tuning; OKF producer rewrites in one PR; replacing plain-Node `assistant:db:migrate` / `verify` / `baseline`; DI frameworks; separate backend `tsc` emit pipeline.

---

## 1. Current architecture (repository evidence)

**As of `origin/main`:** Production generation is implemented in `scripts/assistant/generation/*.mjs`. The Next.js API **imports those modules directly** — inverted dependency direction.

**PR #107** ([merged 2026-10-30](https://github.com/mastermichaelt/portfolio/pull/107)): `recover-generation-response.mjs`, bounded model retry, graceful degradation, recovery diagnostics, and extended tests are on **`main`**. Phase 2 **must not reimplement** recovery; **port the merged baseline** during `generation-services` / `zod-structural`.

**Terra migration (shipped 2026-11-26):** [archive/2026-11-26-assistant-gpt-5-6-terra-migration.plan.md](./archive/2026-11-26-assistant-gpt-5-6-terra-migration.plan.md) — `gpt-5.6-terra`, `reasoning_effort: "none"`, `max_completion_tokens` on `main` ([PR #145](https://github.com/mastermichaelt/portfolio/pull/145)). **`generation-services` ports current `main`** (including Terra request shape); public re-enable remains Phase 4.

### Entry points

| Layer           | Location                                                                   | Role today                                                                                   |
| --------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| HTTP            | `app/api/assistant/generate/route.ts`                                      | Thin — delegates to `handleAssistantGeneratePost`                                            |
| HTTP handler    | `lib/assistant/api/handle-generate-post.ts`                                | Rate limit, validation, **`runRagGeneration` from scripts**, evaluation persist              |
| HTTP envelope   | `lib/assistant/api/public-envelope.ts`, `errors.ts`, `citation-display.ts` | Public JSON; imports generation types/helpers from **scripts**                               |
| Client UI       | `lib/assistant/client/*`, `lib/assistant/ui/*`                             | Browser-only; no RAG orchestration                                                           |
| Operational CLI | `scripts/assistant/*.mjs` + `package.json`                                 | Ingest, retrieve, OKF, DB ops, evaluation review                                             |
| Interactive CLI | —                                                                          | **`assistant:answer` retired** (`cli-retirement`); use API + Vitest                          |
| Tests           | `tests/assistant-*.test.ts`                                                | Heavy direct imports from **scripts** (acceptable during migration; target **lib services**) |

### Already TypeScript (keep / extend)

| Module              | Location                                                 | Notes                                                            |
| ------------------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| Drizzle schema      | `db/schema.ts`, `db/client.ts`                           | Single authority                                                 |
| Vector search       | `lib/assistant/db/search.ts`                             | Used via `retrieve/search.mjs` re-export                         |
| Ingest sync         | `lib/assistant/db/ingest-sync.ts`                        | Used via `ingest/sync.mjs` re-export                             |
| Parent fetch        | `lib/assistant/db/fetch-parent-units.ts`                 | Used via `generation/fetch-parent-units.mjs` re-export           |
| Rate limits         | `lib/assistant/db/rate-limit.ts`, `rate-limit-policy.ts` | API uses TS                                                      |
| Evaluation persist  | `lib/assistant/evaluation/*`                             | TS; still imports generation **types/classify from scripts**     |
| App Drizzle factory | `scripts/assistant/db/app-client.mjs`                    | Re-exports `@/db/client.ts` (requires strip-types + path loader) |

### Still JavaScript (production-critical)

| Area                     | Key files                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------- |
| Generation orchestration | `generation/run-generation.mjs`, `prompt-templates.mjs`, `openai-chat.mjs`             |
| Response contract        | `generation/response-schema.mjs`, `validate-response.mjs`, `repair-model-response.mjs` |
| Recovery (#107)          | `generation/recover-generation-response.mjs`, `validation-issues.mjs`                  |
| Evidence assembly        | `generation/evidence-packet.mjs`, `approved-urls.mjs`, `generation-config.mjs`         |
| Embeddings               | `embeddings/openai-embeddings.mjs`, configs                                            |
| Ingest helpers           | `ingest/vector-format.mjs`, `ingest/manifest.mjs`                                      |
| Unit types               | `retrieval/unit-schema.mjs`                                                            |
| Shared errors            | `generation/errors.mjs`, `classify-generation-failure.mjs`, telemetry                  |

### Operational-only JavaScript (may stay `.mjs`)

Plain-Node DB scripts **without** `@/` path loader (contract: `tests/assistant-db-cli.test.ts`): `db/migrate.mjs`, `verify.mjs`, `baseline.mjs`, `client.mjs`, `load-env.mjs`, migration meta, integration test DB helpers.

OKF corpus pipeline (`scripts/assistant/okf/**`) remains CLI-oriented; not in Next bundle. Phase 2 **does not** require moving producers to `lib/`.

### Production tier-1 edges (`lib/**` → `scripts/**` on `origin/main`)

`app/**` has **no** tier-1 edges today. Every forbidden production import below must leave the baseline in the **named slice** (syntax-independent — includes `@/`, relative paths, re-exports). `module-boundaries` seeds the machine-readable baseline from this inventory; **no edge without an owner**.

| Consumer (`lib/`)             | Resolves under `scripts/assistant/`                                                                                       | Owning slice                    | Target after migration                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `api/handle-generate-post.ts` | `db/client.mjs` (`createPool`)                                                                                            | **`generation-services`**       | `@/db/client.ts` (Drizzle factory in `db/` — not operational plain-Node `client.mjs`)                          |
| `api/handle-generate-post.ts` | `generation/errors.mjs`, `generation-config.mjs`, `run-generation.mjs`, `validate-query.mjs`                              | **`generation-services`**       | `lib/assistant/generation/*`                                                                                   |
| `api/errors.ts`               | `generation/errors.mjs`, `classify-generation-failure.mjs`                                                                | **`generation-services`**       | `lib/assistant/generation/*`                                                                                   |
| `api/citation-display.ts`     | `generation/approved-urls.mjs`                                                                                            | **`generation-services`**       | `lib/assistant/generation/*`                                                                                   |
| `api/public-envelope.ts`      | `generation/response-schema.mjs` (type)                                                                                   | **`generation-services`**       | `lib/assistant/generation/response-schema.ts`                                                                  |
| `evaluation/build-record.ts`  | `generation/response-schema.mjs`, `classify-generation-failure.mjs`                                                       | **`generation-services`**       | `lib/assistant/generation/*`                                                                                   |
| `db/ingest-sync.ts`           | `embeddings/index-config.mjs`, `embeddings/embedding-config.mjs`, `ingest/vector-format.mjs`, `retrieval/unit-schema.mjs` | **`evaluation-and-supporting`** | `lib/assistant/providers/*`, `lib/assistant/ingest/vector-format.ts`, `lib/assistant/retrieval/unit-schema.ts` |
| `db/search.ts`                | `embeddings/index-config.mjs`, `ingest/vector-format.mjs`                                                                 | **`evaluation-and-supporting`** | `lib/assistant/providers/*`, ingest helpers in `lib/`                                                          |

**`architecture-verification`:** Confirm this table is **empty** (computed tier-1 edge set has zero `lib/` + `app/` → `scripts/**` entries). Any new edge discovered during migration gets a row here **before** the shrinking baseline is updated.

---

## 2. Target architecture

### Dependency invariant

```text
             ENTRY POINTS
      ┌──────────┬───────────┐
      │ HTTP API │ CLI / Job │
      └────┬─────┴─────┬─────┘
           │           │
           ▼           ▼
     ┌─────────────────────┐
     │ APPLICATION SERVICES│  lib/assistant/{generation,evaluation,…}
     │                     │
     │  (no imports from     │
     │   scripts entry     │
     │   points)           │
     └──────────┬──────────┘
                │
                ▼
     ┌─────────────────────┐
     │ INFRASTRUCTURE      │
     │ db/ + Drizzle       │
     │ providers/ (LLM,    │
     │   embeddings)       │
     │ telemetry hooks     │
     └─────────────────────┘
```

- **`lib/assistant/**`** owns production RAG behavior.
- **`app/api/assistant/**`** and **`lib/assistant/api/**`** are HTTP adapters only.
- **`scripts/assistant/**`** holds **operational entry points** (and OKF tooling), each a thin wrapper calling `lib/`.
- **Tests** should import **services** from `lib/assistant/**`, not from CLI files.

No DI container — enforce via [application-layering.md](../standards/application-layering.md) (tier 1 + assistant tier 2), shrinking baseline import guard (slice A), negative verification suite, and review.

### Service boundaries (preserve during migration)

**`lib/assistant/generation/`** owns **orchestration** and the **model response contract** (prompt assembly, LLM call, structural + evidence validation, recovery). It must **not** absorb cross-cutting infrastructure used outside generation.

| Concern                         | Home                                                                           | Rationale                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Embeddings                      | **`lib/assistant/providers/embeddings.ts`**                                    | Shared by **ingestion**, **retrieval**, and generation — not a generation-only concern                                                                             |
| LLM chat JSON                   | **`lib/assistant/providers/llm.ts`**                                           | Provider boundary; generation orchestrates calls                                                                                                                   |
| Vector search / ranking         | **`lib/assistant/db/search.ts`**                                               | Already TS; retrieval service surface                                                                                                                              |
| Ingest sync                     | **`lib/assistant/db/ingest-sync.ts`**                                          | Ingestion service surface                                                                                                                                          |
| Evaluation persist              | **`lib/assistant/evaluation/*`**                                               | **Independently callable** — HTTP handler composes `runRagGeneration` + evaluation persist; generation orchestration must not hard-require evaluation side effects |
| Evidence integrity vs structure | **`generation/validate-response.ts`** vs **`generation/structural-schema.ts`** | Structural Zod vs application evidence rules (see §6)                                                                                                              |

Generation may **call** providers and retrieval; evaluation may **import shared types** (e.g. failure classification) from generation modules without living inside the orchestrator.

### Target module layout (illustrative)

Prefer **evolve existing TS** over rename-only moves.

| Target                                          | Responsibility         | Public surface (conceptual)                                                           |
| ----------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------- |
| `lib/assistant/generation/`                     | RAG orchestration      | `runRagGeneration`, config, prompts, recovery pipeline                                |
| `lib/assistant/generation/evidence-packet.ts`   | Assembly               | `assembleEvidencePacket`, modes                                                       |
| `lib/assistant/generation/response-schema.ts`   | Public + model shapes  | `AssistantGenerationResponse`, builders                                               |
| `lib/assistant/generation/validate-response.ts` | **Evidence integrity** | `validateGenerationResponse`, citation rules                                          |
| `lib/assistant/generation/structural-schema.ts` | **Zod structural**     | parse model JSON → typed object                                                       |
| `lib/assistant/generation/recovery.ts`          | Phase 1 recovery       | `resolveValidatedModelResponse`, diagnostics                                          |
| `lib/assistant/providers/llm.ts`                | OpenAI chat JSON       | `requestChatCompletionJson`                                                           |
| `lib/assistant/providers/embeddings.ts`         | OpenAI embeddings      | `embedTexts`, batch helpers                                                           |
| `lib/assistant/db/*`                            | Postgres + pgvector    | **Keep** search, ingest-sync, fetch-parent, rate-limit                                |
| `lib/assistant/evaluation/*`                    | Rows + persist         | **Keep**; remove script imports; **remain independently invocable** from HTTP adapter |
| `lib/assistant/retrieval/unit-schema.ts`        | Derived unit types     | Move from `scripts/retrieval/unit-schema.mjs`                                         |

Retrieval **search/ranking** stays in `lib/assistant/db/search.ts` (already TS). No separate `retrieval/ranking.ts` unless a future split adds clarity.

Ingestion **sync** stays `lib/assistant/db/ingest-sync.ts`; chunking/derive remain under `scripts/assistant/retrieval/` (operator pipeline).

---

## 3. Existing → target mapping

| Current                                                                                                | Target                                                                               | Action                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/assistant/generation/run-generation.mjs`                                                      | `lib/assistant/generation/run-generation.ts`                                         | **Migrate** (port #107 recovery with behavior parity)                                                                                                                                 |
| `prompt-templates.mjs`, `openai-chat.mjs`                                                              | `lib/assistant/generation/prompt.ts`, `providers/llm.ts`                             | **Migrate**                                                                                                                                                                           |
| `response-schema.mjs`                                                                                  | `response-schema.ts` + `structural-schema.ts` (Zod)                                  | **Migrate / split** in `zod-structural`                                                                                                                                               |
| `validate-response.mjs`                                                                                | `validate-response.ts`                                                               | **Migrate**; structural checks delegate to Zod                                                                                                                                        |
| `repair-model-response.mjs`, `recover-generation-response.mjs`                                         | `recovery.ts`                                                                        | **Migrate** after #107 on `main`                                                                                                                                                      |
| `evidence-packet.mjs`, `approved-urls.mjs`, `generation-config.mjs`, `errors.mjs`, telemetry, classify | `lib/assistant/generation/*`                                                         | **Migrate** with orchestration                                                                                                                                                        |
| `embeddings/*.mjs`, `openai-request-headers.mjs`                                                       | `lib/assistant/providers/*`                                                          | **Migrate** in `evaluation-and-supporting`                                                                                                                                            |
| `ingest/vector-format.mjs`, `retrieval/unit-schema.mjs`                                                | `lib/assistant/ingest/vector-format.ts` or `db/` helpers; `retrieval/unit-schema.ts` | **Migrate**                                                                                                                                                                           |
| `lib/assistant/db/search.ts`, `ingest-sync.ts`                                                         | Same TS modules                                                                      | **`evaluation-and-supporting`** — remove tier-1 `scripts/**` imports per §1 inventory                                                                                                 |
| `lib/assistant/evaluation/*`                                                                           | Same                                                                                 | **`generation-services`** rewires `build-record` generation imports; other evaluation modules unchanged in orchestration                                                              |
| `lib/assistant/api/handle-generate-post.ts`                                                            | Same                                                                                 | **`generation-services`** — `lib/assistant/generation/**` + `createPool` from `@/db/client.ts` with explicit `DATABASE_URL` at HTTP call site (not `scripts/assistant/db/client.mjs`) |
| `scripts/assistant/answer.mjs`                                                                         | —                                                                                    | **Retire** (`cli-retirement`)                                                                                                                                                         |
| `scripts/assistant/retrieve.mjs`                                                                       | Thin CLI                                                                             | **Keep**; call `lib` search + embed                                                                                                                                                   |
| `scripts/assistant/ingest.mjs`, `okf/**`, `retrieval/derive-units.mjs`                                 | Operational                                                                          | **Keep** entry points; import TS services where useful                                                                                                                                |
| `scripts/assistant/db/{migrate,verify,baseline}.mjs`                                                   | Plain Node                                                                           | **Keep** `.mjs`                                                                                                                                                                       |
| `generation/eval.mjs`, `retrieve/eval.mjs`                                                             | Test/dev harness                                                                     | **Move** imports to `lib` or keep as test-only utilities; not `package.json` scripts                                                                                                  |

---

## 4. CLI classification

| npm script                                   | Decision              | Rationale                                                                         |
| -------------------------------------------- | --------------------- | --------------------------------------------------------------------------------- |
| `okf:build`                                  | **Keep**              | Corpus construction                                                               |
| `assistant:derive`                           | **Keep**              | Operator derivation                                                               |
| `assistant:ingest`                           | **Keep**              | Production index sync                                                             |
| `assistant:retrieve`                         | **Keep**              | Operator retrieval smoke                                                          |
| `assistant:db:migrate`, `verify`, `baseline` | **Keep** (plain Node) | Operational contract                                                              |
| `assistant:db:generate`, `studio`            | **Keep**              | Drizzle Kit                                                                       |
| `assistant:evaluation:review`, `cleanup`     | **Keep**              | Operator observability                                                            |
| `assistant:answer`                           | **Retire**            | Superseded by API + Vitest (`assistant-generation-*`, `assistant-generation-api`) |

**Retiring `assistant:answer` (with `cli-retirement`):**

- Remove `answer.mjs`, the `assistant:answer` npm script, and docs/env references.
- **Do not** preserve `parseAnswerArgs` (or move it into `lib/`) — it exists only for the retired CLI.
- **Remove tests** that assert the obsolete CLI argument interface; keep coverage by exercising **`runRagGeneration`** (and API tests) for the same behavioral guarantees.
- Retain shared argument-parsing helpers **only** if another **supported** operational CLI still uses them.

---

## 5. TypeScript execution strategy

**Recommendation:** Continue **noEmit TypeScript** consumed by:

1. **Next.js production API** — webpack/turbopack resolves `@/lib/assistant/**/*.ts` (existing).
2. **Vitest** — `@/` paths; primary verification for services.
3. **Operational CLIs that need `@/`** — `node --experimental-strip-types --import ./scripts/assistant/okf/register-tsconfig-paths.mjs` (Node **26.x** per repo `.nvmrc`); same pattern as today for ingest/retrieve/review.

**Do not add** `tsx` or a standalone `tsc` build for assistant services unless a concrete blocker appears.

**Plain-Node DB scripts** stay `.mjs` without path loader — do not force them through `@/db/client.ts` unless migrate/verify contract is updated deliberately.

**Limitations to document:**

- `register-tsconfig-paths.mjs` + strip-types is required for CLI entry points importing `@/lib/**`.
- Operational scripts must not assume Next.js bundling.
- CI uses same Node floor as `package.json` engines.

---

## 6. Zod vs evidence-integrity

| Concern                                                                                                                | Owner                        | Current                                                                                | Target                                                                             |
| ---------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Structural** — JSON shape, enums, required fields, claim array bounds                                                | **Zod** (authoritative)      | Hand-rolled `parseAssistantModelGenerationResponse`, `validateStructuralModelResponse` | `structural-schema.ts`; types inferred via `z.infer`                               |
| **Evidence integrity** — citation IDs ↔ packet, unit_id match, URL allowlist, unsupported claims, abstention semantics | **Application logic**        | `validate-response.mjs` (`validateGenerationResponse`, citation validators)            | Same module in TS; **unchanged rules**                                             |
| **Recovery** — repair, retry order, degradation, token totals                                                          | **Application logic** (#107) | `recover-generation-response.mjs`                                                      | `recovery.ts`; map Zod failures into existing validation taxonomy where applicable |

**Preserve:** structurally valid output is **not** automatically trustworthy; eval and contract tests remain.

**Migration:** Port existing parse/validate behavior test-for-test (`assistant-generation-contract`, `repair`, `recovery`, `eval` fixtures) before deleting handwritten structural parsers.

---

## 7. Phase 1 / PR #107 dependency

| State                                           | Implication for Phase 2                                                              |
| ----------------------------------------------- | ------------------------------------------------------------------------------------ |
| **#107 merged on `main`** (2026-10-30)          | `generation-services` ports recovery from **`main`**; do not reimplement             |
| **`recover-generation-response.mjs` on `main`** | Slice B unblocked; behavior covered by `tests/assistant-generation-recovery.test.ts` |
| **Evaluation fail-open**                        | Already TS; must remain compatible with recovery diagnostics and PostHog fields      |

---

## 8. Drift prevention (first-class)

Repo-wide rules: [application-layering.md](../standards/application-layering.md) (tier 1 + legitimate exceptions). Assistant-specific (tier 2):

| Mechanism                       | Detail                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Shrinking baseline (tier 1)** | Baseline of forbidden edges: `app/` + `lib/` imports that **resolve under `scripts/**`** (syntax-independent). **Trusted non-expansion** vs merge-base `main` **and** **exact correspondence** baseline ↔ computed on every PR ([application-layering.md](../standards/application-layering.md)); shrink baseline in the same PR as import removals |
| **Permanent verifier**          | Slice F → **zero-allowlist** tier 1; verifier **stays** in `npm test` / CI                                                                                                                                                                                                                                                                          |
| **Freeze legacy tree (tier 2)** | After `module-boundaries` merges: no **new files** under `scripts/assistant/generation/**` except deletes or time-boxed re-export shims. **Does not** block growth inside existing legacy files — review + agent discipline until migration retires them (no extra static analysis)                                                                 |
| **npm scripts**                 | No new `assistant:*` orchestration scripts; thin wrappers over `lib/assistant/**` (`assistant:answer` retired in `cli-retirement`)                                                                                                                                                                                                                  |

### Negative verification of guardrails (required)

Guardrails must be **self-tested** in slice A (`tests/application-layering-guard.test.ts` or equivalent):

| Case                                  | Expect                                                                                                                                                |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Prohibited import (tier 1)**        | Synthetic edge (e.g. relative or `@/` specifier resolving to `scripts/**`) not on merge-base baseline → verifier **non-zero exit**                    |
| **Unauthorized baseline expansion**   | PR baseline adds rows vs merge-base without authorization → **rejects**                                                                               |
| **Stale baseline entry**              | Forbidden import removed in sources but baseline row remains → **rejects** (exact correspondence)                                                     |
| **Reintroduced dependency**           | Forbidden import restored while baseline was shrunk on `main` → **rejects** unless handled as new edge vs merge-base (no “grandfather via stale row”) |
| **New legacy orchestration (tier 2)** | New **file** under `scripts/assistant/generation/` not on generation-tree allowlist → **rejects**                                                     |
| **Legitimate ops (positive)**         | Plain-Node DB CLI smoke / `tests/assistant-db-cli.test.ts` still **pass**                                                                             |
| **Legitimate tests (positive)**       | OKF / CLI contract tests importing `scripts/**` still **pass** — tier 1 **ignores `tests/**`**                                                        |

**`architecture-verification`:** Re-run negative suite after allowlist emptied; assert any `lib/assistant/**` import resolving to `scripts/assistant/**` fails (any specifier form).

**Same PR as slice A (one implementation PR):** `AGENTS.md` Application layering subsection (pointer to standard + assistant rule of thumb); doc reconciliation:

- [architecture-direction.md](../../docs/assistant/architecture-direction.md) — phase table, Terra footnote; remove stale Phase 0 / #107 / public-on contradictions
- [overview.md](../../docs/architecture/overview.md) — assistant generation + `/assistant` shipped
- [assistant-database.md](../../docs/assistant/assistant-database.md) — `handle-generate-post` → service (today scripts; target `lib/assistant/generation`)
- [generation-eval-findings.md](../../docs/assistant/generation-eval-findings.md) — sign-off → Phase 4 `operational-acceptance`

Mark **`layering-alignment`** completed in frontmatter in the same PR as **`module-boundaries`**.

---

## 9. Migration invariants (all slices)

- Public API JSON envelope unchanged unless a separate coordinated change is approved.
- Retrieval ranking, filters, and pgvector queries unchanged.
- Prompt text unchanged in migration PRs (copy changes are out of scope).
- Citation and evidence-integrity rules unchanged.
- Phase 1 recovery behavior preserved post-merge.
- Evaluation persistence fail-open unchanged.
- Failure classification and operator diagnostics preserved.
- Drizzle schema and migration history untouched.
- Documented operational commands remain runnable.
- Privacy boundaries (no question/answer text in PostHog) unchanged.

---

## 10. Migration slices (PR sequence)

Dependency order: **A → B → C → D → D₂ → E → F → plan-closure** (D = `zod-structural`, D₂ = `generation-strict-typing`).

## Slice — module-boundaries

**Recommended authority:** Open PR only

**Rationale:**

- Establishes **proactive** tier-1 repo-wide enforcement and tier-2 assistant checks **before** large migration moves.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:**

1. Document dependency rules (this plan §2–3; [application-layering.md](../standards/application-layering.md)).
2. **Inventory** every production import from `app/**` and `lib/**` that resolves under `scripts/**` (seed from §1 table; capture specifier + resolved path). Classify CLI entry vs shared implementation; **every edge must map to an owning migration slice** (no orphan baseline rows).
3. **Tier 1:** baseline + verifier — prefer **ESLint** `import/no-restricted-paths` or a **TypeScript**-friendly resolver/AST check under `npm run typecheck` / `npm test`. A plain `.mjs` line scanner is optional. Wired through CI; **syntax-independent** detection; **merge-base non-expansion** + **exact baseline ↔ computed correspondence** per [application-layering.md](../standards/application-layering.md).
4. **Tier 2:** generation-tree inventory / **new-file** freeze under `scripts/assistant/generation/**` (existing files: migration review, not new static analysis).
5. **Negative verification suite** (§8); positive controls for DB CLI and `tests/**` imports.
6. **`AGENTS.md`** + doc reconciliation (§8); mark **`layering-alignment`** completed in frontmatter.

| Stage      | Enforcement                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| Slice A    | Tier 1 + tier 2 active; baseline inventory; negative suite green                                        |
| Slices B–E | Migrate modules; **shrink** tier-1 baseline each PR (baseline must match computed edges exactly)        |
| Slice F    | **Zero-allowlist** tier 1; verifier **permanent**; no `app/` / `lib/` imports resolving to `scripts/**` |

**Implementation preference:** lightweight static check or ESLint — **not** a dependency-analysis framework.

**Acceptance:** Guard runs in CI with both baseline checks; negative suite covers stale entries and reintroduced edges; generation-tree freeze enforced; docs + AGENTS updated; inventory counts in PR description.

**Verification:** `npm test` (including negative guard cases); document baseline edge count and CLI entry vs shared impl counts.

---

## Slice — layering-alignment

**Recommended authority:** Open PR only

**Rationale:**

- Doc and `AGENTS.md` accuracy prevent agent-driven drift during migration; **same PR** as `module-boundaries`.

**Agent instruction:** Do not merge. Complete in the **same implementation PR** as `module-boundaries` — do not open a separate PR.

**Goal:** `AGENTS.md` Application layering subsection; doc reconciliation per §8 Drift prevention.

**Acceptance:** §8 doc list updated; mark **`layering-alignment`** and **`module-boundaries`** completed in frontmatter together.

**Verification:** Same as `module-boundaries`.

---

## Slice — generation-services

**Recommended authority:** Open PR only

**Rationale:**

- Fixes the primary architectural inversion (API → scripts generation).

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `module-boundaries` merged; **PR #107 merged to `main`**.

**Goal:** Move `runRagGeneration` and **generation-scoped** dependencies to `lib/assistant/generation/**` (not embeddings — those belong in `providers/` per §2). Port **Terra** request defaults from merged `main`. Rewire **all §1 production edges owned by this slice** (`handle-generate-post`, `api/errors`, `citation-display`, `public-envelope`, `evaluation/build-record`): generation modules from `lib/assistant/generation/**`; **`createPool` from `@/db/client.ts`** (remove `scripts/assistant/db/client.mjs` from the HTTP path). At the HTTP call site, pass **`DATABASE_URL` explicitly** to `createPool(connectionString)` — do not rely on scripts `loadEnvFiles()` / `getDatabaseUrl()` side effects inside `client.mjs` (same contract as [`db/client.ts`](../../db/client.ts)). Other `lib/**` rows in §1 (`ingest-sync`, `search`) remain on `scripts/**` until **`evaluation-and-supporting`**. No `lib/` or `app/` imports resolving under `scripts/**` for rows assigned to **`generation-services`** in the inventory table. **Shrink** tier-1 baseline by those edges in the **same PR** (exact correspondence).

**Acceptance:** `npm run build`; `assistant-generation-*` + API tests pass; behavior parity with pre-migration + #107 recovery; tier-1 baseline rows for this slice removed and match computed edges.

**Verification:** `npm test -- tests/assistant-generation-*.ts tests/assistant-generation-api.test.ts`; `npm run build`.

**Rollback:** Revert PR; restore script imports.

---

## Slice — zod-structural

**Recommended authority:** Open PR only

**Rationale:**

- Single authoritative structural validator reduces drift between types and runtime checks.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `generation-services` merged.

**Goal:** Add `zod` dependency; implement **declarative** structural schemas (field-level constraints + independent abstention semantics); wire into parse/recovery path; keep evidence-integrity in `validate-response.ts`; derive structural types from schemas; fully type structural schema and validation modules (no suppression directives).

**Acceptance:** Contract, repair, recovery, eval **and structural characterization** tests pass; no duplicate structural validation frameworks; declarative Zod ownership of model JSON; schema-derived structural types; legacy structural error strings, ordering, abstention semantics, and recovery taxonomy preserved; structural schema / validation modules pass `ban-ts-comment` enforcement and `npm run typecheck`.

**Verification:** `npm test` (generation contract/recovery/repair/eval + `assistant-generation-structural-schema`); `npm run typecheck`.

**Scope split:** Remaining `@ts-nocheck` on other generation-services ports (~150 unrelated strict errors) moves to **`generation-strict-typing`** — not a reduction in Phase 2 commitment.

---

## Slice — generation-strict-typing

**Recommended authority:** Open PR only

**Rationale:**

- Completes strict typing for the generation-services port surface without coupling it to structural schema ownership.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `zod-structural` merged.

**Goal:** Reconcile and enumerate every remaining `@ts-nocheck` in generation-services ports (`lib/assistant/generation/**` except structural/validation modules already typed, `lib/assistant/providers/**`, `lib/assistant/env/{load-env,database-url}.ts`); remove suppressions and the temporary `eslint.config.mjs` `ban-ts-comment` override for those paths; establish typed boundaries for provider, retrieval, database, and orchestration dependencies without broad `any`, unchecked assertions, or replacement suppressions.

**Acceptance:** Inventory documented in PR; zero `@ts-nocheck` / `@ts-expect-error` in scope; generation, recovery, repair, and eval behaviour unchanged; `npm run typecheck`, `npm run lint`, `npm run format:check`, full `npm test`, `npm run build`, and application-layering guards pass.

**Verification:** Same as acceptance.

---

## Slice — evaluation-and-supporting

**Recommended authority:** Open PR only

**Rationale:**

- Clears remaining `lib/**` → `scripts/**` imports for embeddings, vector format, and evaluation typing.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `generation-services` merged; prefer after **`generation-strict-typing`** when provider modules are strictly typed.

**Goal:** **`generation-services` already added `lib/assistant/providers/` and `lib/assistant/env/`** (brought forward for tier-1 non-expansion). This slice **does not re-implement** those modules — it **rewires** `db/ingest-sync.ts` and `db/search.ts` to import from `lib/`, **thin-re-exports** `scripts/assistant/embeddings/**` and `openai-request-headers.mjs` from `lib/` for plain-Node CLIs, and migrates remaining shared types (`unit-schema`, vector format) per §1. **Evaluation modules stay independently callable.** Clear the **six** remaining tier-1 baseline rows (`ingest-sync` + `search` → scripts). **Shrink** baseline in the **same PR** (exact correspondence).

**Note:** Strict typing for `lib/assistant/providers/**` belongs to **`generation-strict-typing`**, not this slice.

**Acceptance:** Ingest/retrieve/evaluation tests pass; no production imports from generation scripts.

**Verification:** `npm test` (assistant-ingest, assistant-retrieve, assistant-evaluation, embeddings).

---

## Slice — cli-retirement

**Recommended authority:** Open PR only

**Rationale:**

- Removes superseded interactive workflows; reduces confusion with production API.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `generation-services` merged; tests no longer depend on `assistant:answer` or `parseAnswerArgs`.

**Goal:** Remove `assistant:answer`, `answer.mjs`, and CLI-specific tests; update docs; keep operational commands; thin `retrieve`/`ingest`/`evaluation` CLIs calling `lib/`. **Shrink** import baseline.

**Acceptance:** `package.json` has no `assistant:answer`; docs updated; CI green.

**Verification:** `npm test`; grep for removed command.

---

## Slice — architecture-verification

**Recommended authority:** Open PR only

**Rationale:**

- Confirms the target architecture is enforced before plan closure.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** Prior slices merged.

**Goal:** Final audit — transition tier 1 to **permanent zero-allowlist** deny (`app/` + `lib/` imports resolving to `scripts/**`); confirm §1 **production tier-1 edges** inventory is empty; **keep** verifier in CI; re-run negative verification suite including post-migration deny case; update `docs/assistant/architecture-direction.md` **current implementation** table to TS-first `lib/assistant/generation`; remove obsolete shims when unused.

**Acceptance:** [Phase 2 exit criteria](#phase-2-exit-criteria) met.

**Verification:** `npm run lint`, `typecheck`, `test`, `build`; negative guard suite; manual note on operational CLI smoke paths.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Archives completed Phase 2 plan per planning standards.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `architecture-verification` merged.

**Goal:** `# Shipped` note; archive to `.cursor/plans/archive/`; roadmap Phase 2 complete.

**Acceptance:** Plan validator passes; roadmap updated.

**Verification:** `validate:plans` on archived file if applicable.

---

## Phase 2 exit criteria

Phase 2 is **complete** when:

1. Production generation orchestration is **TypeScript** under `lib/assistant/generation/`.
2. Production RAG services live **outside** CLI entry points; HTTP adapters call `lib/` only.
3. **Zod** is authoritative for **structural** model JSON validation.
4. **Evidence-integrity** validation remains separate and unchanged in intent.
5. **Phase 1 recovery** behavior is preserved on `main`.
6. **`assistant:answer`** and other superseded interactive CLIs are **removed**.
7. **Operational** commands (`ingest`, `retrieve`, `okf:build`, `derive`, DB ops, evaluation review/cleanup) remain functional.
8. Retrieval, ranking, evaluation persist, and public API contracts preserved.
9. `npm run lint`, `typecheck`, `test`, `build` pass.
10. **Proactive tier 1:** zero `app/` + `lib/` imports resolving to `scripts/**`; verifier **permanent** in CI (empty allowlist); detection covers relative/re-export forms per standard.
11. **Tier 2:** no legacy orchestration **files** under `scripts/assistant/generation/` (migration complete); new-file freeze satisfied for migration window.
12. **Negative verification suite** in CI (prohibited import, merge-base expansion rejection, **stale baseline**, **reintroduced dependency**, new generation **file** path cases).
13. `AGENTS.md` + assistant docs aligned; [application-layering.md](../standards/application-layering.md) cited in architecture docs.

---

## Risks and rollback

| Risk                                  | Mitigation                                                                                                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Large generation move breaks API      | Slice B only; exhaustive generation test suite; feature flag not required — revert PR                                                                      |
| #107 merge conflicts with migration   | Start slice B from latest `main` after #107; do not parallel reimplement recovery                                                                          |
| Zod changes error messages / taxonomy | Golden tests; map Zod issues to existing codes for API/telemetry                                                                                           |
| CLI strip-types regressions           | Keep plain-Node DB scripts untouched; test operational scripts in PR E                                                                                     |
| Accidental prompt/retrieval change    | Migration invariants; separate PRs for quality experiments                                                                                                 |
| Drift during migration pause          | Tier 1 + tier 2 land in slice A before generation-services; trusted baseline + new-file freeze; review existing generation `.mjs` for orchestration growth |
| Baseline widened in same PR as code   | Merge-base non-expansion + exact correspondence; negative tests for expansion, stale rows, reintroduced imports                                            |
| Stale allowlist after migration slice | Import removed without matching baseline shrink in same PR → CI fails correspondence check                                                                 |

---

## Recommended execution authority

| Slice                     | Recommended authority | Agent instruction                                           |
| ------------------------- | --------------------- | ----------------------------------------------------------- |
| module-boundaries         | Open PR only          | Do not merge. Stop after opening the PR.                    |
| layering-alignment        | Open PR only          | Do not merge. Complete in **same PR** as module-boundaries. |
| generation-services       | Open PR only          | Do not merge. Stop after opening the PR.                    |
| zod-structural            | Open PR only          | Do not merge. Stop after opening the PR.                    |
| generation-strict-typing  | Open PR only          | Do not merge. Stop after opening the PR.                    |
| evaluation-and-supporting | Open PR only          | Do not merge. Stop after opening the PR.                    |
| cli-retirement            | Open PR only          | Do not merge. Stop after opening the PR.                    |
| architecture-verification | Open PR only          | Do not merge. Stop after opening the PR.                    |
| plan-closure              | Open PR only          | Do not merge. Stop after opening the PR.                    |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

## Repository topology (default)

Each slice: fresh branch from `origin/main`; PR base **`main`**; diff only that slice.

---

## Agent prompts (copy/paste for Cursor)

### module-boundaries

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Implement slices module-boundaries and layering-alignment in one PR. Do not start generation-services.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: tier-1 repo-wide rule (syntax-independent resolution to scripts/**; merge-base non-expansion + exact baseline ↔ computed correspondence); tier-2 new-file generation-tree freeze; negative verification suite (§8, including stale baseline + reintroduced dependency); AGENTS.md + doc reconciliation (§8). Prefer TypeScript or ESLint for the verifier. Mark module-boundaries and layering-alignment completed in plan frontmatter in this PR.

Verification: npm test (negative guard cases + positive controls); document baseline edge count and inventory (CLI entry vs shared impl).
```

### layering-alignment

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Complete layering-alignment in the same PR as module-boundaries (do not open a separate PR). Do not start generation-services.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: same branch as module-boundaries; PR base must be main.

Deliverables: AGENTS.md subsection + doc reconciliation per §8. Mark layering-alignment and module-boundaries completed in plan frontmatter.

Verification: same as module-boundaries.
```

### generation-services

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Implement slice generation-services only. Prerequisites: module-boundaries merged; PR #107 merged to main. Do not start zod-structural.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: lib/assistant/generation/* with runRagGeneration; rewire only §1 rows owned by generation-services (HTTP handler + api/* + build-record generation imports); createPool from @/db/client.ts with explicit DATABASE_URL at call site; port Phase 1 recovery and Terra from merged main. Other lib/db rows stay on scripts until evaluation-and-supporting. Production-path tests for generation/API import from lib; other tests may still import scripts. Shrink tier-1 baseline for removed edges in same PR. Mark generation-services completed in plan frontmatter in this PR.

Verification: npm test (assistant-generation-*); npm run build.
```

### zod-structural

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Implement slice zod-structural only. Prerequisite: generation-services merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: declarative Zod structural schemas (field-level constraints; independent abstention semantics); schema-derived types; legacy structural/recovery parity with characterization tests; fully typed structural schema and validation modules (no @ts-nocheck). Do not start generation-strict-typing. Mark zod-structural completed in plan frontmatter in this PR.

Verification: npm test (assistant-generation-contract, recovery, repair, eval, assistant-generation-structural-schema); npm run typecheck.
```

### generation-strict-typing

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Implement slice generation-strict-typing only. Prerequisite: zod-structural merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: enumerate remaining @ts-nocheck inventory; remove all suppressions from generation-services ports (lib/assistant/generation except already-typed structural modules, lib/assistant/providers/**, lib/assistant/env/{load-env,database-url}.ts); remove eslint ban-ts-comment override for those paths; typed provider/DB/orchestration boundaries without broad any or replacement suppressions; preserve generation/recovery/repair/eval behaviour. Mark generation-strict-typing completed in plan frontmatter in this PR.

Verification: npm run typecheck; npm run lint; npm run format:check; npm test; npm run build; application-layering guards.
```

### evaluation-and-supporting

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Implement slice evaluation-and-supporting only. Prerequisite: generation-services merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: rewire ingest-sync and search to lib/; thin-re-export scripts embeddings/headers from lib/providers (do not duplicate provider implementations); migrate unit-schema and vector-format; shrink tier-1 baseline from six rows to zero for this slice's inventory. Mark evaluation-and-supporting completed in plan frontmatter in this PR.

Verification: npm test (assistant-ingest, assistant-retrieve, assistant-evaluation, embeddings).
```

### cli-retirement

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Implement slice cli-retirement only. Prerequisite: generation-services merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: remove assistant:answer and parseAnswerArgs; drop CLI-specific tests; update docs; keep operational commands. Mark cli-retirement completed in plan frontmatter in this PR.

Verification: npm test; grep for assistant:answer and parseAnswerArgs.
```

### architecture-verification

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Implement slice architecture-verification only. Prerequisites: prior slices merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: permanent zero-allowlist tier 1 (verifier stays); re-run full negative suite (stale baseline, reintroduced import, merge-base expansion); confirm §1 inventory empty; docs/assistant architecture updates (TS-first generation); shim cleanup. Mark architecture-verification completed in plan frontmatter in this PR.

Verification: npm run lint, typecheck, test, build.
```

### plan-closure

```text
@.cursor/plans/2026-10-30-assistant-02-typescript-consolidation.plan.md

Execute only plan-closure after architecture-verification merges.

Authority: Open PR only — docs-only; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: # Shipped note; archive plan; roadmap Phase 2 complete. Mark plan-closure completed.

Verification: plan-validator passes on this plan file.
```
