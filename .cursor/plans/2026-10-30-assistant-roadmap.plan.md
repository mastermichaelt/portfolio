---
name: Assistant development roadmap
overview: Authoritative orchestration plan for the assistant initiative (phases 0–5). Child numbered plans hold implementation detail; historical milestones archived with transferred obligations.
todos:
  - id: phase-execution
    content: "Implementation in child plans (phases 0–4); Phase 1 = 01-quality-observability + PR #107; no parent implementation slices"
    status: cancelled
  - id: plan-closure
    content: "Docs-only PR when phases 0–4 complete and Phase 5 is ongoing — archive roadmap and update references"
    status: pending
isProject: false
---

# Assistant development roadmap

**Role:** **Parent orchestration plan** for the portfolio assistant initiative. Single source of truth for **execution order**, **phase status**, **dependencies**, and **entry/exit gates**. Child plans are independently executable; historical plans in `archive/` are **not** active execution authorities.

**Created:** 2026-10-30 (filename date = plan authorship, not last edit).

**Reconciliation date:** 2026-12-09 — **baseline** `f0c011995ab00f8ad1ac98143fe20d5ab8972b40` (`origin/main` after [PR #166](https://github.com/mastermichaelt/portfolio/pull/166)).

**Current phase:** **Phase 3 — Conversational UI verification** (**active** — `functional-verification` outstanding; [03-conversational-ui](./2026-10-29-assistant-03-conversational-ui.plan.md)). Phases **0–2 complete** (Phase 2 archived 2026-12-09). **Do not reopen Phase 2.** Off-roadmap **[Terra migration](./archive/2026-11-26-assistant-gpt-5-6-terra-migration.plan.md)** on `main` ([PR #145](https://github.com/mastermichaelt/portfolio/pull/145)).

**Public generation:** Maintenance gate **shipped** on `main` (`ASSISTANT_PUBLIC_ENABLED`; unset = enabled). Operator **policy** during Phases 3–4 may keep `ASSISTANT_PUBLIC_ENABLED=false` — [maintenance-mode.md](../../docs/assistant/maintenance-mode.md). Phase 4 exit is explicit **re-enable** after operational acceptance.

## Child implementation plans

| Phase | Child plan                                                                                                                             | PR / other                                                                                                                                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | [archive/2026-10-30-assistant-00-maintenance-mode.plan.md](./archive/2026-10-30-assistant-00-maintenance-mode.plan.md)                 | [PR #109](https://github.com/mastermichaelt/portfolio/pull/109) merged 2026-10-30                                                              |
| 1     | [archive/2026-10-29-assistant-01-quality-observability.plan.md](./archive/2026-10-29-assistant-01-quality-observability.plan.md)       | [PR #107](https://github.com/mastermichaelt/portfolio/pull/107) merged 2026-10-30                                                              |
| 2     | [archive/2026-10-30-assistant-02-typescript-consolidation.plan.md](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md) | [PR #159](https://github.com/mastermichaelt/portfolio/pull/159)–[#165](https://github.com/mastermichaelt/portfolio/pull/165) merged 2026-12-09 |
| 3     | [2026-10-29-assistant-03-conversational-ui.plan.md](./2026-10-29-assistant-03-conversational-ui.plan.md)                               | UI [PR #104](https://github.com/mastermichaelt/portfolio/pull/104); **`functional-verification` pending**                                      |
| 4     | [2026-10-30-assistant-04-production-reopening.plan.md](./2026-10-30-assistant-04-production-reopening.plan.md)                         | —                                                                                                                                              |
| 5     | —                                                                                                                                      | Ongoing iteration (see Phase 5); ops runbook [evaluation-observability.md](../../docs/assistant/evaluation-observability.md)                   |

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
├── Phase 3 — Conversational UI
│   └── 2026-10-29-assistant-03-conversational-ui.plan.md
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

| Area                     | Evidence on `main`                                                                                                                                                                                                            |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RAG generation service   | `lib/assistant/generation/**`, API `lib/assistant/api/handle-generate-post.ts`, route `app/api/assistant/generate/route.ts`; thin `scripts/assistant/generation/{eval,run-generation,openai-chat}.mjs` for plain-Node tooling |
| Public maintenance gate  | `ASSISTANT_PUBLIC_ENABLED`, [maintenance-mode.md](../../docs/assistant/maintenance-mode.md) — merged [PR #109](https://github.com/mastermichaelt/portfolio/pull/109)                                                          |
| Visitor UI               | `/assistant` + `AssistantExperience` (conversational transcript shipped)                                                                                                                                                      |
| Drizzle / pgvector       | `db/schema.ts`, `drizzle/`, `lib/assistant/db/*`, operator `assistant:db:*`                                                                                                                                                   |
| Ingest / retrieve ops    | `assistant:ingest`, `assistant:retrieve`, `okf:build`, `assistant:derive`                                                                                                                                                     |
| Evaluation observability | `assistant_generation_evaluations`, `lib/assistant/evaluation/*`, review/cleanup CLIs                                                                                                                                         |
| Tests                    | 31 `tests/assistant-*.test.ts` (~9k LOC); Playwright `e2e/` has **no** `/assistant` spec ([Playwright assessment](#playwright-coverage-phases-35))                                                                            |
| Generation model         | `gpt-5.6-terra` default on `main` (Terra migration [PR #145](https://github.com/mastermichaelt/portfolio/pull/145))                                                                                                           |
| Layering enforcement     | [application-layering.md](../standards/application-layering.md) — tier 1 permanent deny (empty baseline), tier 2 generation-tree allowlist, negative guard tests in CI                                                        |

**Architecture docs:** Phase 2 steady state documented in [architecture-direction.md](../../docs/assistant/architecture-direction.md) and [archive/02-typescript-consolidation](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md). Phase 4 `plan-closure` retains broader doc reconciliation for reopening.

---

## Phase sequence (execution order)

```text
Phase 0 → Phase 1 (01-quality-observability + #107) → Phase 2 (TS/Zod) → Phase 3 (UI verify) → Phase 4 (reopen) → Phase 5 (iterate)
```

| Phase | Name                                            | Status                                                                              | Implementation                                                                                                                                                              |
| ----- | ----------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0** | Maintenance mode                                | **Complete** (2026-10-30)                                                           | [archive/00-maintenance-mode](./archive/2026-10-30-assistant-00-maintenance-mode.plan.md) — [PR #109](https://github.com/mastermichaelt/portfolio/pull/109)                 |
| **1** | Reliability & Observability                     | **Complete** (2026-10-30)                                                           | [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md) — [PR #107](https://github.com/mastermichaelt/portfolio/pull/107)       |
| **2** | TypeScript consolidation & layering enforcement | **Complete** (2026-12-09)                                                           | [archive/02-typescript-consolidation](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md) — [PR #165](https://github.com/mastermichaelt/portfolio/pull/165) |
| **3** | Conversational UI verification                  | **Active** — UI shipped; **`functional-verification` + `plan-closure` outstanding** | [03-conversational-ui](./2026-10-29-assistant-03-conversational-ui.plan.md)                                                                                                 |
| **4** | Production reopening                            | Queued                                                                              | [04-production-reopening](./2026-10-30-assistant-04-production-reopening.plan.md)                                                                                           |
| **5** | Quality iteration                               | Ongoing after reopen                                                                | Evidence-driven; no numbered child plan until scoped                                                                                                                        |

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
| **Status**         | **Complete** (2026-12-09 — [PR #165](https://github.com/mastermichaelt/portfolio/pull/165) merged; [archive/02-typescript-consolidation](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md) archived)                     |
| **Implementation** | [archive/2026-10-30-assistant-02-typescript-consolidation.plan.md](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md)                                                                                                     |
| **Entry criteria** | **Phase 0 complete** (maintenance shipped); **Phase 1 complete** on `main` ([exit criteria](./archive/2026-10-29-assistant-01-quality-observability.plan.md#phase-1-exit-criteria), including **#107 merged**) — **satisfied 2026-10-30**. |
| **Dependencies**   | Phase 0 before **any Phase 2 implementation** PRs; **merged #107 recovery baseline on `main`** before `generation-services` / `zod-structural` (port, do not reimplement).                                                                 |
| **Exit criteria**  | Child plan [exit criteria](./archive/2026-10-30-assistant-02-typescript-consolidation.plan.md#phase-2-exit-criteria) — **met 2026-12-09**.                                                                                                 |

---

## Phase 3 — Conversational UI verification

|                    |                                                                                                                                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**      | Verify session-local conversational **presentation** against consolidated backend — **not** contextual multi-turn AI ([Product direction](#product-direction-contextual-multi-turn-not-committed)). |
| **Status**         | **Implementation complete** ([PR #104](https://github.com/mastermichaelt/portfolio/pull/104)); **`functional-verification` outstanding**                                                            |
| **Implementation** | [2026-10-29-assistant-03-conversational-ui.plan.md](./2026-10-29-assistant-03-conversational-ui.plan.md)                                                                                            |
| **Entry criteria** | Phase 2 complete — **met** (2026-12-09, [PR #166](https://github.com/mastermichaelt/portfolio/pull/166)).                                                                                           |
| **Dependencies**   | Phase 2 on `main`; public envelope unchanged — **do not reopen Phase 2**.                                                                                                                           |
| **Exit criteria**  | Child **`functional-verification` pass** recorded in [Verification record](./2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) + **`plan-closure`**.                           |

**Reconciliation note:** Durable verification evidence is the child plan Verification record (not chat/Savepoints-only). Production acceptance is Phase 4.

---

## Phase 4 — Production reopening

|                    |                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Objective**      | End-to-end verification, **operational acceptance** (from archived grounded RAG plan), evaluation persistence verification (from archived quality plan), explicit approval; restore public generation. |
| **Status**         | Queued                                                                                                                                                                                                 |
| **Implementation** | [2026-10-30-assistant-04-production-reopening.plan.md](./2026-10-30-assistant-04-production-reopening.plan.md)                                                                                         |
| **Entry criteria** | Phases 0–2 complete; Phase 3 **`functional-verification`** sign-off in [03 Verification record](./2026-10-29-assistant-03-conversational-ui.plan.md#verification-record).                              |
| **Dependencies**   | All prior phases; operator sign-off for re-enable.                                                                                                                                                     |
| **Exit criteria**  | `reopening-checklist` merged; `operational-acceptance` **pass**; public generation **re-enabled** by operator; `plan-closure` archive.                                                                 |

**Reconciliation (2026-12-09):** Full requirement matrix, blockers, and environment-dependent steps in [04 — Reconciliation matrix](./2026-10-30-assistant-04-production-reopening.plan.md#reconciliation-matrix-2026-12-09). Outstanding code slice: **`reopening-checklist`** (`docs/assistant/production-reopening.md`). Most backend/UI capabilities are **on `main`** but **production-unverified**.

**Owns transferred acceptance:** grounded `operational-acceptance`; grounded `plan-closure` doc updates; quality observability **production** verification ([Transferred obligations](./2026-10-30-assistant-04-production-reopening.plan.md#transferred-obligations-historical-plans)).

**Public access (timeline):** Maintenance gate **shipped** on `main` (Phase 0). While Phases 1–4 run, operators set `ASSISTANT_PUBLIC_ENABLED=false` for public-off policy. **After Phase 4** operational acceptance and explicit re-enable, public generation is **on** again via env.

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

---

## Remaining execution sequence (Phases 3–5)

```text
Phase 3 functional-verification (local live API; record in 03 plan)
  → Phase 3 plan-closure (archive 03)
  → Phase 4 reopening-checklist PR (production-reopening.md)
  → Phase 4 operational-acceptance (operator; Phase A ingest + Phase B deployed)
  → Phase 4 plan-closure (archive 04; doc drift fixes)
  → Phase 5 ongoing (evidence-only slices; no standing implementation queue)
```

| Step | Slice                       | Authority                | Blocks                          |
| ---- | --------------------------- | ------------------------ | ------------------------------- |
| 1    | `functional-verification`   | Manual gate              | Phase 4 entry                   |
| 2    | 03 `plan-closure`           | Open PR only             | —                               |
| 3    | 04 `reopening-checklist`    | Open PR only             | Operational acceptance doc path |
| 4    | 04 `operational-acceptance` | Manual gate              | Public re-enable                |
| 5    | 04 `plan-closure`           | Open PR only             | Roadmap parent closure          |
| 6    | Phase 5 ad-hoc              | Open PR only when scoped | Nothing                         |

**Cross-phase deduplication:** Phase 3 covers **local** UI + live generate regression. Phase 4 **re-opening checklist** conversational UI rows are **deployed** confirmation only — not a repeat of Phase 3 if Verification record is signed. Phase 4 observability production checks overlap Phase 1 shipped code — owner is **`operational-acceptance`**, not a new Phase 1 slice.

---

## Playwright coverage (Phases 3–5)

| Surface                | Today                                            | Recommendation                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/assistant` chat path | **No** `e2e/*.spec.ts` coverage                  | **Not a Phase 3 exit blocker** — manual verification record is authoritative for Phase 3                                                                                       |
| Portfolio `e2e/` suite | `happy-path`, `accessibility`, home reveal, etc. | CI runs on non-docs PRs — any new assistant spec inherits that gate                                                                                                            |
| Phase 4 optional       | —                                                | **`reopening-checklist` may add** a minimal Playwright smoke (maintenance off → one mocked or staging-backed turn) — **optional improvement**, not in reopening blockers table |
| Phase 5                | —                                                | Add Playwright only if flaky manual smoke becomes recurring toil **and** stable fixtures exist                                                                                 |

**Contract testing:** Do **not** add a `{ question }`-only fetch assertion in Phase 3 — deferred until [contextual multi-turn](#product-direction-contextual-multi-turn-not-committed) product decision.

---

## Product direction — contextual multi-turn (not committed)

**Current shipped behavior:** Session-local **transcript** with **stateless** backend — each turn sends only the current question string. This is intentional Phase 3 scope ([03 plan](./2026-10-29-assistant-03-conversational-ui.plan.md)).

**Contextual multi-turn** would mean model-visible prior turns and/or retrieval conditioned on conversation history — API, privacy, evaluation, and cost implications.

| Option                         | When                                                       | Trade-offs                                                    |
| ------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------- |
| **A — Stay stateless**         | Default until evidence says otherwise                      | Simple, cheap, honest UX copy; weak coreference on follow-ups |
| **B — Pre-reopening slice**    | Only if blocking production launch                         | Delays Phase 4; expands API contract                          |
| **C — Post-reopening Phase 5** | If visitor/eval evidence shows follow-up failures dominate | Allows production data; needs new plan + privacy review       |

**Recommendation:** **Option C** (or A indefinitely) — **not** Phase 3 or Phase 4 blocker. **Owner decision** below — unapproved options are **not** implementation work.

---

## Unresolved owner decisions

| ID     | Question                                                                                                    | Default if unanswered                                             |
| ------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **O1** | Contextual multi-turn: A, B, or C above?                                                                    | **A/C** — remain stateless; iterate in Phase 5 only with evidence |
| **O2** | Public generation policy during long Phase 3–4 pause: force `ASSISTANT_PUBLIC_ENABLED=false` on production? | Operator choice — gate supports either                            |
| **O3** | Optional Playwright `/assistant` in `reopening-checklist`?                                                  | Skip unless operator wants CI smoke                               |
| **O4** | Production vs preview for Phase 4B deployed smoke                                                           | Preview acceptable for UI; production for final sign-off          |

---

## Resumption checklist (whole roadmap)

1. `git fetch origin && git rev-parse origin/main` — compare to **Reconciliation date** baseline above; re-reconcile if assistant paths changed materially.
2. Read active child plans: [03](./2026-10-29-assistant-03-conversational-ui.plan.md), [04](./2026-10-30-assistant-04-production-reopening.plan.md).
3. If [03 Verification record](./2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) unsigned → run `functional-verification` (**stop** before Phase 4).
4. After Phase 3 archive → implement `reopening-checklist` if missing on `main`.
5. Operator `operational-acceptance` only with explicit ingest/re-enable approval.
6. Phase 5: use `assistant:evaluation:review` + PostHog before authoring new plans.

---

## Execution rules

1. **Sequencing and parallel work** — **Phases 0–2 complete** on `main` ([#109](https://github.com/mastermichaelt/portfolio/pull/109), [#107](https://github.com/mastermichaelt/portfolio/pull/107), Phase 2 [#159](https://github.com/mastermichaelt/portfolio/pull/159)–[#165](https://github.com/mastermichaelt/portfolio/pull/165)). **Phase 3** owns the next **implementation/verification** focus. At most one phase owns **new implementation PRs** at a time.
2. **Small PRs** — clear objective, verification, rollback per slice.
3. **Explicit dependencies** — prerequisites in child plans and above.
4. **No automatic merging** — default **Open PR only**.
5. **Verification before progression** — phase exit criteria before next phase.
6. **Roadmap stays concise** — detail in child plans.
7. **Living plans** — update phase status here; archive completed child plans with `# Shipped` per [planning-standards.md](../standards/planning-standards.md).

---

## What we're working on now

|                                |                                                                                                                                                     |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Now**                        | Phase 3 **`functional-verification`** — record in [03 Verification record](./2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) |
| **Completed (recent)**         | Phase 2 archive (#159–#166, 2026-12-09); conversational UI #104; Phases 0–1; Terra #145                                                             |
| **Next implementation slice**  | Phase 3 `plan-closure` after verification; then Phase 4 `reopening-checklist`                                                                       |
| **Parallel (allowed)**         | Operator maintains public-off env from Phase 0 gate while Phases 3–4 run (merge/deploy policy separate from phase sequencing)                       |
| **Blocked**                    | Phase 4 public reopen until Phase 3 verification pass                                                                                               |
| **Active execution authority** | This roadmap + **one** child plan slice at a time on `main` (default **Open PR only**)                                                              |

**Active implementation focus:** Phase 3 verify/reconcile — grounding, citations, abstention, observability with TS-first generation on `main`.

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

**Acceptance:** Phase **0–4** exit criteria met; finite child plans (`00`–`04`, Phase 1 `01-quality-observability`) archived with `# Shipped`; Phase 5 documented as **ongoing** in [evaluation-observability.md](../../docs/assistant/evaluation-observability.md); no active duplicate execution authority.

---

## Agent prompts (copy/paste for Cursor)

### plan-closure

```text
@.cursor/plans/2026-10-30-assistant-roadmap.plan.md

Execute only plan-closure after phases 0–4 complete and accepted, finite child plans archived, and Phase 5 transitioned to ongoing operation (do not mark Phase 5 completed merely to close the roadmap).

Authority: Open PR only — docs-only; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: # Shipped note; move roadmap to .cursor/plans/archive/; update references.

Verification: plan-validator passes; confirm no active child plan duplicates orchestration authority.
```
