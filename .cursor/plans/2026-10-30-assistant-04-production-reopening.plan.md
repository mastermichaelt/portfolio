---
name: Assistant production reopening
overview: Checklist and manual verification gate to re-enable public assistant generation after maintenance, #107, and TypeScript/Zod consolidation — absorbs grounded-plan operational-acceptance.
todos:
  - id: reopening-checklist
    content: "PR: production-reopening.md, env toggle / fail-closed docs (Playwright O3 satisfied by Phase 3.1 on main)"
    status: pending
  - id: operational-acceptance
    content: "Manual gate — Phase A + pre-reopen readiness (prod public-off), then post-enable production verify; mark slice completed only after post-enable pass"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — archive this plan; named doc drift fixes + docs/assistant consolidation pass; roadmap Phase 4 complete"
    status: pending
isProject: false
---

# Assistant production reopening

## Reconciliation baseline

| Field                   | Value                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Reconciliation date** | 2026-12-11 — retrieval regression alignment + **owner-approved O5–O7** ([roadmap](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression)); prior baseline **2026-12-09**                                                                                                                                                  |
| **Baseline commit**     | `f0c011995ab00f8ad1ac98143fe20d5ab8972b40` — merge of [PR #166](https://github.com/mastermichaelt/portfolio/pull/166) (Phase 2 `plan-closure`); Phase 2 verification [PR #165](https://github.com/mastermichaelt/portfolio/pull/165)                                                                                                                                 |
| **Entry gate**          | **Phases 3 and 3.1 milestones complete** — 03 Verification record + archived 03 plan; 3.1 [Preview owner acceptance](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md#preview-owner-acceptance-record) + Playwright O3 on `main` + archived 3.1 plan ([roadmap gates](./2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4)) |

Phase 4 **does not** repeat Phase 3 UI verification. It owns **production** ingest, deployed smoke, operator re-enable, and transferred historical acceptance.

## Reconciliation matrix (2026-12-09)

Statuses: **Satisfied** (implementation + automated evidence), **Implemented, unverified** (code on `main`, needs operator/live proof), **Reconciled in [PR #167](https://github.com/mastermichaelt/portfolio/pull/167)** (roadmap-reconciliation doc alignment — **not** a substitute for Phase 4 `plan-closure` final sweep), **Outstanding** (planned slice work), **Deferred** (Phase 5 or owner decision), **Superseded**.

Matrix rows describe **operational readiness at baseline** `f0c01199` plus doc rows reconciled in PR #167 where noted. Reconciled rows are **not** outstanding closure work; Phase 4 `plan-closure` still owns remaining doc sweep items.

| Requirement area                                                                          | Status                                                                                        | Owner / slice                                                                                                                           | Evidence on `main`                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maintenance gate + disable semantics                                                      | **Satisfied**                                                                                 | Shipped Phase 0                                                                                                                         | [PR #109](https://github.com/mastermichaelt/portfolio/pull/109); [`maintenance-mode.md`](../../docs/assistant/maintenance-mode.md); `tests/assistant-api-config.test.ts`                                          |
| Re-enable operator procedure                                                              | **Outstanding**                                                                               | `reopening-checklist`                                                                                                                   | Flag docs exist; **`docs/assistant/production-reopening.md` not created**                                                                                                                                         |
| Production Vercel env (DATABASE_URL, OpenAI, flags)                                       | **Implemented, unverified**                                                                   | `operational-acceptance` Phase B                                                                                                        | `.env.example`; operator-owned                                                                                                                                                                                    |
| DB schema + Drizzle migrations                                                            | **Satisfied** (code)                                                                          | Phase 4A operator                                                                                                                       | `db/schema.ts`, `drizzle/`; `tests/assistant-db*.test.ts`, `assistant-db-cli.test.ts`                                                                                                                             |
| Production `assistant:db:migrate` + `verify`                                              | **Implemented, unverified**                                                                   | Phase 4A                                                                                                                                | Operator scripts; Neon direct URL                                                                                                                                                                                 |
| Corpus build + pinned fixtures                                                            | **Satisfied**                                                                                 | —                                                                                                                                       | `npm run okf:build`; `tests/okf-content-coverage.test.ts`                                                                                                                                                         |
| Production `assistant:ingest` + index parity                                              | **Implemented; 2026-12-11 operator catch-up** (262→314 units)                                 | Phase 4A                                                                                                                                | `lib/assistant/db/ingest-sync.ts`; ingest must track **hub/portfolio corpus** cadence ([post-curation workflow](#post-curation-ingestion-and-retrieval-evaluation))                                               |
| Retrieval smoke + eval (`assistant:retrieve`, `assistant-retrieval-eval`)                 | **Implemented; 11/12 positives + 6/6 baseline after Dec ingest** (Vitest 24/25 informational) | Phase 4A                                                                                                                                | `agent-memory-corpus-gap` regression documented ([findings](../../docs/assistant/cross-repository-corpus-eval-findings.md#post-ingest-observation-2026-12-11)); **O6** gates **x/12** positives, not Vitest ratio |
| Generation quality + assembly eval                                                        | **Satisfied** (CI fixtures)                                                                   | Phase 4A smoke                                                                                                                          | `tests/assistant-generation-*.test.ts`, `assistant:generation:eval` shim                                                                                                                                          |
| Recovery + abstention (post-#107, Zod)                                                    | **Satisfied**                                                                                 | —                                                                                                                                       | [PR #107](https://github.com/mastermichaelt/portfolio/pull/107); Phase 2 `lib/assistant/generation/`; recovery tests                                                                                              |
| Rate limiting + storage fail-closed                                                       | **Satisfied**                                                                                 | —                                                                                                                                       | `tests/assistant-api-rate-limit.test.ts`; 429/503 in `handle-generate-post.ts`                                                                                                                                    |
| Privacy (evaluation rows, no PII telemetry)                                               | **Satisfied** (code + tests)                                                                  | Phase 4B review                                                                                                                         | [evaluation-observability.md](../../docs/assistant/evaluation-observability.md); `assistant-evaluation*.test.ts`; `generation-telemetry.ts`                                                                       |
| PostHog generation events                                                                 | **Implemented, unverified**                                                                   | Phase 4B                                                                                                                                | `assistant_generation_*` events in `run-generation.ts` — production dashboard review                                                                                                                              |
| Evaluation persist fail-open                                                              | **Satisfied**                                                                                 | Phase 4B                                                                                                                                | `persistGenerationEvaluationSafely`; API tests                                                                                                                                                                    |
| Observability CLIs                                                                        | **Satisfied**                                                                                 | Phase 4B                                                                                                                                | `assistant:evaluation:review`, cleanup scripts                                                                                                                                                                    |
| Latency / token cost sanity                                                               | **Implemented, unverified**                                                                   | Phase 4B manual                                                                                                                         | Usage footer UI; telemetry token fields                                                                                                                                                                           |
| Conversational `/assistant` deployed UX                                                   | **Implemented, unverified**                                                                   | Phase 3 milestone + Phase 4B smoke                                                                                                      | UI on `main`; Phase 3 milestone complete (verification + merged 03 `plan-closure`) before Phase 4 slices                                                                                                          |
| Playwright `/assistant` smoke (mocked API)                                                | **Outstanding — Phase 3.1**                                                                   | [03.1 `playwright-assistant-smoke`](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md#slice--playwright-assistant-smoke) | Roadmap **O3** moved from this plan (2026-12-16); CI must not use live DB or paid models                                                                                                                          |
| End-to-end deployed acceptance                                                            | **Outstanding**                                                                               | `operational-acceptance` Phase B                                                                                                        | **Production** URL required for final sign-off ([roadmap O4](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-09))                                                                         |
| Rollback (env-only public off)                                                            | **Satisfied**                                                                                 | —                                                                                                                                       | `maintenance-mode.md` rollback section                                                                                                                                                                            |
| Doc: `cross-repository-source-inventory.md` RAG row                                       | **Outstanding**                                                                               | `plan-closure`                                                                                                                          | Still says RAG **not implemented** — drift                                                                                                                                                                        |
| Doc: `architecture-direction` + `maintenance-mode` (roadmap reconciliation)               | **Reconciled in [PR #167](https://github.com/mastermichaelt/portfolio/pull/167)**             | —                                                                                                                                       | Phases 3–4 status, O2 production policy, O1 pointer, verification baseline                                                                                                                                        |
| Doc: `architecture-direction` + `rag-generation-direction` (Phase 4 `plan-closure` sweep) | **Outstanding**                                                                               | `plan-closure`                                                                                                                          | Final post-reopen alignment per [slice deliverables](#slice--plan-closure) (inventory cross-refs, stale “no UI” claims, eval pointers)                                                                            |
| Doc: `generation-eval-findings.md` ops notes                                              | **Outstanding**                                                                               | `operational-acceptance` + `plan-closure`                                                                                               | Operator sign-off                                                                                                                                                                                                 |
| Doc: `docs/assistant/` consolidation (inventory + overlap reduction)                      | **Outstanding**                                                                               | `plan-closure` only (post-reopen)                                                                                                       | Not a production reopen gate — [slice — plan-closure](#slice--plan-closure); reduces fragmentation for Phase 5 ops                                                                                                |
| Automated corpus sync / unattended ingest                                                 | **Deferred**                                                                                  | Phase 5+ / future plan                                                                                                                  | [architecture-direction — Corpus synchronization](../../docs/assistant/architecture-direction.md#future-direction--corpus-synchronization)                                                                        |
| Contextual multi-turn AI                                                                  | **Deferred** (product decision)                                                               | Roadmap — not Phase 4 blocker                                                                                                           | Stateless contract intentional                                                                                                                                                                                    |

### Pre-reopen blockers vs post-reopen administration

| **Before public re-enable** (hard gates)                                                                                                                    | **After re-enable** (milestone completion — not blocking re-enable)                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Phase 3 + **3.1** milestones complete ([roadmap gates](./2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4))                       | 04 `plan-closure` docs archive PR (milestone admin — after re-enable)                                                                                                                                                          |
| `reopening-checklist` merged ([production-reopening.md](../../docs/assistant/production-reopening.md) — **no** Playwright; see Phase 3.1)                   | Doc drift fixes (`cross-repository-source-inventory.md`, etc.)                                                                                                                                                                 |
| Phase 4A + pre-reopen Phase B readiness ([Operational acceptance record](#operational-acceptance-record) — **not** `operational-acceptance` slice complete) | Parent roadmap Phase 4 **complete** marker (after full slice + `plan-closure`)                                                                                                                                                 |
| **Explicit operator approval** to set production `ASSISTANT_PUBLIC_ENABLED=true`                                                                            | Rollback: `ASSISTANT_PUBLIC_ENABLED=false` + redeploy ([maintenance-mode.md](../../docs/assistant/maintenance-mode.md))                                                                                                        |
| Post-enable production verification (**V4c**) — still within `operational-acceptance` slice before frontmatter **completed**                                | Corpus automation (Phase 5+); bounded retrieval experiment ([O7](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression)); **`docs/assistant/` consolidation** (`plan-closure` only) |
| Phase 4A ingest + retrieval-eval ([O6](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression))                   | Contextual multi-turn (separate future plan)                                                                                                                                                                                   |

| Optional (never hard gates)                                                            |
| -------------------------------------------------------------------------------------- |
| Deterministic `{ question }` fetch contract test; dead component removal; streaming UX |

### Environment-dependent verification (do not run in CI by default)

| Activity                             | Requires                                               | Phase                               |
| ------------------------------------ | ------------------------------------------------------ | ----------------------------------- |
| Local live generate + `/assistant`   | `DATABASE_URL`, `OPENAI_API_KEY`, ingest on target DB  | Phase 3 (`functional-verification`) |
| Production Neon migrate/ingest       | Operator-approved `DATABASE_URL`, Embeddings API spend | Phase 4A                            |
| Deployed smoke / rate-limit behavior | Preview or production URL, env flags                   | Phase 4B                            |
| PostHog production dashboard         | Project access                                         | Phase 4B                            |

## Operational acceptance record

**Required** durable evidence for the `operational-acceptance` slice. Gitignored `.agent-runs/assistant-reopening/` may supplement but **must not replace** this record. **Do not** store credentials, connection strings, API keys, or other secrets — environment names and URLs only.

### Two-part model (active policy)

| Part                             | Production flag             | Record                                                                      | Authorizes                                                                                           | Marks `operational-acceptance` `completed`?                          |
| -------------------------------- | --------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **1 — Pre-reopen readiness**     | **`false`** (O2)            | Phase A + pre-reopen Phase B rows + **Pre-reopen readiness approval** below | **Operator approval** to set `ASSISTANT_PUBLIC_ENABLED=true` and redeploy — **not** slice completion | **No** — docs-only PR may update record; frontmatter stays `pending` |
| **2 — Post-enable verification** | **`true`** (after redeploy) | Post-enable Phase B rows + final **Verdict** + **Operator sign-off**        | Confirms production live generation (**V4c**)                                                        | **Yes** — only after part 2 pass                                     |

| Field                                  | Record here                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Commit tested**                      | Full git SHA at start of acceptance (re-fetch `origin/main` if gap since Phase 3)                                                                                                                                                                                                                                                                                                            |
| **Date(s)**                            | Phase A and Phase B session dates                                                                                                                                                                                                                                                                                                                                                            |
| **Phase A environment**                | Production Neon scope name / branch label only (no `DATABASE_URL`)                                                                                                                                                                                                                                                                                                                           |
| **Phase B environment**                | **Production** site URL for final sign-off ([roadmap O4](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-09)); preview notes optional in checklist column                                                                                                                                                                                                            |
| **Phase A checklist**                  | ☐ migrate/verify ☐ ingest approved ☐ unit count + `bundle_sha256` ☐ retrieval-eval (`tests/assistant-retrieval-eval.test.ts`) verdict recorded ☐ retrieval smoke (≥2 questions + curation-targeted queries) ☐ generation smoke ☐ re-ingest idempotency                                                                                                                                       |
| **Baseline regression (O6)**           | ☐ **6/6** — integration test `regression: six baseline positive cases pass` (`BASELINE_POSITIVE_IDS`). **Mandatory** on both full-pass and documented-exception paths (no waiver). Record date + commit tested.                                                                                                                                                                              |
| **Scored positives (O6)**              | ☐ **12/12** `kind: positive` fixture cases pass **or** ☐ **11/12** with **`agent-memory-corpus-gap`** as the **sole** documented failing id (parent ranks recorded; operator sign-off). No other partial pass qualifies under [roadmap O6](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression).                                                |
| **Retrieval-eval verdict (O6)**        | ☐ **All** of: baseline **6/6** **and** scored positives per row above **and** all other Phase A checklist rows **and** remaining operational acceptance criteria. ☐ Optional: Vitest **y/25** (informational only — **not** an O6 substitute; **≠24/25** → explicit review). [Metric defs](../../docs/assistant/cross-repository-corpus-eval-findings.md#retrieval-eval-metrics-definitions) |
| **Phase B checklist (pre-reopen)**     | ☐ **Prod public-off:** maintenance UX, omitted nav, API 503 — no live visitor generation on production URL ☐ observability review ☐ disclosure copy ☐ rollback path understood                                                                                                                                                                                                               |
| **Pre-reopen readiness approval**      | ☐ Pass — approver: __________ — date: __________ — commit tested: __________ (Phase A + pre-reopen Phase B complete; production still **`false`**)                                                                                                                                                                                                                                           |
| **Phase B checklist (post-enable)**    | ☐ **Prod public-on:** live `POST /api/assistant/generate` + citations on **production** URL ☐ multi-turn UX spot-check ☐ rate-limit / disclosure spot-check                                                                                                                                                                                                                                  |
| **Verdict** (slice complete)           | ☐ Pass / ☐ Fail — blockers: _(after post-enable only)_                                                                                                                                                                                                                                                                                                                                       |
| **Operator sign-off** (slice complete) | Name / role — date _(after post-enable verification pass)_                                                                                                                                                                                                                                                                                                                                   |

**After pre-reopen readiness (part 1):** Record **Pre-reopen readiness approval** in a docs-only PR if helpful; **do not** mark `operational-acceptance` `completed` in frontmatter. Operator may proceed to explicit reopen approval + `ASSISTANT_PUBLIC_ENABLED=true` redeploy ([sequence](#production-reopening-sequence)).

**After post-enable verification (part 2):** Set **Verdict** Pass, **Operator sign-off**, then mark `operational-acceptance` `completed` in frontmatter (docs-only update allowed). `plan-closure` may follow later; it does not gate re-enable.

---

## Parent plan

|                         |                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap**      | [2026-10-30-assistant-roadmap.plan.md](./2026-10-30-assistant-roadmap.plan.md)                                                                                                                                                                                                                                                                                                                                                                        |
| **Phase**               | **4** — Production reopening                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Phase objective**     | Re-enable public generation after verification and operator approval.                                                                                                                                                                                                                                                                                                                                                                                 |
| **Entry criteria**      | Phases 0–2 complete; **Phases 3 and 3.1 milestones complete** ([03](./archive/2026-10-29-assistant-03-conversational-ui.plan.md) + [03.1](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md) archived). Do not start `reopening-checklist` before 3.1 `plan-closure` merges.                                                                                                                                                           |
| **Dependencies**        | Prior phases; grounded-plan operational acceptance absorbed here.                                                                                                                                                                                                                                                                                                                                                                                     |
| **Completion criteria** | **Re-open:** `reopening-checklist` merged + [pre-reopen readiness](#operational-acceptance-record) recorded + operator approval + production `ASSISTANT_PUBLIC_ENABLED=true` redeploy + post-enable verification pass. **`operational-acceptance` slice complete:** post-enable pass only (frontmatter `completed`). **Phase 4 milestone complete:** slice complete + `plan-closure` archive (administrative — **not** a prerequisite for re-enable). |

**Prerequisites:**

- **Phase 0 maintenance mode shipped** ([PR #109](https://github.com/mastermichaelt/portfolio/pull/109)) — reversible `ASSISTANT_PUBLIC_ENABLED` gate on `main`.
- Phase 1 PR #107 merged on `main`.
- Phase 2 TypeScript consolidation **and layering enforcement** complete (Zod, permanent tier-1 deny of `app/` + `lib/` imports resolving under `scripts/**`, negative guard suite).
- Phases **3 + 3.1** milestone complete ([roadmap gates](./2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4)).

**Maintenance and public-access timeline**

| Window                                             | Public generation                                                                                                                                                                                                                                                                         |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Code default (`main`, env unset)**               | **Off** (fail-closed) — only explicit `true` enables nav, `/assistant`, and API ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182), [maintenance-mode.md](../../docs/assistant/maintenance-mode.md)).                                                                       |
| **Production policy (O2, resolved)**               | **`ASSISTANT_PUBLIC_ENABLED=false` on production** until **pre-reopen readiness** recorded (part 1) **and** explicit operator approval — do not re-enable during planning/docs PRs alone. Full **`operational-acceptance` slice** completes only after post-enable verification (part 2). |
| **Local / protected Preview**                      | Operator sets `ASSISTANT_PUBLIC_ENABLED=true` for Phase 3 / 3.1 verification ([assistant-database.md](../../docs/assistant/assistant-database.md#hosted-environments-vercel-preview-and-production)).                                                                                     |
| **After pre-reopen readiness + operator approval** | Operator sets production `ASSISTANT_PUBLIC_ENABLED=true` and redeploys; run **part 2** [post-enable verification](#production-reopening-sequence) before marking slice `completed`.                                                                                                       |

**Relationship:** Grounded RAG **`operational-acceptance`** and milestone **`plan-closure`** obligations were **transferred** to this plan on 2026-10-30 (see [Transferred obligations](#transferred-obligations-historical-plans)). The historical plan is archived at [archive/2026-10-08-assistant-grounded-rag-generation.plan.md](./archive/2026-10-08-assistant-grounded-rag-generation.plan.md) — **not** an active execution authority.

**Policy (Phase 4 scope):** Phase 0 ([PR #109](https://github.com/mastermichaelt/portfolio/pull/109)) shipped the reversible gate; [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) **fail-closed** semantics apply on `main` today — only explicit **`ASSISTANT_PUBLIC_ENABLED=true`** enables nav, `/assistant`, and API ([maintenance-mode.md](../../docs/assistant/maintenance-mode.md)). **Operator policy (O2)** keeps **production** public-off through pre-reopen readiness. **`operational-acceptance`** part 1 records readiness while flag **false**; approval + redeploy enable public generation; part 2 post-enable verification completes the slice; rollback via env-only **`false`**.

## Production reopening sequence

Distinct steps — do not collapse pre-reopen readiness, approval, post-enable verification, or slice completion.

| Phase                        | When                                                           | `ASSISTANT_PUBLIC_ENABLED` (production)         | Activities                                                                                                                                                                                                                               |
| ---------------------------- | -------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phases 3–3.1 (Preview)**   | Before Phase 4                                                 | Production **`false`** (O2); Preview **`true`** | **Live generation** and functional/deployed UX on **protected Preview** ([roadmap **V4** (a)](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-16--verification-and-phasing)) — Phases 3 and 3.1 records          |
| **Pre-reopen readiness**     | After Phases 3 + 3.1 complete; `reopening-checklist` on `main` | **`false`** (O2)                                | Phase 4A Neon migrate/ingest/eval (operator); Phase 4B **production public-off** verification (**V4b**); record **[Pre-reopen readiness approval](#operational-acceptance-record)** — **`operational-acceptance` slice stays `pending`** |
| **Operator approval**        | Immediately before public reopen                               | Still **`false`** until deploy                  | Named operator approval (separate from pre-reopen readiness row); confirm no open blockers                                                                                                                                               |
| **Re-enable**                | After approval                                                 | Set **`true`** for **production**; redeploy     | Documented in `production-reopening.md` (slice deliverable); explicit `true` only ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182))                                                                                      |
| **Post-enable verification** | After re-enable deploy                                         | **`true`**                                      | **V4c** — part 2 of **`operational-acceptance`**: production live generate smoke; on **Pass** mark slice `completed` in frontmatter; **rollback** if fail: set **`false`** + redeploy without code revert                                |
| **Milestone admin**          | After slice `completed`                                        | **`true`**                                      | `plan-closure` archive — **not** a reopen gate                                                                                                                                                                                           |

## Recommended execution authority

| Slice                  | Recommended authority    | Agent instruction                                 |
| ---------------------- | ------------------------ | ------------------------------------------------- |
| reopening-checklist    | Open PR only             | Do not merge. Stop after opening the PR.          |
| operational-acceptance | Manual verification gate | Do not commit or open a PR. Report verdict; stop. |
| plan-closure           | Open PR only             | Do not merge. Stop after opening the PR.          |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

---

## Reopening checklist (reference)

Use for operator sign-off; expand in PR / gitignored notes as needed.

### Build and code quality

- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm test` (full suite)
- [ ] `npm run build`
- [ ] `npm run test:e2e` (or CI-equivalent) when UI/routes touched in Phase 4 PR

### TypeScript and validation

- [ ] Generation hot path imports `lib/assistant/generation/*` (TS)
- [ ] Permanent tier-1 layering verifier passes (zero `app/` + `lib/` imports resolving under `scripts/**`, any specifier form per [application-layering.md](../standards/application-layering.md)); negative guard suite green
- [ ] Zod structural validation active; recovery path from #107 still exercised in tests
- [ ] Evidence-integrity tests green (`assistant-generation-contract`, recovery, eval fixtures)

### Data and retrieval

- [ ] `npm run assistant:db:verify` against production `DATABASE_URL` (operator, direct connection for migrate if needed)
- [ ] Retrieval index populated; `bundle_sha256` matches intended corpus
- [ ] `npm run assistant:retrieve -- "<question>"` returns relevant hits (operator)
- [ ] Idempotent `assistant:ingest` if corpus changed (operator approval)

### Generation and recovery

- [ ] Local or staging POST `/api/assistant/generate` — grounded answer with citations
- [ ] Unsupported personal question → abstention without fabricated citations
- [ ] Recoverable validation issues do not spuriously 502 (post-#107 behavior)
- [ ] Rate limit and fail-closed storage errors still safe (429/503 semantics)

### Observability

- [ ] Evaluation persistence fail-open on success/failure paths (when enabled)
- [ ] PostHog generation events acceptable after re-enable (no PII in events)
- [ ] `npm run assistant:evaluation:review -- failed` reviewed for open issues

### Conversational UI

- [ ] `/assistant` transcript, composer, citations, abstention copy, mobile sticky composer
- [ ] Public generation **enabled** (`ASSISTANT_PUBLIC_ENABLED=true` only — [maintenance-mode.md](../../docs/assistant/maintenance-mode.md), [PR #182](https://github.com/mastermichaelt/portfolio/pull/182)) — full visitor experience
- [ ] Evaluation disclosure copy correct

### Production configuration

- [ ] Vercel `DATABASE_URL`, OpenAI key, `ASSISTANT_PUBLIC_ENABLED` **enabled** for production reopen
- [ ] `ASSISTANT_EVALUATION_ENABLED` as intended
- [ ] Smoke on production URL after deploy

---

## Slice — reopening-checklist

**Recommended authority:** Open PR only

**Rationale:**

- Re-enable must be a documented **operator path** using the Phase 0 reversible gate ([maintenance-mode.md](../../docs/assistant/maintenance-mode.md)), not an ad hoc deploy step.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** Phases **3 and 3.1 milestones complete** — archived [03](./archive/2026-10-29-assistant-03-conversational-ui.plan.md) and [03.1](./2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md) plans; Playwright O3 on `main`. **Do not** start this slice before 3.1 `plan-closure` merges.

**Goal:** Code/docs PR that documents **public re-enable** after pre-reopen readiness + post-enable verification: set production `ASSISTANT_PUBLIC_ENABLED=true` (explicit only), operator checklist, and fail-closed maintenance behaviour ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182)) — does **not** reimplement gate code (Phase 0 / #182).

**Acceptance:**

- Add `docs/assistant/production-reopening.md` linking [maintenance-mode.md](../../docs/assistant/maintenance-mode.md), [Production reopening sequence](#production-reopening-sequence), Phase 4A/B, [Operational acceptance record](#operational-acceptance-record), post-enable verification, and rollback (O2 production-off until **pre-reopen readiness** recorded + explicit operator approval — slice `completed` only after post-enable pass).
- Env behaviour documented and tested where not already covered (`assistant-api-config.test.ts`, `assistant-page-metadata.test.ts`; fail-closed semantics per [PR #182](https://github.com/mastermichaelt/portfolio/pull/182)).
- **Playwright:** **Out of scope** for this slice — satisfied by Phase **3.1** `playwright-assistant-smoke` on `main` ([roadmap O3](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-09), moved 2026-12-16).

**Verification:** `npm run lint`, `typecheck`, `test`, `build`; manual toggle locally; confirm `test:e2e` assistant spec already green from Phase 3.1.

**Rollback:** Set `ASSISTANT_PUBLIC_ENABLED=false` in Vercel without revert.

**Complexity:** **S**

---

## Transferred obligations (historical plans)

Outstanding work from archived plans owns **exactly one** successor below. Do not treat historical frontmatter `pending` todos as active — they were **transferred**, not completed, on **2026-10-30**.

| Original plan                                                                                                                                                                               | Original id / slice                                                                                                                                   | Successor                                                              | Acceptance (unchanged)                                                                                                                                                                                                                                                                                                                      | Status       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| [2026-10-08-assistant-grounded-rag-generation](./archive/2026-10-08-assistant-grounded-rag-generation.plan.md)                                                                              | `operational-acceptance`                                                                                                                              | **`operational-acceptance`** slice (this plan)                         | Phase A + Phase B below; operator sign-off; [generation-eval-findings.md](../../docs/assistant/generation-eval-findings.md) updated                                                                                                                                                                                                         | **Pending**  |
| [2026-10-08-assistant-grounded-rag-generation](./archive/2026-10-08-assistant-grounded-rag-generation.plan.md)                                                                              | `plan-closure`                                                                                                                                        | **`plan-closure`** slice (this plan)                                   | `# Shipped` on this plan when Phase 4 done; final doc sweep ([architecture-direction.md](../../docs/assistant/architecture-direction.md) + [rag-generation-direction.md](../../docs/assistant/rag-generation-direction.md)) — partial orchestration alignment reconciled in [PR #167](https://github.com/mastermichaelt/portfolio/pull/167) | **Pending**  |
| [archive/2026-10-29-assistant-01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md) (Phase 1 **quality observability** milestone; archived 2026-10-30) | Production evaluation **persistence**, **disclosure**, and **operational verification** (transferred from quality observability production checklist) | **Reopening checklist — Observability** + **`operational-acceptance`** | Fail-open evaluation persist on success/failure paths; disclosure copy; `assistant:evaluation:review`; per [evaluation-observability.md](../../docs/assistant/evaluation-observability.md)                                                                                                                                                  | **Pending**  |
| [archive/2026-10-29-assistant-01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md) (Phase 1 **quality observability** milestone; archived 2026-10-30) | Explicit follow-ups (composer polish, visitor feedback)                                                                                               | **Roadmap Phase 5**                                                    | Evidence-driven; no speculative backlog                                                                                                                                                                                                                                                                                                     | **Deferred** |

**Not transferred to Phase 4:** Phase 1 child **`plan-closure`** — docs-only archive of [archive/01-quality-observability](./archive/2026-10-29-assistant-01-quality-observability.plan.md#slice--plan-closure) after [Phase 1 exit criteria](./archive/2026-10-29-assistant-01-quality-observability.plan.md#phase-1-exit-criteria) (including #107 merged) — **complete 2026-10-30**. Phase 4 does **not** own that milestone archive.

**Implementation evidence (historical, already on `main`):** All completed slices in grounded RAG plan through `generation-ui`; `quality-observability` slice (table, API persist, CLIs, tests).

---

## Slice — operational-acceptance

**Recommended authority:** Manual verification gate

**Rationale:**

- Production ingest and deployed E2E require operator approval; criteria transferred from archived grounded RAG plan.

**Agent instruction:** Do not commit or open a PR. Run verification in **two parts** per [Operational acceptance record](#operational-acceptance-record); **must** fill the record. Docs-only PR after **pre-reopen readiness** may update the record **without** marking `operational-acceptance` `completed`. Mark slice `completed` in frontmatter **only** after **post-enable** verification (part 2) passes. Gitignored `.agent-runs/assistant-reopening/` optional supplement only; report verdict; stop.

**Absorbs:** Grounded RAG **`operational-acceptance`** (Phase A + Phase B). Full criteria preserved from [archived grounded plan — operational-acceptance](./archive/2026-10-08-assistant-grounded-rag-generation.plan.md#slice--operational-acceptance).

**Prerequisites (roadmap + grounded plan — all required before production Phase A):**

- **Phase 0:** Reversible maintenance gate **shipped** on `main` ([PR #109](https://github.com/mastermichaelt/portfolio/pull/109)). **Historical:** Phase 0 docs described opt-out via env; **current `main`** ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182)) is **fail-closed** — only explicit `true` enables public surfaces. **Operator policy (O2)** keeps production `false` through pre-reopen readiness.
- **Phase 1:** [Phase 1 exit criteria](./archive/2026-10-29-assistant-01-quality-observability.plan.md#phase-1-exit-criteria) met on `main` (2026-10-30) — observability confirmed; **[PR #107](https://github.com/mastermichaelt/portfolio/pull/107) merged**; recovery and evidence-integrity tests pass.
- **Phase 2:** TypeScript consolidation **and layering enforcement** complete on `main` (Zod, permanent tier-1 deny of imports resolving under `scripts/**`, negative guard suite).
- **Phases 3 + 3.1:** Milestones complete — archived plans on `main`; Playwright O3 from 3.1.
- Drizzle foundation + queries on `main`; migration cutover gate satisfied (`drizzle-migration-cutover` cancelled — Strategy A).
- `generation-api`, `/assistant` UI, and conversational UX on `main`.
- **Operator approval** still required before production `assistant:ingest` (Phase A) and before public re-enable (Phase B / reopen).

### Phase A — Production Neon corpus ingestion and verification

**Operator approval required:** Do not run `assistant:ingest` against production until the operator confirms target database and approves the run.

| Step | Action                                                                                                                                                                                                                                        |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Confirm Neon target (`portfolio-assistant` / branch / `portfolio_assistant`); `DATABASE_URL` is assistant scope only                                                                                                                          |
| 2    | `npm run assistant:db:migrate` + `npm run assistant:db:verify` (direct connection for migrate) — single-authority Drizzle path                                                                                                                |
| 3    | `npm run okf:build` (or verify corpus manifest for release)                                                                                                                                                                                   |
| 4    | `npm run assistant:ingest` (operator session; no secrets in repo)                                                                                                                                                                             |
| 5    | Post-ingest verify: non-zero `assistant_retrieval_units`; `assistant_ingestion_runs` insert/update/delete/skip counts + `okf_bundle_sha256`; sample provenance                                                                                |
| 6    | **Retrieval eval:** `npm run test -- tests/assistant-retrieval-eval.test.ts` — record **scored positives x/12**, **baseline 6/6**, optional Vitest **y/25** (informational); pass/fail per fixture id; **do not** relax fixtures in this gate |
| 7    | Retrieval smoke: `npm run assistant:retrieve --` ≥2 portfolio questions **plus** post-curation targets when applicable (e.g. new field-report slugs, Cloud Agent environment questions)                                                       |
| 8    | Idempotent re-ingest: high skip count; stable row count                                                                                                                                                                                       |
| 9    | Generation smoke on hosted index: grounded + abstention cases (API and/or operator debug command)                                                                                                                                             |

**Phase A acceptance (measurable):**

- Single-authority migrate/verify; populated index; documented corpus parity vs reference baseline.
- **Recorded retrieval-eval verdict** per [owner-approved O6](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression): **baseline 6/6** **and** scored positives **12/12** **or** **11/12** with **`agent-memory-corpus-gap`** sole documented exception **and** all other Phase A / operational acceptance criteria; **fixtures/thresholds unchanged**; any **additional** positive failure requires explicit operator review (not covered by O6).
- Relevant retrieval for ≥2 recorded questions (+ curation smoke when corpus changed); valid grounded answers and safe abstentions without structural validation failures.
- No accidental index loss on re-ingest.

### Post-curation ingestion and retrieval evaluation

**Trigger:** Merged changes to published corpus (`content/articles.ts`, OKF published fixtures, `articles-curation` reconciliation, cross-repo snapshots) **before** or **during** Phase 4 — not only at reopen.

| Step | Action                                                                                                                                                                                                                                                                              |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | After corpus-impacting merge on `main`, operator runs `okf:build` + `assistant:ingest` on **production** `DATABASE_URL` when public assistant depends on fresh evidence                                                                                                             |
| 2    | Run `npm run test -- tests/assistant-retrieval-eval.test.ts` + targeted `assistant:retrieve` smoke                                                                                                                                                                                  |
| 3    | Update [cross-repository-corpus-eval-findings.md](../../docs/assistant/cross-repository-corpus-eval-findings.md) or Phase A notes with unit delta, **scored positives x/12**, baseline **6/6**, optional Vitest **y/25**, failing ids, parent ranks — **no** silent threshold edits |
| 4    | If **multiple** scored positives fail or a **new** failing case appears beyond documented **`agent-memory-corpus-gap`**, treat as **Phase 4 blocker** until explicit operator review — O6 does **not** generalize to other failures                                                 |

**2026-12-11 evidence:** Ingest lag since **2026-10-08** amplified competition; Dec ingest **53** insert / **14** update / **1** delete reflects **catch-up** (+52 net units), not one article alone.

## Resolved owner decisions (2026-12-11 — retrieval regression)

**Owner-approved** (operator, 2026-12-11). Plan text on `main` via merged [PR #169](https://github.com/mastermichaelt/portfolio/pull/169). Authoritative policy: [roadmap Resolved owner decisions (2026-12-11 — retrieval regression)](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression) and this plan. Phase 4 records **O6** verdict and sign-off in [Operational acceptance record](#operational-acceptance-record) before production re-enable.

| ID     | Phase 4 implication                                                                                                                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **O5** | **No** — does **not** change Phase 4 entry (Phases **3 + 3.1** milestones + archives still required).                                                                                                                                                                                      |
| **O6** | **Option A (approved):** production re-enable allowed with documented **`agent-memory-corpus-gap`** exception when **all other** Phase A / **pre-reopen readiness** criteria pass — case-specific; **`operational-acceptance` slice** still completes only after post-enable verification. |
| **O7** | **Phase 5 after reopen** — bounded retrieval experiment (parent-aware / per-parent limits / MMR) is **not** a Phase 4 reopen gate.                                                                                                                                                         |

**Post-curation workflow (retained):** [Post-curation ingestion and retrieval evaluation](#post-curation-ingestion-and-retrieval-evaluation) remains required operator discipline before reopen and **ongoing** after re-enable when corpus changes land on `main`.

### Phase B — Local and deployed E2E acceptance

**Prerequisites:** Phase A signed off. Follow [production reopening sequence](#production-reopening-sequence) (**roadmap V4**).

- **Local / staging:** Assembly-mode spot checks; resource bounds; citation-support and attribution checks (Vitest + targeted manual runs as needed).
- **Pre-reopen deployed (production, public-off):** Confirm **disabled** behaviour — maintenance `/assistant`, omitted nav, `POST /api/assistant/generate` **503** on **production URL**; record in Phase B checklist. **Live generation** for Phases 3–3.1 remains on **protected Preview**, not production.
- **Post-enable deployed (production, public-on):** After operator approval and `ASSISTANT_PUBLIC_ENABLED=true` redeploy — multi-turn `/assistant` smoke, **live generate**, citations, abstention, usage footer, rate limits, mobile layout on **production URL**.
- **Observability (from quality observability plan):** Evaluation rows persist fail-open on success/failure paths when enabled; review CLI usable; disclosure copy correct.
- **Pre-reopen readiness:** Complete Phase A + pre-reopen Phase B; record **Pre-reopen readiness approval** (part 1) — slice frontmatter remains **`pending`**.
- **Post-enable:** After operator approval and `ASSISTANT_PUBLIC_ENABLED=true` redeploy, complete post-enable Phase B; set **Verdict** Pass and **Operator sign-off** (part 2); update [generation-eval-findings.md](../../docs/assistant/generation-eval-findings.md) (no secrets).

**Verdict:** Pre-reopen readiness authorizes **consideration** for reopen only with separate **operator approval** — not slice completion. **Do not** set production `ASSISTANT_PUBLIC_ENABLED=true` without approval. **Do not** mark `operational-acceptance` `completed` until **V4c** post-enable pass.

**Complexity:** **Operator time (L)**

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Docs-only archival after `operational-acceptance` slice is `completed` (part 2 post-enable verification) and public generation is re-enabled.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `reopening-checklist` merged; `operational-acceptance` marked **`completed`** in frontmatter (part 2 pass); public generation **re-enabled** on production by operator. May run **after** re-enable — not a gate for re-enable.

**Deliverables:**

- Archive this plan to `.cursor/plans/archive/2026-10-30-assistant-04-production-reopening.plan.md`
- Update [architecture-direction.md](../../docs/assistant/architecture-direction.md) and [rag-generation-direction.md](../../docs/assistant/rag-generation-direction.md) (active orchestration → [roadmap](./2026-10-30-assistant-roadmap.plan.md); remove stale “no UI” claims)
- Reconcile pre-existing drift in [cross-repository-source-inventory.md](../../docs/assistant/cross-repository-source-inventory.md) (RAG generation status) with shipped `main`
- Update [generation-eval-findings.md](../../docs/assistant/generation-eval-findings.md) with operational acceptance notes
- **`docs/assistant/` documentation consolidation pass** (see acceptance below) — beyond the named drift fixes above
- Update [2026-10-30-assistant-roadmap.plan.md](./2026-10-30-assistant-roadmap.plan.md) Phase 4 complete

(Historical grounded RAG and quality observability plans were archived with responsibility transfer on **2026-10-30** — do not re-archive them in this slice.)

**Acceptance — `docs/assistant/` consolidation (objective: lower maintenance overhead and context fragmentation; not a blanket rewrite of every file):**

1. **Inventory** — Enumerate `docs/assistant/**` (and cross-links from `docs/` that duplicate assistant policy). Classify each document: **authoritative**, **supporting reference**, **historical evidence**, **redundant**, or **superseded**.
2. **Consolidate** — Merge overlapping architecture, operational, and evaluation guidance into the smallest set of **authoritative** docs. **Authoritative policy** for live operation remains this plan + [roadmap](./2026-10-30-assistant-roadmap.plan.md) (through Phase 4 close) and, post-close, the designated authoritative `docs/assistant/` set — agents must not reconstruct current policy from historical plans alone.
3. **Retire safely** — Archive under `docs/assistant/archive/` (preferred) or remove documents only when **redundant/superseded** and inbound references are updated; **preserve** meaningful historical evaluation evidence and architectural decisions (move to historical/supporting tier with dated context, not silent deletion).
4. **References and links** — Update inbound references across `docs/`, `AGENTS.md`, and plans; fix broken relative links; add supersession pointers where historical wording could be mistaken for current gates (pattern: [cross-repository-corpus-eval-findings.md](../../docs/assistant/cross-repository-corpus-eval-findings.md) current-readiness banner).
5. **Phase 5 entry** — [evaluation-observability.md](../../docs/assistant/evaluation-observability.md) and [architecture-direction.md](../../docs/assistant/architecture-direction.md) (or their post-consolidation successors) clearly state where ongoing ops, post-curation ingest/eval, and owner decisions **O5–O7** live without rereading archived `.cursor/plans/`.

**Non-goals for this slice:** New implementation; changing retrieval fixtures/thresholds; making consolidation a **`operational-acceptance`** or public re-enable gate; introducing a new phase or child plan solely for docs hygiene.

---

## Agent prompts (copy/paste for Cursor) — active slices only

The [Reopening checklist (reference)](#reopening-checklist-reference) and [Transferred obligations](#transferred-obligations-historical-plans) tables are operator reference — not greenfield implementation specs.

### reopening-checklist

```text
@.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md

Implement slice reopening-checklist only. Do not run operational-acceptance or plan-closure.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: Phases 3 and 3.1 milestones complete — archived 03 and 03.1 plans; playwright-assistant-smoke on main. Do not start before 3.1 plan-closure merges.

Deliverables: docs/assistant/production-reopening.md per slice acceptance (includes production reopening sequence); env toggle tests/docs as needed. No new Playwright in this PR. Mark reopening-checklist completed in plan frontmatter in this PR.

Verification: npm run lint, typecheck, test, build; confirm test:e2e already includes assistant spec from Phase 3.1.
```

### operational-acceptance

```text
@.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md

Run manual verification gate operational-acceptance only.

Authority: Manual verification gate — fill Operational acceptance record; docs-only PR allowed after pre-reopen readiness WITHOUT marking slice completed; mark operational-acceptance completed in frontmatter ONLY after post-enable verification pass; no implementation PR.

Topology: N/A — manual verification only; do not open an implementation PR for this slice.

Do not set production ASSISTANT_PUBLIC_ENABLED=true without explicit operator approval in session (after pre-reopen readiness recorded).

Prerequisites: reopening-checklist on main; Phases 3 + 3.1 archived; production public-off (O2) for part 1.

Deliverables: Part 1 — Phase A + pre-reopen Phase B + Pre-reopen readiness approval (O6 retrieval-eval verdict in record). Part 2 — after operator-approved redeploy with ASSISTANT_PUBLIC_ENABLED=true, post-enable production live generation (V4c) + final Verdict and Operator sign-off. Optional .agent-runs/assistant-reopening/ supplement only.

Verification: Part 1 — Phase A steps including retrieval-eval (O6 x/12 + baseline 6/6; Vitest y/25 informational); prod public-off maintenance/503 checks. Part 2 — post-enable production URL live generate smoke (O4/V4c). Do not relax eval fixtures. Do not mark slice completed until part 2 passes. Any scored-positive failure beyond documented agent-memory-corpus-gap or Vitest worse than 24/25 → stop and escalate.
```

### plan-closure

```text
@.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md

Execute only plan-closure after `operational-acceptance` slice is `completed` (part 2 post-enable verification) and production re-enable. plan-closure does not gate re-enable.

Authority: Open PR only — docs-only; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: archive this plan; update architecture-direction, rag-generation-direction, generation-eval-findings, cross-repository-source-inventory; complete docs/assistant consolidation acceptance (inventory classify authoritative|supporting|historical|redundant|superseded, consolidate overlaps, retire safe redundant docs, fix inbound links, Phase 5 authoritative entry points); roadmap Phase 4 complete.

Do not start consolidation before `operational-acceptance` slice `completed` (part 2) and production re-enable. Consolidation is not a reopen gate.

Verification: npm run validate:plans (or CI Validate plans job); link-check or manual verify for edited docs/assistant paths; consolidation inventory recorded in PR description (table or short appendix — not a new long-lived artifact unless merged into docs).
```

---

## Resumption checklist (Phase 4)

1. Confirm Phases **3 + 3.1** milestones complete ([roadmap gates](./2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4)).
2. Confirm production **`ASSISTANT_PUBLIC_ENABLED=false`** (O2) through pre-reopen readiness (part 1).
3. Merge `reopening-checklist` if not on `main` — **only after** step 1.
4. Phase 4A — operator-approved production ingest; fill operational record Phase A rows.
5. Phase 4B pre-reopen (public-off) — record **Pre-reopen readiness approval** (slice still **pending**).
6. **Explicit operator approval** → production `ASSISTANT_PUBLIC_ENABLED=true` + redeploy.
7. **Post-enable verification** — on pass mark `operational-acceptance` **completed**; on fail rollback to `false` ([sequence](#production-reopening-sequence)).
8. `plan-closure` when convenient — **does not** block step 6.
