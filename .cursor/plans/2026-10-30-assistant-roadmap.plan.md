---
name: Assistant development roadmap
overview: Authoritative orchestration plan for the assistant initiative (phases 0–5). Child numbered plans hold implementation detail; historical milestones archived with transferred obligations.
todos:
  - id: phase-execution
    content: "Implementation in child plans (phases 0–4); Phase 1 = 01-quality-observability + PR #107; no parent implementation slices"
    status: cancelled
  - id: plan-closure
    content: "Docs-only PR when phases 0–4 complete (incl. 04 plan-closure docs/assistant consolidation) and Phase 5 ongoing — archive roadmap and update references"
    status: pending
isProject: false
---

# Assistant development roadmap

**Role:** **Parent orchestration plan** for the portfolio assistant initiative. Single source of truth for **execution order**, **phase status**, **dependencies**, and **entry/exit gates**. Child plans are independently executable; historical plans in `archive/` are **not** active execution authorities.

**Created:** 2026-10-30 (filename date = plan authorship, not last edit).

**Reconciliation date:** 2026-12-16 — fail-closed public access ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182)), protected Preview live-generation smoke, **Phase 3.1** revised for **[assistant-ui](https://github.com/assistant-ui/assistant-ui)** adoption (MIT `@assistant-ui/react`, existing generate API). Prior orchestration **2026-12-11** — retrieval regression ([PR #169](https://github.com/mastermichaelt/portfolio/pull/169)); baseline **2026-12-09** — `f0c01199` ([PR #166](https://github.com/mastermichaelt/portfolio/pull/166)).

**Current phase:** **Phase 3.1 — Conversational UX refinement** (**active** — [03-1 plan](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md)). Phase 3 **complete** (2026-12-16 — [03 archived](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#shipped)). Phases **0–3 complete**. **Do not reopen Phase 2 or Phase 3.** Off-roadmap **[Terra migration](./archive/2026-11-26-assistant-gpt-5-6-terra-migration.plan.md)** on `main` ([PR #145](https://github.com/mastermichaelt/portfolio/pull/145)).

**Public generation:** Fail-closed gate on `main` ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182), [maintenance-mode.md](../../docs/assistant/maintenance-mode.md)) — only explicit `ASSISTANT_PUBLIC_ENABLED=true` enables nav, `/assistant`, and API. **Production policy (O2):** keep `ASSISTANT_PUBLIC_ENABLED=false` on **production** until Phase 4 **pre-reopen readiness** is recorded and explicit operator re-enable; **`operational-acceptance` slice `completed`** only after **post-enable** production verification ([04 two-part model](./2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record)). Local and **protected Preview** set `true` for verification ([assistant-database.md § Hosted environments](../../docs/assistant/assistant-database.md#hosted-environments-vercel-preview-and-production)).

## Child implementation plans

| Phase | Child plan                                                                                                                             | PR / other                                                                                                                                                                                                                                            |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | [archive/2026-10-30-assistant-00-maintenance-mode.plan.md](./archive/2026-10-30-assistant-00-maintenance-mode.plan.md)                 | [PR #109](https://github.com/mastermichaelt/portfolio/pull/109) merged 2026-10-30                                                                                                                                                                     |
| 1     | [archive/2026-10-29-assistant-01-quality-observability.plan.md](./archive/2026-10-29-assistant-01-quality-observability.plan.md)       | [PR #107](https://github.com/mastermichaelt/portfolio/pull/107) merged 2026-10-30                                                                                                                                                                     |
| 2     | [archive/2026-10-30-assistant-02-typescript-consolidation.plan.md](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md) | Implementation [PR #159](https://github.com/mastermichaelt/portfolio/pull/159)–[#165](https://github.com/mastermichaelt/portfolio/pull/165); docs archive [PR #166](https://github.com/mastermichaelt/portfolio/pull/166) (2026-12-09)                |
| 3     | [archive/2026-10-29-assistant-03-conversational-ui.plan.md](./archive/2026-10-29-assistant-03-conversational-ui.plan.md)               | UI [PR #104](https://github.com/mastermichaelt/portfolio/pull/104); fail-closed nav [PR #182](https://github.com/mastermichaelt/portfolio/pull/182); verification [PR #184](https://github.com/mastermichaelt/portfolio/pull/184); archive 2026-12-16 |
| 3.1   | [2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md)     | **Active** — runtime adoption ([PR #188](https://github.com/mastermichaelt/portfolio/pull/188)) → `conversational-layout` → Playwright O3 → Preview acceptance                                                                                        |
| 4     | [2026-10-30-assistant-04-production-reopening.plan.md](./2026-10-30-assistant-04-production-reopening.plan.md)                         | Queued after Phases **3 + 3.1** milestones                                                                                                                                                                                                            |
| 5     | —                                                                                                                                      | Ongoing iteration (see Phase 5); ops runbook [evaluation-observability.md](../../docs/assistant/evaluation-observability.md)                                                                                                                          |

**Shipped off-roadmap (does not advance phase number):** [archive/2026-11-26-assistant-gpt-5-6-terra-migration.plan.md](./archive/2026-11-26-assistant-gpt-5-6-terra-migration.plan.md) — generation default `gpt-5.6-terra` on `main`; consolidation target Phase 2.

```text
Assistant Roadmap
│
├── Phase 0 — Maintenance Mode (shipped)
│   └── archive/2026-10-30-assistant-00-maintenance-mode.plan.md
│
├── Phase 1 — Reliability & Observability (shipped)
│   └── archive/2026-10-29-assistant-01-quality-observability.plan.md
│       └── PR #107 — Generation Recovery (merged)
│
├── Phase 2 — TypeScript consolidation & layering enforcement (shipped)
│   └── archive/2026-10-30-assistant-02-typescript-consolidation.plan.md
│
├── Phase 3 — Conversational UI verification (shipped)
│   └── archive/2026-10-29-assistant-03-conversational-ui.plan.md
│
├── Phase 3.1 — Conversational UX refinement
│   └── 2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md
│
├── Phase 4 — Production Reopening
│   └── 2026-10-30-assistant-04-production-reopening.plan.md
│
└── Phase 5 — Quality Iteration
    └── Ongoing, evidence-driven work
```

## Archived predecessors (historical only)

| Plan                                                                                                                           | Implementation                                   | Outstanding work owner                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| [archive/2026-10-08-assistant-grounded-rag-generation.plan.md](./archive/2026-10-08-assistant-grounded-rag-generation.plan.md) | **Shipped** (RAG API, UI, Drizzle, eval harness) | Phase 4 — [04-production-reopening](./2026-10-30-assistant-04-production-reopening.plan.md)                        |
| [archive/2026-10-30-assistant-00-maintenance-mode.plan.md](./archive/2026-10-30-assistant-00-maintenance-mode.plan.md)         | **Shipped** (public maintenance gate, PR #109)   | Phase 4 — operator re-enable via [04-production-reopening](./2026-10-30-assistant-04-production-reopening.plan.md) |

**Quality observability (2026-10-29):** Implementation shipped on `main`. Plan archived 2026-10-30 as Phase 1 child [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md). Production verification obligations remain Phase 4 (unchanged).

**Closure transfer date (grounded RAG):** 2026-10-30. Transferred todos on archived grounded plan were **not** marked completed.

---

## Historical obligation migration (summary)

| Original plan            | Original task                                                       | Disposition            | Successor                                                                                                 | Status       |
| ------------------------ | ------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------- | ------------ |
| Maintenance mode         | `maintenance-mode` + `plan-closure`                                 | **Complete** on `main` | —                                                                                                         | Done         |
| Grounded RAG             | All implementation slices (`generation-contract` … `generation-ui`) | **Complete** on `main` | —                                                                                                         | Done         |
| Grounded RAG             | `operational-acceptance`                                            | **Transferred**        | Phase 4 `operational-acceptance`                                                                          | Pending      |
| Grounded RAG             | `plan-closure` (docs + archive)                                     | **Transferred**        | Phase 4 `plan-closure` (docs); plan archive **done** 2026-10-30                                           | Docs pending |
| Quality observability    | `quality-observability`                                             | **Complete** on `main` | [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md)       | Done         |
| Quality observability    | `generation-recovery-pr107`                                         | **Complete** on `main` | [PR #107](https://github.com/mastermichaelt/portfolio/pull/107) merged 2026-10-30                         | Done         |
| Quality observability    | `plan-closure` (milestone archive)                                  | **Complete**           | [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md)       | Done         |
| Quality observability    | Plan archived 2026-10-30                                            | **Archived**           | Phase 1 child in `archive/`                                                                               | Done         |
| TypeScript consolidation | `plan-closure` (milestone archive)                                  | **Complete**           | [archive/02-typescript-consolidation](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md) | Done         |
| Quality observability    | Production eval verification                                        | **Transferred**        | Phase 4 observability checklist                                                                           | Pending      |
| Quality observability    | Follow-ups (composer polish, visitor feedback)                      | **Deferred**           | Phase 5                                                                                                   | Deferred     |

Detail and acceptance criteria: [04-production-reopening — Transferred obligations](./2026-10-30-assistant-04-production-reopening.plan.md#transferred-obligations-historical-plans).

---

## Current state (repository evidence)

| Area                     | Evidence on `main`                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RAG generation service   | `lib/assistant/generation/**`, API `lib/assistant/api/handle-generate-post.ts`, route `app/api/assistant/generate/route.ts`; thin `scripts/assistant/generation/{eval,run-generation,openai-chat}.mjs` for plain-Node tooling                                                                                                                                                                                                                |
| Public maintenance gate  | `ASSISTANT_PUBLIC_ENABLED`, [maintenance-mode.md](../../docs/assistant/maintenance-mode.md) — merged [PR #109](https://github.com/mastermichaelt/portfolio/pull/109)                                                                                                                                                                                                                                                                         |
| Visitor UI               | `/assistant` + `AssistantExperience` (conversational transcript shipped)                                                                                                                                                                                                                                                                                                                                                                     |
| Drizzle / pgvector       | `db/schema.ts`, `drizzle/`, `lib/assistant/db/*`, operator `assistant:db:*`                                                                                                                                                                                                                                                                                                                                                                  |
| Ingest / retrieve ops    | `assistant:ingest`, `assistant:retrieve`, `okf:build`, `assistant:derive` — **2026-12-11:** production index **314** units (`bundle_sha256` `5cd59ebb…`); prior operator ingest **2026-10-08** (~**262** units); retrieval-eval **11/12** scored positives + **6/6** baseline (Vitest **24/25** informational only — [metric definitions](../../docs/assistant/cross-repository-corpus-eval-findings.md#retrieval-eval-metrics-definitions)) |
| Evaluation observability | `assistant_generation_evaluations`, `lib/assistant/evaluation/*`, review/cleanup CLIs                                                                                                                                                                                                                                                                                                                                                        |
| Tests                    | 31 `tests/assistant-*.test.ts` (~9k LOC); Playwright `e2e/` has **no** `/assistant` spec ([Playwright assessment](#playwright-coverage-phases-35))                                                                                                                                                                                                                                                                                           |
| Generation model         | `gpt-5.6-terra` default on `main` (Terra migration [PR #145](https://github.com/mastermichaelt/portfolio/pull/145))                                                                                                                                                                                                                                                                                                                          |
| Layering enforcement     | [application-layering.md](../standards/application-layering.md) — tier 1 permanent deny (empty baseline), tier 2 generation-tree allowlist, negative guard tests in CI                                                                                                                                                                                                                                                                       |

**Architecture docs:** Phase 2 steady state in [architecture-direction.md](../../docs/assistant/architecture-direction.md) and [archive/02-typescript-consolidation](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md). Phases 3–5 orchestration reconciled in [PR #167](https://github.com/mastermichaelt/portfolio/pull/167) and retrieval policy in merged [PR #169](https://github.com/mastermichaelt/portfolio/pull/169). Phase 4 **`plan-closure`** (after re-enable, not a reopen gate) owns the post-reopen doc sweep: named drift fixes **plus** a bounded [`docs/assistant/` consolidation pass](./2026-10-30-assistant-04-production-reopening.plan.md#slice--plan-closure) so Phase 5 ops have clear authoritative docs without reconstructing policy from historical plans.

---

## Phase sequence (execution order)

```text
Phase 0 → Phase 1 → Phase 2 → Phase 3 (functional verify) → Phase 3.1 (UX + Playwright O3) → Phase 4 (reopen) → Phase 5 (iterate)
```

| Phase   | Name                                            | Status                                   | Implementation                                                                                                                                                                                                                                        |
| ------- | ----------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0**   | Maintenance mode                                | **Complete** (2026-10-30)                | [archive/00-maintenance-mode](./archive/2026-10-30-assistant-00-maintenance-mode.plan.md) — [PR #109](https://github.com/mastermichaelt/portfolio/pull/109)                                                                                           |
| **1**   | Reliability & Observability                     | **Complete** (2026-10-30)                | [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md) — [PR #107](https://github.com/mastermichaelt/portfolio/pull/107)                                                                                 |
| **2**   | TypeScript consolidation & layering enforcement | **Complete** (2026-12-09)                | [archive/02-typescript-consolidation](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md) — verify [#165](https://github.com/mastermichaelt/portfolio/pull/165); archive [#166](https://github.com/mastermichaelt/portfolio/pull/166) |
| **3**   | Conversational UI verification                  | **Complete** (2026-12-16)                | [archive/03-conversational-ui](./archive/2026-10-29-assistant-03-conversational-ui.plan.md) — verify [#184](https://github.com/mastermichaelt/portfolio/pull/184)                                                                                     |
| **3.1** | Conversational UX refinement                    | **Active** — Phase 3 milestone met       | [03-1-conversational-ux-refinement](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md)                                                                                                                                                 |
| **4**   | Production reopening                            | Queued after Phases **3 + 3.1** complete | [04-production-reopening](./2026-10-30-assistant-04-production-reopening.plan.md)                                                                                                                                                                     |
| **5**   | Quality iteration                               | Ongoing after reopen                     | Evidence-driven; no numbered child plan until scoped                                                                                                                                                                                                  |

---

## Phase 0 — Maintenance mode

|                    |                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **Objective**      | Temporarily disable public assistant generation; preserve internal tests, ingest, DB, and evaluation data.                  |
| **Status**         | **Complete** (2026-10-30 — [PR #109](https://github.com/mastermichaelt/portfolio/pull/109))                                 |
| **Implementation** | [archive/2026-10-30-assistant-00-maintenance-mode.plan.md](./archive/2026-10-30-assistant-00-maintenance-mode.plan.md)      |
| **Entry criteria** | Roadmap adopted; operator approves taking public generation offline.                                                        |
| **Dependencies**   | None (first active phase).                                                                                                  |
| **Exit criteria**  | Public cannot generate; maintenance page correct; API returns expected unavailable response; re-enable without code revert. |

---

## Phase 1 — Reliability & Observability

|                    |                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**      | Confirm evaluation observability shipped; complete generation validation recovery ([PR #107](https://github.com/mastermichaelt/portfolio/pull/107)); preserve evidence integrity and diagnostic compatibility with observability.                                                                                                                                                                       |
| **Status**         | **Complete** (2026-10-30 — [PR #107](https://github.com/mastermichaelt/portfolio/pull/107) merged; [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md) archived)                                                                                                                                                                                        |
| **Implementation** | [archive/2026-10-29-assistant-01-quality-observability.plan.md](./archive/2026-10-29-assistant-01-quality-observability.plan.md) — `generation-recovery-pr107` delivered in **PR #107**                                                                                                                                                                                                                 |
| **Entry criteria** | Observability shipped on `main`; [PR #107](https://github.com/mastermichaelt/portfolio/pull/107) open or in review. Phase 0 **not** required to merge #107. **Recommend** Phase 0 before **production deploy** of recovery (merge ≠ deploy).                                                                                                                                                            |
| **Dependencies**   | **#107 merged on `main`** before Phase 2 generation migration (recovery baseline) — **satisfied**. Phase 0 maintenance policy applies to **public** generation timing; it does **not** gate #107 merge. Phase 1 **complete** when [exit criteria](./archive/2026-10-29-assistant-01-quality-observability.plan.md#phase-1-exit-criteria) met (including #107 on `main`) — **satisfied 2026-10-30**.     |
| **Exit criteria**  | See [Phase 1 exit criteria](./archive/2026-10-29-assistant-01-quality-observability.plan.md#phase-1-exit-criteria): observability confirmed on `main`; #107 merged; recovery + evidence-integrity tests pass; diagnostics compatible with evaluation persist; no blocking reliability regression. **Production E2E eval verification is Phase 4, not required to close Phase 1.** — **met 2026-10-30**. |

Detail: [archive/01-quality-observability — generation-recovery-pr107](./archive/2026-10-29-assistant-01-quality-observability.plan.md#slice--generation-recovery-pr107).

---

## Phase 2 — TypeScript consolidation

|                    |                                                                                                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Objective**      | TS-first reusable logic; Zod structural validation; **proactive layering enforcement** ([application-layering.md](../standards/application-layering.md)); retire obsolete test-only CLIs; keep operational ingest/DB tooling.              |
| **Status**         | **Complete** (2026-12-09 — [PR #165](https://github.com/mastermichaelt/portfolio/pull/165) `architecture-verification`; child plan archived [PR #166](https://github.com/mastermichaelt/portfolio/pull/166))                               |
| **Implementation** | [archive/2026-10-30-assistant-02-typescript-consolidation.plan.md](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md)                                                                                                     |
| **Entry criteria** | **Phase 0 complete** (maintenance shipped); **Phase 1 complete** on `main` ([exit criteria](./archive/2026-10-29-assistant-01-quality-observability.plan.md#phase-1-exit-criteria), including **#107 merged**) — **satisfied 2026-10-30**. |
| **Dependencies**   | Phase 0 before **any Phase 2 implementation** PRs; **merged #107 recovery baseline on `main`** before `generation-services` / `zod-structural` (port, do not reimplement).                                                                 |
| **Exit criteria**  | Child plan [exit criteria](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md#phase-2-exit-criteria) — **met 2026-12-09**.                                                                                                 |

---

## Phase 3 — Conversational UI verification

|                    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Objective**      | Verify session-local conversational **presentation** against consolidated backend — **not** contextual multi-turn AI ([Product direction](#product-direction--contextual-multi-turn-known-future-not-committed-work)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Status**         | **Complete** (2026-12-16 — [PR #104](https://github.com/mastermichaelt/portfolio/pull/104), verification [PR #184](https://github.com/mastermichaelt/portfolio/pull/184), archived)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Implementation** | [2026-10-29-assistant-03-conversational-ui.plan.md](./archive/2026-10-29-assistant-03-conversational-ui.plan.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Entry criteria** | Phase 2 complete — **met** (2026-12-09 — [PR #165](https://github.com/mastermichaelt/portfolio/pull/165) verification + [PR #166](https://github.com/mastermichaelt/portfolio/pull/166) Phase 2 `plan-closure`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Dependencies**   | Phase 2 on `main`; public envelope unchanged — **do not reopen Phase 2**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Exit criteria**  | **Technical acceptance:** `functional-verification` pass in [Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) — **UI + live generate contract only** (see [Retrieval regression reconciliation](#retrieval-regression-reconciliation-2026-12-11); **does not** require 12/12 retrieval-eval or retrieval algorithm changes). **Partial Preview evidence (2026-12-16)** recorded in [03 partial evidence](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#partial-verification-evidence-does-not-replace-sign-off) after [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) — not a substitute for sign-off. **Roadmap Phase 3 complete:** technical acceptance + merged 03 **`plan-closure`** (plan in `archive/`). Phase 3.1 must not start until Phase 3 milestone complete. |

**Reconciliation note:** Durable verification evidence is the child plan Verification record (not chat/Savepoints-only). **Retrieval quality gates** (ingest cadence, `assistant-retrieval-eval`, smoke queries) are **Phase 4 operational acceptance**, not Phase 3 UI exit criteria ([owner-approved O5](#resolved-owner-decisions-2026-12-11--retrieval-regression): **No**). **assistant-ui adoption** and grounded-message theming are **Phase 3.1**, not Phase 3 functional exit.

---

## Phase 3.1 — Conversational UX refinement

|                    |                                                                                                                                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**      | **assistant-ui** LocalRuntime adoption + **dedicated conversational layout** for `/assistant`; preserve stateless `POST /api/assistant/generate` and grounded citation/evidence UX; mocked Playwright smoke (**O3**); owner acceptance on **protected Preview**. |
| **Status**         | **Active** — Phase 3 milestone complete (2026-12-16)                                                                                                                                                                                                             |
| **Implementation** | [2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md)                                                                                                                               |
| **Entry criteria** | Phase 3 **milestone complete** — 03 Verification record + merged 03 `plan-closure`                                                                                                                                                                               |
| **Dependencies**   | Phase 3; protected Preview env ([assistant-database.md](../../docs/assistant/assistant-database.md#hosted-environments-vercel-preview-and-production))                                                                                                           |
| **Exit criteria**  | **Technical acceptance:** `preview-owner-acceptance` pass + `playwright-assistant-smoke` on `main`. **Roadmap Phase 3.1 complete:** technical acceptance + merged 3.1 **`plan-closure`**. Phase 4 must not start until Phases **3 and 3.1** milestones complete. |

**Non-goals:** Generation API, retrieval architecture, stateless interaction model ([03 §10 non-goals](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#10-explicit-non-goals) still apply).

---

## Phase 4 — Production reopening

|                    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**      | End-to-end verification, **operational acceptance** (from archived grounded RAG plan), evaluation persistence verification (from archived quality plan), explicit approval; restore public generation.                                                                                                                                                                                                                                                                                       |
| **Status**         | Queued                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Implementation** | [2026-10-30-assistant-04-production-reopening.plan.md](./2026-10-30-assistant-04-production-reopening.plan.md)                                                                                                                                                                                                                                                                                                                                                                               |
| **Entry criteria** | Phases 0–2 complete; **Phases 3 and 3.1 complete** — 03 Verification record + archived 03 plan; 3.1 [Preview owner acceptance](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md#preview-owner-acceptance-record) + archived 3.1 plan.                                                                                                                                                                                                                                        |
| **Dependencies**   | All prior phases; operator sign-off for re-enable.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Exit criteria**  | **Re-open:** `reopening-checklist` + pre-reopen readiness recorded + operator approval + production `ASSISTANT_PUBLIC_ENABLED=true` redeploy + post-enable verification. **`operational-acceptance` complete:** post-enable pass only. **Phase 4 milestone complete:** slice complete + merged 04 **`plan-closure`** (administrative — **not** blocking re-enable), including [`docs/assistant/` consolidation](./2026-10-30-assistant-04-production-reopening.plan.md#slice--plan-closure). |

**Reconciliation (2026-12-09):** Full requirement matrix, blockers, and environment-dependent steps in [04 — Reconciliation matrix](./2026-10-30-assistant-04-production-reopening.plan.md#reconciliation-matrix-2026-12-09). Outstanding code slice: **`reopening-checklist`** (`docs/assistant/production-reopening.md`). Most backend/UI capabilities are **on `main`** but **production-unverified**.

**Owns transferred acceptance:** grounded `operational-acceptance`; grounded `plan-closure` doc updates; quality observability **production** verification ([Transferred obligations](./2026-10-30-assistant-04-production-reopening.plan.md#transferred-obligations-historical-plans)).

**Public access (timeline — O2):** Production stays **public-off** through Phase 3–4 pre-reopen work until **pre-reopen readiness** is recorded. Re-enable requires explicit operator approval and production `ASSISTANT_PUBLIC_ENABLED=true` (fail-closed — explicit `true` only per [PR #182](https://github.com/mastermichaelt/portfolio/pull/182)). Full **`operational-acceptance` slice** closes after **post-enable** verification ([04 sequence](./2026-10-30-assistant-04-production-reopening.plan.md#production-reopening-sequence)).

---

## Phase 5 — Quality iteration

|                    |                                                                                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**      | Evidence-driven improvements from evaluation rows and telemetry — not speculative infrastructure.                                                                                                                                                                      |
| **Status**         | Ongoing after Phase 4                                                                                                                                                                                                                                                  |
| **Implementation** | `assistant:evaluation:review`, PostHog, [evaluation-observability.md](../../docs/assistant/evaluation-observability.md); Phase 1 [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md) for shipped observability history |
| **Entry criteria** | Phase 4 complete; evaluation data accumulating.                                                                                                                                                                                                                        |
| **Dependencies**   | None blocking earlier phases.                                                                                                                                                                                                                                          |
| **Exit criteria**  | N/A (continuous workstream).                                                                                                                                                                                                                                           |

**Deferred from quality plan (Phase 5 only when evidence warrants):** composer retention disclosure polish; visitor feedback API ([evaluation-observability.md](../../docs/assistant/evaluation-observability.md#future-feedback-explicit-integration-task)).

**Reconciliation (2026-12-09):**

| Mechanism                                             | Role                                        | Status on `main`                                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `assistant_generation_evaluations` + review CLIs      | Primary qualitative evidence                | **Shipped** — requires `DATABASE_URL` + collection enabled                                                                       |
| PostHog `assistant_generation_*` / retrieval events   | Aggregate latency, tokens, outcomes         | **Shipped** — no question/answer text                                                                                            |
| `assistant:generation:eval` / retrieval-eval fixtures | Regression harness (not production traffic) | **Shipped** — credentials-gated locally                                                                                          |
| Corpus automation                                     | Reduce operator ingest toil                 | **Deferred** — [architecture-direction](../../docs/assistant/architecture-direction.md#future-direction--corpus-synchronization) |

**Entry criteria (confirmed):** Phase 4 complete **and** evaluation rows accumulating in production or sustained preview traffic. **No numbered Phase 5 child plan** until a concrete evidence gap is scoped.

**Iteration discipline:** Open a fresh `.cursor/plans/*.plan.md` only when evaluation/telemetry shows a repeatable failure mode (retrieval miss, abstention rate, citation gap, latency). Do not stock speculative backlog items here.

**Bounded retrieval experiment ([O7](#resolved-owner-decisions-2026-12-11--retrieval-regression) — Phase 5 after production reopening; scoped child slice before implementation):** Compare **flat cosine top-K** (shipped) against evidence-backed alternatives on a **fixed fixture set** including `agent-memory-corpus-gap` and post–#168 smoke questions (Cloud Agent build/session, cloud environment management):

| Variant                       | Purpose                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------ |
| Flat cosine top-K (baseline)  | Current production path — `searchRetrievalUnits`                               |
| Parent-aware selection        | Collapse or dedupe hits by `okf_concept_id` before generation context          |
| Per-parent chunk limits       | Cap chunks per `okf_concept_id` in top-K (mitigate same-article concentration) |
| MMR (or equivalent diversity) | Reduce redundant section chunks from one field report                          |

**Deliverable shape:** Manual verification gate or docs-only findings update — **not** automatic production index mutation. Promotion to production retrieval requires a **separate** implementation plan after experiment verdict. **Does not** relax `eval-cases.json` thresholds in the experiment PR.

**Post-curation operator workflow (ongoing — ties Phase 4A + articles curation):** After merged hub/portfolio corpus changes (`content/articles.ts`, OKF fixtures, `articles-curation` skill): `okf:build` → `assistant:ingest` (operator-approved production `DATABASE_URL`) → `npm run test -- tests/assistant-retrieval-eval.test.ts` + targeted `assistant:retrieve` smoke → record counts and any failures in [cross-repository-corpus-eval-findings.md](../../docs/assistant/cross-repository-corpus-eval-findings.md) or Phase 4 [Operational acceptance record](./2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record). **CI does not gate** retrieval-eval (credentials); this is **operator** discipline until automation is a scoped Phase 5+ slice.

---

## Retrieval regression reconciliation (2026-12-11)

Evidence from post–[PR #168](https://github.com/mastermichaelt/portfolio/pull/168) operator ingest (`run_id` `d0ccc72a-eb24-45fc-a5c6-6d4e8dc326e0`) and retrieval diagnostics. **No retrieval implementation in this reconciliation** — planning alignment only. **Metric vocabulary:** [cross-repository-corpus-eval-findings.md — Retrieval eval metrics](../../docs/assistant/cross-repository-corpus-eval-findings.md#retrieval-eval-metrics-definitions) (**O6** uses **scored positives x/12** + **6/6** baseline; Vitest **y/25** is informational only).

### Verified facts (operator session)

| Observation             | Detail                                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Index size              | **~262** units after **2026-10-08** ingest → **314** after **2026-12-11** (+52 net; ingest summary **53** insert, **14** update, **1** delete, **247** skip)                                                                                                             |
| Savepoints indexing     | `tooling/savepoints-architecture-direction` (**6** units) and `career/savepoints-durable-capture` (**4** units) present; Savepoints rows **skipped unchanged** on Dec ingest (no embedding drift)                                                                        |
| Scored positives (O6)   | **11/12** — sole failing id **`agent-memory-corpus-gap`** (`missing_parent_context` in top-10)                                                                                                                                                                           |
| Baseline regression     | **6/6**                                                                                                                                                                                                                                                                  |
| Vitest (informational)  | **24/25** — single failing `it(\`eval case: agent-memory-corpus-gap\`)`; **not** an O6 substitute                                                                                                                                                                        |
| Rank shift              | Savepoints parent first at **rank 10** on **2026-10-08** expanded index ([cross-repository-corpus-eval-findings.md](../../docs/assistant/cross-repository-corpus-eval-findings.md)); **rank 20** at top-50 after Dec index (distance ~0.63 unchanged order-of-magnitude) |
| Direct Savepoints query | `savepoints-architecture` eval case still **passes** (explicit wording)                                                                                                                                                                                                  |
| Cloud Agent smoke       | Targeted questions retrieve **#168** article strongly; notable **same-article chunk concentration** in top-K                                                                                                                                                             |
| Ingest lag              | Production ingest had **not** run between **2026-10-08** and **2026-12-11** despite corpus growth — Dec ingest was **catch-up**, not a single-article delta                                                                                                              |

### Confirmed causes vs hypotheses

| Cause                                                       | Status                                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Corpus competition + multi-chunk crowding under flat cosine | **Confirmed** primary driver                                                   |
| Savepoints mis-ingest / missing corpus                      | **Ruled out**                                                                  |
| #168 ingest alone caused full regression                    | **Insufficient** — ~8 new cloud-agent units; rank cliff was pre-existing at 10 |
| Outdated eval expectation (no Savepoints in corpus)         | **Ruled out**                                                                  |
| Ingest drift on Savepoints embeddings                       | **Ruled out** (skip unchanged)                                                 |

### Trajectory

**Not isolated** — fixture `min_parent_rank: 10` on a vague query will **fail more often** as agent-themed field reports grow unless retrieval strategy or eval policy changes. **Does not** automatically imply broken RAG for **explicit** Savepoints or Cloud Agent wording.

### Placement in phase model

| Concern                                                | Owner phase                                                                                                        | Notes                                                                                                                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Record retrieval evidence during Phase 3 local UI pass | **Phase 3** [Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) | **Informational row** — does not block UI sign-off (**O5: No**, owner-approved)                                                                              |
| Post-curation ingest + retrieval-eval + smoke          | **Phase 4A** + **ongoing** ([post-curation workflow](#phase-5--quality-iteration))                                 | **Required** operator discipline before/after production re-enable                                                                                           |
| Whether scored-positive gate blocks reopen             | **O6** (owner-approved option A)                                                                                   | **12/12** scored positives **or** documented **`agent-memory-corpus-gap` only**; Vitest **y/25** does **not** gate reopen; **fixtures/thresholds unchanged** |
| Retrieval algorithm experiment                         | **Phase 5** ([O7](#resolved-owner-decisions-2026-12-11--retrieval-regression))                                     | After production reopening — compare baseline vs parent-aware / per-parent limits / MMR                                                                      |

---

## Phase gate definitions (Phase 3 → 3.1 → 4)

| Term                               | Meaning                                                                                                                                                                                | Unblocks                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **Phase 3 technical acceptance**   | `functional-verification` pass recorded in [03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record)                                   | 03 `plan-closure` only — **not** Phase 3.1 or 4 |
| **Phase 3 milestone complete**     | Technical acceptance **and** merged 03 `plan-closure` (03 plan in `archive/`)                                                                                                          | Phase **3.1** `theming-gate` and slices         |
| **Phase 3.1 technical acceptance** | `playwright-assistant-smoke` on `main` **and** [3.1 Preview owner acceptance](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md#preview-owner-acceptance-record) signed | 3.1 `plan-closure` only — **not** Phase 4       |
| **Phase 3.1 milestone complete**   | Technical acceptance **and** merged 3.1 `plan-closure` (3.1 plan in `archive/`)                                                                                                        | Phase 4 `reopening-checklist` and later slices  |

**Sequential model:** Phase 3 milestone → Phase 3.1 milestone → Phase 4. Do not open 04 `reopening-checklist` until **both** Phase 3 and Phase 3.1 milestones complete.

---

## Remaining execution sequence (Phases 3–5)

```text
Phase 3 functional-verification (local live API primary; Preview partial/deployment rows — 03 Verification record)
  → Phase 3 plan-closure (archive 03)
  → Phase 3.1 theming-gate → assistant-ui-adoption → conversational-layout → playwright-assistant-smoke (O3)
  → Phase 3.1 preview-owner-acceptance (protected Preview; subjective aesthetic)
  → Phase 3.1 plan-closure (archive 3.1)
  → Phase 4 reopening-checklist (production-reopening.md; env docs — no Playwright; see 3.1)
  → Phase 4 operational-acceptance part 1 (Phase A + pre-reopen readiness; prod public-off)
      → Operator explicit approval + production ASSISTANT_PUBLIC_ENABLED=true + redeploy
      → Phase 4 operational-acceptance part 2 (post-enable production live generate) → mark slice completed
  → Phase 4 plan-closure (archive 04 — after re-enable; not a reopen gate)
  → Phase 5 ongoing
```

| Step | Slice                              | Authority                | Blocks production public re-enable?                   |
| ---- | ---------------------------------- | ------------------------ | ----------------------------------------------------- |
| 1    | 03 `functional-verification`       | Manual gate              | **Yes** (indirect — gates Phase 3.1 and 4)            |
| 2    | 03 `plan-closure`                  | Open PR only             | **Yes** (Phase 3.1 entry)                             |
| 3    | 3.1 `theming-gate`                 | Manual gate              | **Yes** (implementation)                              |
| 4    | 3.1 `assistant-ui-adoption`        | Open PR only             | No (until 3.1 exit)                                   |
| 5    | 3.1 `conversational-layout`        | Open PR only             | No (until 3.1 exit)                                   |
| 6    | 3.1 `playwright-assistant-smoke`   | Open PR only             | **Yes** (3.1 technical acceptance)                    |
| 7    | 3.1 `preview-owner-acceptance`     | Manual gate              | **Yes** (Phase 4 entry)                               |
| 8    | 3.1 `plan-closure`                 | Open PR only             | **Yes** (blocks `reopening-checklist`)                |
| 9    | 04 `reopening-checklist`           | Open PR only             | **Yes** (before part 1)                               |
| 10   | 04 `operational-acceptance` part 1 | Manual gate              | **Yes** (pre-reopen readiness; slice stays `pending`) |
| 11   | Operator production re-enable      | Operator                 | — (`ASSISTANT_PUBLIC_ENABLED=true` after approval)    |
| 12   | 04 `operational-acceptance` part 2 | Manual gate              | Marks slice `completed`; rollback `false` if fail     |
| 13   | 04 `plan-closure`                  | Open PR only             | No (milestone admin)                                  |
| 14   | Phase 5 ad-hoc                     | Open PR only when scoped | No                                                    |

**Cross-phase deduplication:** Phase 3 covers **functional** UI + live generate contract (**V3** — no deferral of functional defects to 3.1). Phase 3.1 covers **assistant-ui runtime adoption** ([PR #188](https://github.com/mastermichaelt/portfolio/pull/188)), **conversational-layout** structural redesign, mocked Playwright O3 (**V5**), and Preview owner acceptance (**subjective aesthetic**). Phase 4 **`operational-acceptance`** is **two-part**: part 1 pre-reopen readiness (Neon/O6 + **V4b** public-off) records approval but **does not** complete the slice; part 2 **V4c** post-enable live generation marks slice `completed` ([04 record](./2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record)).

---

## Playwright coverage (Phases 3–5)

| Surface                | Today                                                                                                         | Policy (resolved)                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `/assistant` chat path | **No** `e2e/*.spec.ts` yet                                                                                    | **O3:** add in Phase **3.1** `playwright-assistant-smoke` — mocked generate API; **no** live DB/OpenAI in CI (moved from Phase 4, 2026-12-16) |
| Phase 3 verification   | Manual [Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) | Playwright **not** required for Phase 3 technical acceptance                                                                                  |
| Phase 4 reopening      | —                                                                                                             | **No** new Playwright obligation — satisfied by Phase 3.1 on `main`                                                                           |
| Portfolio `e2e/` suite | Existing specs                                                                                                | Assistant spec runs in CI on non-docs PRs once 3.1 merges                                                                                     |
| Phase 5                | —                                                                                                             | Expand coverage only with evidence-driven plan slices                                                                                         |

**Contract testing (Phase 3 verification scope):** Do **not** add automated `{ question }`-only fetch assertions during `functional-verification`. The [Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) uses **manual** DevTools observation for the stateless request body. That deferral is independent of [O1](#resolved-owner-decisions-2026-12-09) (contextual multi-turn product direction only).

---

## Product direction — contextual multi-turn (known future; not committed work)

**Shipped:** Session-local transcript + **stateless** backend ([03 plan](./archive/2026-10-29-assistant-03-conversational-ui.plan.md)).

**Contextual multi-turn** (model-visible history / coreference) requires API, privacy, evaluation, and cost design — **not** Phase 3 or Phase 4 scope.

---

## Resolved owner decisions (2026-12-09)

| ID     | Decision                                                                                                                                                                                                                                                 | Planning implication                                                                                                                                                                                                                                                |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **O1** | **Defer** contextual multi-turn until **after production reopening**. Preserve as known future direction; **separate `.cursor/plans/` slice** before implementation. Production evidence may inform priority but is **not** mandatory to decide pursuit. | Remain stateless through Phase 4; Phase 5 may sponsor evidence review only                                                                                                                                                                                          |
| **O2** | Keep **production public-off** until **pre-reopen readiness** (part 1) + explicit operator re-enable; mark **`operational-acceptance` completed** only after **post-enable** verification (part 2). **Do not** change production env in planning PRs.    | [04 two-part model](./2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record); explicit `true` only ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182))                                                                   |
| **O3** | **Require** small deterministic Playwright `/assistant` smoke — mocked responses; no paid model/DB in CI. **Owner (2026-12-16):** implement in Phase **3.1** `playwright-assistant-smoke`, not Phase 4 `reopening-checklist`.                            | Phase 3.1 technical acceptance; on `main` before Phase 4 entry                                                                                                                                                                                                      |
| **O4** | Phase 3: **combined local + protected Preview** allowed (V1); Phase 3.1: Preview owner acceptance; Phase 4: **production-disabled** checks pre-reopen, **live generation on production** only after operator-approved reopen (V4).                       | Record commit once; per-row environment in [03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record); [04 reopening sequence](./2026-10-30-assistant-04-production-reopening.plan.md#production-reopening-sequence) |

## Resolved owner decisions (2026-12-16 — verification and phasing)

**Owner-approved** (operator, 2026-12-16). Recorded in planning reconciliation [PR #183](https://github.com/mastermichaelt/portfolio/pull/183) — policy is authoritative on `main` only **after** that PR merges.

| ID     | Decision                                                                                                                                                                                                                                   | Planning implication                                                                                                                                                                                                                                                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **V1** | Phase 3 `functional-verification` may **combine local and protected Preview** in one sign-off                                                                                                                                              | Single commit tested; per-row environment in Notes — **no** redundant duplicate checks ([03 environment routing](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record))                                                                                                                                                            |
| **V2** | **Citation/evidence + usability** — lightweight **`theming-gate`**; **subjective** choices on **protected Preview** during `preview-owner-acceptance` (satisfactory usability required for 3.1 exit; follow-up polish PRs still in 3.1 OK) | Phase 3 functional parity required; 3.1 integrates per [LocalRuntime](https://www.assistant-ui.com/docs/runtimes/custom/local); dependency scope departures need **explicit owner approval** ([03.1 integration architecture](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md#integration-architecture-approved-direction))                  |
| **V3** | Phase 3.1 does **not** weaken Phase 3                                                                                                                                                                                                      | **Functional** defects block Phase 3 sign-off; presentation-only gaps may wait for 3.1                                                                                                                                                                                                                                                                        |
| **V4** | Three verification contexts before/during/after reopen                                                                                                                                                                                     | **(a)** Protected Preview: live generation for Phases 3–3.1; **(b)** Production **`ASSISTANT_PUBLIC_ENABLED=false`**: verify disabled/maintenance behaviour before reopen; **(c)** Production **`true`** after operator approval: live generation smoke ([04 sequence](./2026-10-30-assistant-04-production-reopening.plan.md#production-reopening-sequence)) |
| **V5** | Playwright O3 PR boundary                                                                                                                                                                                                                  | **After `conversational-layout`** — `playwright-assistant-smoke` targets dedicated layout DOM; separate PR unless owner combines for reviewability ([03.1 slices](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md#slice--playwright-assistant-smoke))                                                                                        |

## Resolved owner decisions (2026-12-11 — retrieval regression)

**Owner-approved** (operator, 2026-12-11). Decision is binding from the operator session; plan wording **merged** on `main` via [PR #169](https://github.com/mastermichaelt/portfolio/pull/169). **Preserve** `tests/fixtures/assistant-retrieval/eval-cases.json` and harness thresholds — the known **`agent-memory-corpus-gap`** failure must remain **visible** until a scoped retrieval mitigation ships.

**Retrieval quality policy (O6 scope):** The documented **`agent-memory-corpus-gap`** exception is **case-specific** for this known cliff after catch-up ingest; it is **not** a general reduction in retrieval quality expectations. **O6 gates on scored positives (x/12) and baseline 6/6** — not on Vitest pass ratio (y/25); a Vitest result worse than **24/25** (e.g. **23/25**) implies an **additional** failing `it()` and requires explicit review, not O6 option A by default. **Any additional** scored-positive failure, new failing case id, or regression beyond this documented exception requires **explicit operator review** before production re-enable or phase progression — do not treat O6 as blanket acceptance of partial retrieval-eval pass.

**Ongoing workflow (retained):** [Post-curation ingestion and retrieval evaluation](#phase-5--quality-iteration) after hub/portfolio corpus changes — operator discipline through Phase 4A reopen and **after** re-enable until automation is a scoped Phase 5+ slice.

| ID     | Decision                                                                                                     | **Owner-approved answer**                                                                                                                                                                                                                                                 | Planning implication                                                                                                                                                                                                                         |
| ------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **O5** | Does **`agent-memory-corpus-gap`** failure block **Phase 3** `functional-verification` / milestone complete? | **No** — UI verification and live generate contract only; record retrieval evidence in [03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) **informational** row.                                                   | Phase 3 exit does **not** require 12/12 retrieval-eval; [03 non-goals](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#10-explicit-non-goals) unchanged (no retrieval changes in Phase 3).                                       |
| **O6** | Does **`agent-memory-corpus-gap`** block **Phase 4** production re-enable (pre-reopen readiness)?            | **Option A** — reopen may proceed with the **documented** `agent-memory-corpus-gap` exception when **all other** Phase A / pre-reopen readiness criteria pass (mandatory ingest/eval + smoke recorded). Post-enable verification still required before slice `completed`. | Operator documents failing case id(s), parent ranks, and sign-off in [04 Operational acceptance record](./2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record); **do not** weaken fixtures to green the gate. |
| **O7** | When to run the **bounded retrieval experiment** (flat cosine vs parent-aware / per-parent limits / MMR)?    | **Phase 5** — first evidence slice **after** production reopening (not a Phase 4 reopen gate).                                                                                                                                                                            | Experiment informs Phase 5 mitigations; promotion to production retrieval requires a **separate** implementation plan after verdict.                                                                                                         |

**Locked (unchanged):** Phase 3 [§10 non-goals](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#10-explicit-non-goals) (no retrieval/ranking/corpus changes); Phase 4 **operational-acceptance** measurable criteria for migrate, ingest, smoke, abstention — with **recorded retrieval-eval verdict** and [post-curation workflow](./2026-10-30-assistant-04-production-reopening.plan.md#post-curation-ingestion-and-retrieval-evaluation); **no** `eval-cases.json` or threshold edits in planning PRs.

---

## Resumption checklist (whole roadmap)

1. `git fetch origin` — work from current `origin/main`; record **commit tested** in verification records (reconciliation baseline `f0c01199` is planning history only).
2. Confirm production `ASSISTANT_PUBLIC_ENABLED` matches phase: **public-off** (O2) during Phases 3–4 **part 1**; **public-on** only after explicit operator approval for reopen; **`operational-acceptance` slice `completed`** only after **part 2** post-enable verification ([04 sequence](./2026-10-30-assistant-04-production-reopening.plan.md#production-reopening-sequence)).
3. Read [03-1](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md) active slices (Phase 3 archived — [03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) only).
4. Phase 3 milestone **complete** (2026-12-16) — do not reopen `functional-verification` or 03 implementation.
5. Phase 3.1: [03-1 plan](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md) `theming-gate` → `assistant-ui-adoption` → `conversational-layout` → `playwright-assistant-smoke` → `preview-owner-acceptance` → 3.1 `plan-closure`.
6. Phase 4: only after Phase 3.1 milestone — see [04](./2026-10-30-assistant-04-production-reopening.plan.md).
7. Phase 4: `reopening-checklist` → `operational-acceptance` part 1 (pre-reopen readiness) → **explicit operator approval** → production `ASSISTANT_PUBLIC_ENABLED=true` redeploy → part 2 post-enable verify (slice `completed`) → 04 `plan-closure` ([sequence](./2026-10-30-assistant-04-production-reopening.plan.md#production-reopening-sequence)).
8. Phase 5: only after Phase 4; contextual multi-turn needs **new plan** (O1).

---

## Execution rules

1. **Sequencing and parallel work** — **Phases 0–3 complete** on `main` (Phase 3 archive 2026-12-16). **Phase 3.1** owns the next **implementation** focus. At most one phase owns **new implementation PRs** at a time.
2. **Small PRs** — clear objective, verification, rollback per slice.
3. **Explicit dependencies** — prerequisites in child plans and above.
4. **No automatic merging** — default **Open PR only**.
5. **Verification before progression** — milestone-complete exit criteria before the next phase’s slices ([Phase gate definitions](#phase-gate-definitions-phase-3--31--4)). Phase 4 `reopening-checklist` requires merged 03 and 3.1 `plan-closure`, not verification alone.
6. **Roadmap stays concise** — detail in child plans.
7. **Living plans** — update phase status here; archive completed child plans with `# Shipped` per [planning-standards.md](../standards/planning-standards.md).

---

## What we're working on now

|                                |                                                                                                                                                                                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Now**                        | Phase **3.1** — [03-1 plan](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md) `assistant-ui-adoption` ([PR #188](https://github.com/mastermichaelt/portfolio/pull/188)) → `conversational-layout` → `playwright-assistant-smoke` → `preview-owner-acceptance` |
| **Completed (on `main`)**      | Phase 3 archive 2026-12-16 ([#184](https://github.com/mastermichaelt/portfolio/pull/184)); [#182](https://github.com/mastermichaelt/portfolio/pull/182); Phase 2 #165/#166; UI #104; Phases 0–1; Terra #145                                                                   |
| **Queued**                     | Phase 4 after Phase 3.1 milestone — [04 plan](./2026-10-30-assistant-04-production-reopening.plan.md)                                                                                                                                                                         |
| **Next implementation slice**  | 3.1 `conversational-layout` after [PR #188](https://github.com/mastermichaelt/portfolio/pull/188) merges; then `playwright-assistant-smoke` → `preview-owner-acceptance` → 3.1 `plan-closure` (sequential)                                                                    |
| **Parallel (allowed)**         | Operator maintains production public-off (O2) while Phase 3.1–4 run; protected Preview for deployment verification                                                                                                                                                            |
| **Blocked**                    | Phase 4 until Phase 3.1 milestone complete ([gates](#phase-gate-definitions-phase-3--31--4))                                                                                                                                                                                  |
| **Active execution authority** | This roadmap + **one** child plan slice at a time on `main` (default **Open PR only**)                                                                                                                                                                                        |

**Active implementation focus:** Phase 3.1 runtime adoption ([PR #188](https://github.com/mastermichaelt/portfolio/pull/188)), then **conversational-layout** structural redesign; Phase 3 verification evidence in [archived 03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record).

---

## Recommended execution authority

Orchestration only — each child `.plan.md` defines per-slice authority (default **Open PR only**).

| Slice        | Recommended authority | Agent instruction                        |
| ------------ | --------------------- | ---------------------------------------- |
| plan-closure | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Parent roadmap closes when **phases 0–4** are complete and accepted and **Phase 5** has transitioned into **ongoing operation** (not a finite milestone). Finite child plans are closed or archived per planning standards.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Archive this roadmap with a `# Shipped` note and update any remaining references after phases **0–4** complete. **Do not** mark Phase 5 completed merely to close the roadmap — Phase 5 continues as an evidence-driven workstream.

**Acceptance:** Phase **0–4** exit criteria met; finite child plans (`00`–`04`, Phase 1 `01-quality-observability`) archived with `# Shipped` — **including** 04 `plan-closure` with completed [`docs/assistant/` consolidation](./2026-10-30-assistant-04-production-reopening.plan.md#slice--plan-closure); Phase 5 documented as **ongoing** with authoritative entry points in consolidated `docs/assistant/` (at minimum [evaluation-observability.md](../../docs/assistant/evaluation-observability.md) until successors are named in the consolidation PR); no active duplicate execution authority.

---

## Agent prompts (copy/paste for Cursor)

Retrieval regression reconciliation and **owner-approved O5–O7** (operator, 2026-12-11) — merged [PR #169](https://github.com/mastermichaelt/portfolio/pull/169).

### plan-closure

```text
@.cursor/plans/2026-10-30-assistant-roadmap.plan.md
@.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md

Execute only plan-closure after phases 0–4 complete and accepted, finite child plans archived (04 plan-closure merged, including docs/assistant consolidation acceptance), and Phase 5 transitioned to ongoing operation (do not mark Phase 5 completed merely to close the roadmap).

Authority: Open PR only — docs-only; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: 04 plan-closure on main (docs/assistant consolidation + archive 04) — do not archive this roadmap until 04 closure merges.

Deliverables: # Shipped note; move roadmap to .cursor/plans/archive/; update references; confirm authoritative docs/assistant entry points for Phase 5 (no policy buried only in archived plans).

Verification: plan-validator passes; confirm no active child plan duplicates orchestration authority.
```
