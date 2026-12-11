# Cross-repository corpus — retrieval eval findings

**Slice:** `retrieval-eval-expansion` ([archived plan](../../.cursor/plans/archive/2026-10-08-assistant-cross-repository-corpus.plan.md))

**Prerequisite:** Cross-repo OKF producers merged (`career-inventory-producer`, `marketplace-public-docs`, `savepoints-public-notes`, `codenames-engineering-docs`) and structure-aware corpus re-ingested on the assistant `DATABASE_URL`.

> **Current readiness (supersedes 2026-10-08 for acceptance):** Operator assessment, Phase 4 **O6**, and post-curation workflow must use **[Post-ingest observation (2026-12-11)](#post-ingest-observation-2026-12-11)**. The **[2026-10-08](#operational-acceptance-2026-10-08)** section below is **historical evidence** only (index state at cross-repo expansion acceptance).

### Retrieval eval metrics (definitions)

Command: `npm run test -- tests/assistant-retrieval-eval.test.ts` (requires `DATABASE_URL` + `OPENAI_API_KEY`).

| Metric                        | Meaning                                                                                                                                                                             | O6 reopen gate?                                                                                                                                                                                                                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scored positives (x/12)**   | Pass/fail per `kind: positive` row in [`eval-cases.json`](../../tests/fixtures/assistant-retrieval/eval-cases.json) (`evaluateRetrievalCase` in integration `it(\`eval case: …\`)`) | **Yes** — requires **12/12**, **or** owner-approved documented exception for **`agent-memory-corpus-gap` only** (11/12 with that single id) per [roadmap O6](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression) |
| **Baseline regression (6/6)** | `BASELINE_POSITIVE_IDS` batch in `assistant-retrieval-eval.test.ts`                                                                                                                 | **Yes** — must remain **6/6**                                                                                                                                                                                                                                                    |
| **Vitest pass ratio (y/25)**  | Count of passing `it()` blocks in the whole file (helpers + integration, including non-fixture tests)                                                                               | **No** — informational/diagnostic only; **not** an alternative O6 criterion. **23/25** means an extra failing test beyond the grandfathered `agent-memory-corpus-gap` case and requires explicit review                                                                          |

Diagnostics (`negative_inspection`, etc.) log observations only — not scored for O6.

## Operational acceptance (2026-10-08)

_Historical snapshot — cross-repo expansion acceptance. Superseded for current readiness by [§ Post-ingest observation (2026-12-11)](#post-ingest-observation-2026-12-11)._

Command: `npm run test -- tests/assistant-retrieval-eval.test.ts`

| Result                  | Detail                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Vitest                  | All tests passed (helpers + integration when `DATABASE_URL` and `OPENAI_API_KEY` set)                                           |
| **Baseline regression** | **6/6** pre-expansion positives (`BASELINE_POSITIVE_IDS` in `assistant-retrieval-eval.test.ts`; fixture list must match) passed |
| **Scored positives**    | **12/12** `kind: positive` cases passed on the cross-repo expanded index                                                        |
| **Diagnostics**         | **1** case: `nuclear-reactor-negative-inspection` (`negative_inspection`) — observations logged only                            |

Fixtures: [`tests/fixtures/assistant-retrieval/eval-cases.json`](../../tests/fixtures/assistant-retrieval/eval-cases.json)

### Reclassified case: `agent-memory-corpus-gap`

Previously `corpus_gap` (no Savepoints OKF in corpus). After `savepoints-public-notes` indexing, reclassified to **`positive`** with parents `tooling/savepoints-architecture-direction` and `career/savepoints-durable-capture`.

**Corpus presence vs default top-K:** This case proves Savepoints OKF is **indexable and retrievable** for an agent-memory phrasing — not that a default top-5 (or chat-sized) retrieval would surface it. On the ingested index, agent-portability writing still dominates ranks 1–9; `tooling/savepoints-architecture-direction` first appears at **parent rank 10** (cosine distance ~0.63). The fixture uses `top_k: 10` and `min_parent_rank: 10` accordingly. **Known limitation:** ranking improvements for this question belong to a later phase; do not treat a pass here as reliable agent-memory Q&A at production `top_k`.

### New positive cases (cross-repo coverage)

| Case id                         | Parent match (first expected in top-K)               | Notes                                                                                                                               |
| ------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `admin-hub-experimentation`     | `career/admin-hub-experimentation` @ rank 1          | `about/atlassian-swe-2024` @ rank 5                                                                                                 |
| `cross-flow-attribution-depth`  | `career/cross-flow-experiment-measurement` @ rank 2  | `portfolio/experiment-measurement-b01-attribution` @ rank 1 (related portfolio block; career fact still within `min_parent_rank` 5) |
| `cursor-team-marketplace`       | `tooling/cursor-team-marketplace-overview` @ rank 1  |                                                                                                                                     |
| `savepoints-architecture`       | `tooling/savepoints-architecture-direction` @ rank 1 |                                                                                                                                     |
| `codenames-validation-pipeline` | `repo/codenames-ai-validation-flow` @ rank 2         | `portfolio/codenames-ai-case` @ rank 1 (product case; validation repo doc within rank 5)                                            |

### Diagnostic: `nuclear-reactor-negative-inspection`

Unchanged. Harness logs top-K distances and titles for manual review; **not** a pass/fail gate. Compare against positive baselines via the integration test’s distance comparison log.

## Post-ingest observation (2026-12-11)

After post–[PR #168](https://github.com/mastermichaelt/portfolio/pull/168) operator `assistant:ingest` (production index **314** units; prior **2026-10-08** run ~**262** units):

| Metric                         | Result                                                                                                                                                                              |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scored positives (O6)**      | **11/12** — sole failing id **`agent-memory-corpus-gap`** (`missing_parent_context` in top-10); all other `kind: positive` cases pass                                               |
| **Baseline regression**        | **6/6** (`BASELINE_POSITIVE_IDS`)                                                                                                                                                   |
| **Vitest (informational)**     | **24/25** `it()` passed — failure is `eval case: agent-memory-corpus-gap` only; **not** the O6 gate metric (see [definitions](#retrieval-eval-metrics-definitions))                 |
| `agent-memory-corpus-gap`      | **Fail** — `tooling/savepoints-architecture-direction` first in **top-50 at rank 20** (was **rank 10** at 2026-10-08 acceptance); `career/savepoints-durable-capture` not in top-50 |
| Savepoints index rows          | Unchanged embeddings on ingest (`skip unchanged`)                                                                                                                                   |
| `savepoints-architecture` case | Still **pass** (explicit Savepoints wording)                                                                                                                                        |
| Cloud Agent smoke queries      | **#168** article ranks highly; same-article chunk concentration in top-K                                                                                                            |

**Interpretation:** Corpus competition under flat cosine top-K after catch-up ingest — not Savepoints mis-indexing. Planning reconciliation: [roadmap Retrieval regression (2026-12-11)](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md#retrieval-regression-reconciliation-2026-12-11). **Owner-approved O5–O7** (operator, 2026-12-11; policy in [roadmap](../../.cursor/plans/2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression) and [04 production reopening](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression) — open [PR #169](https://github.com/mastermichaelt/portfolio/pull/169) pending merge): O5 does not block Phase 3; O6 keys off **scored positives (12/12 or documented `agent-memory-corpus-gap` exception only)** — not Vitest **y/25**; O7 places bounded retrieval experiment in Phase 5 after reopen. **Do not** change fixtures or thresholds without recorded regression analysis — keep this failure visible until mitigation ships. **Post-curation** `okf:build` → ingest → retrieval-eval → smoke remains ongoing operator workflow.

## Regression policy

Do not weaken `expected_parent_concepts`, `min_parent_rank`, or `require_specificity` on baseline or new positives without recording parent-rank diagnostics here (or in PR rationale). Expanded corpus increases top-K competition — optional `optional_unit_miss` on `developer-infrastructure` remains non-blocking.

## Related

- [corpus-coverage-expansion.md § Operational acceptance](./corpus-coverage-expansion.md#operational-acceptance) — pre-cross-repo baseline (6 scored positives + 2 diagnostics)
- [vector-retrieval-experiment.md](./vector-retrieval-experiment.md) — harness vocabulary and historical reference run
- [rag-generation-direction.md](./rag-generation-direction.md) § Field report follow-ons — direction only; this doc retains **observed** ranks and distances
