---
name: Assistant conversational UI
overview: Phase 3 child plan — conversational UI verification. Archived 2026-12-16 after functional-verification sign-off and plan-closure.
todos:
  - id: conversational-ui
    content: "PR: session transcript, sticky composer, prose + inline [n] citations, Sources & attribution details; no API/RAG changes"
    status: completed
  - id: functional-verification
    content: "Manual verification gate — local live generate API (preferred); record pass/fail in Verification record below; preview only for deployment-specific behavior"
    status: completed
  - id: plan-closure
    content: "Required docs-only PR after functional-verification pass — # Shipped note, archive plan, optional prior-art.md UX addendum"
    status: completed
isProject: false
---

# Shipped

**Archived 2026-12-16.** Phase 3 milestone complete on `main` after [functional-verification sign-off](https://github.com/mastermichaelt/portfolio/pull/184) (`d3c7c35c723e972988f8b05fc0ec31ce4afd9dcb` tested; [Verification record](#verification-record)) and this `plan-closure`.

| Slice                     | Delivered                                                                                                                                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conversational-ui`       | Session transcript, sticky composer, inline citations — [PR #104](https://github.com/mastermichaelt/portfolio/pull/104); fail-closed nav [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) |
| `functional-verification` | Manual gate — blocking Verification record signed 2026-12-16 — [PR #184](https://github.com/mastermichaelt/portfolio/pull/184)                                                                           |
| `plan-closure`            | This archive; [roadmap](../2026-10-30-assistant-roadmap.plan.md) Phase 3 marked **complete**                                                                                                             |

**Exit criteria verified:** Stateless `POST /api/assistant/generate` per turn; functional transcript, grounding, abstention, and error paths per [Verification record](#verification-record). Presentation polish deferred to Phase 3.1. Phase 4 entry still requires Phase 3.1 milestone complete.

# Assistant conversational UI

## Reconciliation baseline

| Field                              | Value                                                                                                                                                                                                                                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Reconciliation date**            | 2026-12-09                                                                                                                                                                                                                                                                                        |
| **Reconciliation baseline commit** | `f0c011995ab00f8ad1ac98143fe20d5ab8972b40` — merge of [PR #166](https://github.com/mastermichaelt/portfolio/pull/166) (Phase 2 `plan-closure`); Phase 2 verification [PR #165](https://github.com/mastermichaelt/portfolio/pull/165). Planning anchor only — record **commit tested** separately. |
| **Prerequisite**                   | Phase 2 complete — **do not reopen** Phase 2                                                                                                                                                                                                                                                      |

**Implementation vs milestone:** `conversational-ui` marks **shipped UI scope** on `main`. **Technical acceptance:** `functional-verification` pass in the [Verification record](#verification-record). **Roadmap Phase 3 complete:** technical acceptance **and** merged **`plan-closure`** (this plan in `archive/`). Phase **3.1** starts after Phase 3 milestone; Phase **4** requires Phases **3 and 3.1** complete ([roadmap gates](../2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4)). Do not treat `conversational-ui: completed` as Phase 3 roadmap complete.

## Reconciliation findings (2026-12-09)

| Topic                                                               | Verdict                                                                                                              | Evidence                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conversational UI scope                                             | **Substantially complete**                                                                                           | [PR #104](https://github.com/mastermichaelt/portfolio/pull/104); follow-ups `7c53f5c`–`41660fa`, scroll/clear/single-flight on `main`                                                                                                                                                                                                                                                                |
| Session-local multi-turn **presentation**                           | **Shipped**                                                                                                          | `components/assistant/AssistantExperience.tsx`, `AssistantTranscript`, `AssistantComposer`                                                                                                                                                                                                                                                                                                           |
| Contextual multi-turn **AI** (model memory, prior turns in request) | **Deferred post-reopen** ([roadmap O1](../2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-09)) | Stateless `POST` today — [`postAssistantGenerate`](../../lib/assistant/client/post-generate.ts); separate plan required before implementation                                                                                                                                                                                                                                                        |
| Public API contract after Phase 2                                   | **Compatible** — no UI parser drift                                                                                  | `lib/assistant/api/public-envelope.ts` + `parseAssistantGenerateSuccessBody`                                                                                                                                                                                                                                                                                                                         |
| Automated UI/unit coverage                                          | **Partial**                                                                                                          | `tests/assistant-ui.test.ts`, `assistant-single-flight.test.ts`, `assistant-transcript-scroll.test.ts` — helpers/reducer; **no** Playwright `/assistant` spec                                                                                                                                                                                                                                        |
| Request-body contract test                                          | **Out of Phase 3 scope**                                                                                             | No new automated `{ question }`-only fetch assertions this milestone; **manual** DevTools check in [Verification record](#verification-record). Independent of [roadmap O1](../2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-09) (contextual multi-turn only). See [roadmap contract-testing note](../2026-10-30-assistant-roadmap.plan.md#playwright-coverage-phases-3--5). |
| Unused legacy components                                            | **Known, no cleanup slice**                                                                                          | `AssistantQuestionForm.tsx`, `AssistantAnswerPanel.tsx` unreferenced — remove only during future UI work                                                                                                                                                                                                                                                                                             |
| Production operational acceptance                                   | **Phase 4** — not Phase 3                                                                                            | [04-production-reopening](../2026-10-30-assistant-04-production-reopening.plan.md) `operational-acceptance`                                                                                                                                                                                                                                                                                          |

### Reconciliation findings (2026-12-11 — retrieval; informational for Phase 3)

Post–[PR #168](https://github.com/mastermichaelt/portfolio/pull/168) production ingest and retrieval diagnostics ([roadmap — Retrieval regression reconciliation](../2026-10-30-assistant-roadmap.plan.md#retrieval-regression-reconciliation-2026-12-11)). **Does not reopen** `conversational-ui` or change API/RAG contracts.

| Topic                                       | Verdict                                                                                                                                                                                                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `assistant-retrieval-eval` after Dec ingest | **11/12** scored positives ( **`agent-memory-corpus-gap`** fails); **6/6** baseline; Vitest **24/25** informational only ([metric defs](../../docs/assistant/cross-repository-corpus-eval-findings.md#retrieval-eval-metrics-definitions)); Savepoints units indexed unchanged |
| Blocks Phase 3 UI sign-off?                 | **Owner-approved O5: No** — known retrieval regression does **not** block Phase 3 verification or closure; [§10 non-goals](#10-explicit-non-goals) unchanged                                                                                                                   |
| Phase 3 action                              | Record **informational** retrieval row in [Verification record](#verification-record) when local DB matches post-curation ingest (counts, eval verdict, 2+ smoke queries)                                                                                                      |
| Production reopen gate                      | **Owner-approved O6** in [04 plan](../2026-10-30-assistant-04-production-reopening.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression) — not Phase 3                                                                                                            |

**Verification policy (owner-approved 2026-12-16 — [roadmap V1–V3](../2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-16--verification-and-phasing)):** **`functional-verification` may combine local and protected Preview** in **one** sign-off when every **blocking** row is satisfied — record **commit tested** once and list **environments per row** in the Notes column; **do not** re-run identical checks in both environments without cause. Local: `npm run dev` + `DATABASE_URL` + `OPENAI_API_KEY` + `ASSISTANT_PUBLIC_ENABLED=true`. Preview: deployment-specific behaviour (fail-closed nav, [PR #182](https://github.com/mastermichaelt/portfolio/pull/182), Deployment Protection, CDN). **Production** visitor generation is Phase 4 only. **Presentation** polish (viewport density, citation verbosity) defers to Phase 3.1 — **not** a waiver for **functional** defects (contract, grounding, abstention, errors, stateless POST, a11y for shipped behaviour). At Phase 3 closure this was named slice **`design-review`**; **active execution** uses **`theming-gate`** + **assistant-ui adoption** per [03.1 plan](../2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md).

### Phase 3.1 slice name — historical note (2026-12-16)

This archived plan records **Phase 3** evidence as it was signed off. References below to **`design-review`** are **historical** (roadmap V2 at closure). Do **not** start `design-review` — follow the active [03.1 plan](../2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md) (`theming-gate`, `assistant-ui-adoption`, …).

### Resolved owner decisions (2026-12-16 — Phase 3 verification)

| ID     | Decision                                                                                                                                                                                                | Planning implication                                                                                                                                     |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **V1** | Combined **local + protected Preview** allowed for Phase 3 sign-off                                                                                                                                     | One Verification record; per-row environment in Notes; single commit tested on sign-off                                                                  |
| **V2** | **Citation/evidence presentation** deferred to Phase 3.1 (historical slice id: `design-review`; **active:** `theming-gate` — [03.1](../2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md)) | Phase 3 rows still require **functional** inline refs, collapsed Sources panel, and API-driven links — not “pretty enough”                               |
| **V3** | Phase 3 vs 3.1 boundary                                                                                                                                                                                 | **Functional** failures **block** Phase 3; Phase 3.1 does **not** absorb broken transcript states, wrong API usage, or missing abstention/error handling |

### Reconciliation findings (2026-12-16 — PR #182 + protected Preview)

| Topic                             | Verdict                                                          | Evidence                                                                                                                                                                                                                                                 |
| --------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fail-closed public access         | **Shipped**                                                      | [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) on `main` — only `ASSISTANT_PUBLIC_ENABLED=true` enables nav, `/assistant` composer, and `POST /api/assistant/generate`; [maintenance-mode.md](../../docs/assistant/maintenance-mode.md) |
| Protected Preview operating model | **Documented + exercised**                                       | Preview `true` + Production DB/OpenAI secrets; smoke per [assistant-database.md § Preview smoke test](../../docs/assistant/assistant-database.md#preview-smoke-test-protected-deployments)                                                               |
| Live generation on Preview        | **Partial evidence** (2026-12-16)                                | Protected Preview: Assistant in nav, composer, grounded answer with citations for portfolio smoke question — **not** full [Verification record](#verification-record) sign-off                                                                           |
| Observed UX gaps                  | **Phase 3.1** (presentation only; historical id `design-review`) | Viewport utilisation, scroll polish, composer spacing, citation/evidence **density** — [03.1 plan](../2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md); **not** an excuse to skip Phase 3 functional rows                                 |

**Production public generation (roadmap O2):** Keep **production** public-off through Phase 4 **`operational-acceptance` part 1** (pre-reopen readiness); re-enable only after separate operator approval and explicit `ASSISTANT_PUBLIC_ENABLED=true`; slice **`completed`** after **part 2** post-enable verification ([04 record](../2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record)). This plan does not change production env.

Record outcomes in [Verification record](#verification-record) — this plan is the **required** durable evidence store (Savepoints/gitignored notes may supplement only).

### Before running functional-verification

1. `git fetch origin` and test from **current** `origin/main` (or the commit you intend to sign off).
2. **Lightweight drift check:** if `components/assistant/`, `lib/assistant/ui/`, `lib/assistant/client/post-generate.ts`, or `lib/assistant/api/public-envelope.ts` changed materially since the last signed record, re-run affected checklist rows.
3. Record the **commit tested** (full SHA) in the sign-off row — the reconciliation baseline commit is **not** a substitute for the tested commit.

## Verification record

Complete when `functional-verification` runs. **Do not** mark the slice `completed` until all blocking items pass and the sign-off row is filled.

**Environment routing (owner-approved V1):** Use **Local**, **Preview**, or **Local or Preview** as listed below. For combined sessions, satisfy each blocking row once in the **most appropriate** environment; note which environment in **Notes / date**. Preview satisfies deployment-only rows; live generate / contract rows may be proven on Preview or local when secrets and index match.

| Row class                                   | Typical environment                                          |
| ------------------------------------------- | ------------------------------------------------------------ |
| CI-equivalent (`lint`, `test`, …)           | **Local** at commit under test                               |
| Fail-closed nav + protected deploy          | **Preview** (or local with flag off/on matrix if simulating) |
| Live generate, abstention, stateless POST   | **Local or Preview**                                         |
| Sticky composer / 375px (functional layout) | **Local or Preview**                                         |
| Maintenance / 503 error path                | **Local** (toggle flag or offline) preferred                 |

### Partial verification evidence (does not replace sign-off)

| Date       | Commit                                                                                                       | Environment                  | What was verified                                                                                                                                                                              | Notes                                                                                                                                                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-16 | `97c79cf2072131038b43e7db010d6ea677c3bbce` ([PR #182](https://github.com/mastermichaelt/portfolio/pull/182)) | Protected **Vercel Preview** | Nav shows Assistant with `ASSISTANT_PUBLIC_ENABLED=true`; `/assistant` composer; live `POST /api/assistant/generate` → grounded answer with citations (e.g. portfolio projects smoke question) | Credit toward blocking rows per [environment routing](#verification-record); **sign-off** still requires all blocking rows pass (V1 combined session OK). Presentation-only gaps → Phase 3.1 (V2/V3; active [03.1](../2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md)). |

| Check                                                                                                                                                                                                                                               | Environment                               | Pass? | Notes / date                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint` + `typecheck` + `npm test` at commit under test                                                                                                                                                                                      | Local CI-equivalent                       | ☑     | **2026-12-16** — `lint` + `typecheck` local; `npm test` / `test:coverage` green on GitHub CI run [49702617592](https://github.com/mastermichaelt/portfolio/actions/runs/49702617592) at `d3c7c35` (no `DATABASE_URL` in CI). Local `npm test` with secrets runs retrieval integration: **24/25** (known `agent-memory-corpus-gap`; informational).                   |
| Multi-turn transcript: user row → loading → success/error/abstention                                                                                                                                                                                | Local or Preview                          | ☑     | **2026-12-16 Local** — Codenames suggested Q → loading → success; subject-less follow-up turn; private-unpublished Q → **Limited answer** abstention row; fetch-blocked → error row.                                                                                                                                                                                 |
| Network: each turn **one** `POST /api/assistant/generate` with body `{ "question": "<current only>" }`                                                                                                                                              | Local or Preview DevTools                 | ☑     | **2026-12-16 Local** — DevTools `fetch` hook on turn 2: body `{"question":"What technologies does it use?"}` only (prior transcript not sent). Turn 1 single POST via chip (same client).                                                                                                                                                                            |
| Grounded success: inline `[n]`, Sources & attribution collapsed, links only when `source_url` present                                                                                                                                               | Local or Preview live API                 | ☑     | **2026-12-16 Local** — inline `Source N:` link `aria-label`s; **Sources & attribution** `<details>` closed by default on success; usage footer on success only.                                                                                                                                                                                                      |
| Abstention: callout + `claims[]` when API returns abstained                                                                                                                                                                                         | Local or Preview live API                 | ☑     | **2026-12-16 Local** — **Limited answer** callout + uncertain claim copy on unpublished-private question; claims rendered (no empty bubble).                                                                                                                                                                                                                         |
| Error path: user message retained; no usage footer on error                                                                                                                                                                                         | Local (offline or 503 maintenance)        | ☑     | **2026-12-16 Local** — simulated `fetch` failure → **Something went wrong** callout; user question retained; no token footer. Maintenance UX without `ASSISTANT_PUBLIC_ENABLED` (no composer) at session start.                                                                                                                                                      |
| Subject-less follow-up weak/ambiguous answer; disclaimer + subject hint visible                                                                                                                                                                     | Local or Preview live API                 | ☑     | **2026-12-16 Local** — after “What technologies does it use?” following Codenames turn: grounded tech-stack answer (retrieval still strong); stateless disclaimer + “name the subject” hint visible throughout.                                                                                                                                                      |
| Desktop + **375px** sticky composer; transcript **scrollable** (states work)                                                                                                                                                                        | Local or Preview                          | ☑     | **2026-12-16 Local** — 375×812 emulation: sticky **Send** + composer at bottom; transcript scrolls above.                                                                                                                                                                                                                                                            |
| A11y spot-check (one turn): `Conversation` log, citation `aria-label`, focus after success                                                                                                                                                          | Local or Preview                          | ☑     | **2026-12-16 Local** — `aria-label="Conversation"` on transcript (`AssistantTranscript`); citation links expose `Source N: …` labels in a11y tree on success turn.                                                                                                                                                                                                   |
| Evaluation disclosure copy matches `ASSISTANT_EVALUATION_ENABLED`                                                                                                                                                                                   | Local                                     | ☑     | **2026-12-16 Local** — with `DATABASE_URL` (evaluation enabled): “Questions and responses may be stored…” + removal link to About.                                                                                                                                                                                                                                   |
| Server evaluation persist fail-open (optional DB row check)                                                                                                                                                                                         | Local + `DATABASE_URL`                    | ☐     | **Optional — skipped** (fail-open contract covered by unit tests; no manual DB row read this session).                                                                                                                                                                                                                                                               |
| **Informational — retrieval index** (post-curation ingest on DB under test; **does not block** UI sign-off — [roadmap O5](../2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-11--retrieval-regression) owner-approved **No**) | Local or production mirror `DATABASE_URL` | ☑     | **2026-12-16 Local DB** — **314** `assistant_retrieval_units`; `okf_bundle_sha256` **`297c10c3059632c81595c4b046580c108e83003fd4c91857cb9c3604c86b6030`** (ingest `2026-12-13`). Scored positives **11/12** (`agent-memory-corpus-gap` fails); baseline **6/6**; Vitest **24/25**. Smoke: `assistant:retrieve` “Codenames AI”, “Savepoints durable agent learnings”. |

**Sign-off:** ☑ Pass — verifier: Cursor agent (functional-verification) — date: 2026-12-16 — commit tested: `d3c7c35c723e972988f8b05fc0ec31ce4afd9dcb` — environments exercised: **Local** (dev `ASSISTANT_PUBLIC_ENABLED=true` override + maintenance without flag); **Production** `michaeltruong.ai` fail-closed (nav omits Assistant, maintenance UX, deploy `d3c7c35`); **Protected Preview** live generate credited to partial evidence row below (`97c79cf`, not re-run on `d3c7c35` preview URL this session — docs-only delta on `main`).

**On pass:** Mark `functional-verification` `completed` in frontmatter in the same PR that records the sign-off (docs-only update allowed) or a follow-up docs PR before `plan-closure`.

## Roadmap reconciliation (2026-10-30)

**Authoritative sequencing:** [2026-10-30-assistant-roadmap.plan.md](../2026-10-30-assistant-roadmap.plan.md) — **Phase 3**.

## Parent plan

|                         |                                                                                                                                                                                                                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap**      | [2026-10-30-assistant-roadmap.plan.md](../2026-10-30-assistant-roadmap.plan.md)                                                                                                                                                                                                        |
| **Phase**               | **3** — Conversational UI verification                                                                                                                                                                                                                                                 |
| **Phase objective**     | Reconcile and verify conversational UI against consolidated backend (UI already shipped).                                                                                                                                                                                              |
| **Entry criteria**      | Phase 2 complete — **met** (2026-12-09 — [PR #165](https://github.com/mastermichaelt/portfolio/pull/165) `architecture-verification`; Phase 2 child plan archived [PR #166](https://github.com/mastermichaelt/portfolio/pull/166)).                                                    |
| **Dependencies**        | Phase 2 on `main`; **do not reopen Phase 2**. `functional-verification` is required regardless of whether the public API envelope changed since shipping.                                                                                                                              |
| **Completion criteria** | **Technical acceptance:** `functional-verification` pass recorded below. **Milestone complete:** technical acceptance + merged **`plan-closure`** docs-only PR (plan archived). Verification may complete before closure merges, but **Phase 4 entry requires merged `plan-closure`**. |

| Item                      | Status                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `conversational-ui` slice | **Shipped** on `main` ([PR #104](https://github.com/mastermichaelt/portfolio/pull/104); hardening on `main`) — **implementation only** |
| `functional-verification` | **Complete** — sign-off [Verification record](#verification-record) 2026-12-16 at `d3c7c35`                                            |
| `plan-closure`            | **Complete** — archived 2026-12-16                                                                                                     |
| This plan                 | **Archived** — historical reference only                                                                                               |

**Sequential gates:** Record technical acceptance when `functional-verification` passes. Open 03 `plan-closure` only after that pass. **Do not** start Phase **3.1** or Phase 4 until **`plan-closure` merges** and this plan lives under `archive/`. Phase 4 requires Phase **3** and **3.1** milestones complete ([roadmap gates](../2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4)).

**Goal:** Make `/assistant` feel like a **conversation** (visible turns, scrollable thread, persistent composer) while the backend remains **stateless** — one independent `POST /api/assistant/generate` per submitted question, no model memory, no streaming, no retrieval changes.

**Relationship to [Assistant grounded RAG generation](./2026-10-08-assistant-grounded-rag-generation.plan.md):** `generation-ui` (PR #103) delivered the first grounded answer surface. **Operational acceptance** and milestone closure were **transferred** to [Phase 4 production reopening](../2026-10-30-assistant-04-production-reopening.plan.md) (2026-10-30). This document is a **distinct product-design follow-up**; it does not reopen generation contract, API, Drizzle, ingest, or eval slices.

**Direction:** [rag-generation-direction.md](../../docs/assistant/rag-generation-direction.md) (deferred AI-first homepage remains out of scope).

## Locked product decisions (2026-10-29)

| Topic                     | Decision                                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transcript                | **Full session-local transcript** — visible exchanges are central to a conversational feel                                                              |
| Composer                  | **Multiline textarea** — **Enter** submits; **Shift+Enter** inserts a newline                                                                           |
| Attribution metadata      | **Collapsed by default** in expandable **“Sources & attribution”** — readable answers first; inspectable evidence on demand                             |
| Citations                 | **Visible in the answer** — numbered inline refs (e.g. `[1]` `[2]`), clickable when `source_url` is present; **not** hidden behind the expandable panel |
| Mobile composer           | **Sticky** at bottom of the assistant shell, with safe-area padding and scroll safeguards so content is not obscured                                    |
| Intro after first message | **Hide** — transcript becomes the primary interface once interaction begins                                                                             |
| Implementation sequence   | **After PR #103 (`generation-ui`) merges** to `main` — functional foundation and visual redesign stay independently reviewable                          |

**Naming:** Use **“Sources & attribution”** (not “confidence”) — `evidence_supported`, `evidence_inferred`, etc. describe the **basis** of a claim, not a calibrated probability.

---

## Historical implementation reference (shipped — not active execution)

Sections **1–11** (problem statement through verification strategy), component tables in **§5–6**, and **§9 acceptance criteria** document the **2026-10-29** implementation delivered in [PR #104](https://github.com/mastermichaelt/portfolio/pull/104). **Do not re-execute** those stages. Active work is only [functional-verification](#slice--functional-verification), [plan-closure](#slice--plan-closure), and the matching [agent prompts](#agent-prompts-copypaste-for-cursor) below.

---

## 1. Problem statement and intended user experience

### Problem

The shipped `/assistant` layout reads as **form → status line → structured report**: labeled textarea, “Ask” button, global loading copy, then a claim-by-claim panel with prominent attribution labels. Functionally correct and inspectable, but cognitively closer to submitting a ticket than talking to an assistant.

### Intended experience

Visitors should recognize a **chat-shaped interaction**:

| Phase     | Visitor perception                                                                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Land      | Short grounded intro (hidden after first send), suggested starters, obvious “type here” composer, trust cue that answers cite published work  |
| Ask       | Their words appear as a **user message**; assistant shows **in-thread loading**; composer stays usable (disabled while in flight, not hidden) |
| Answer    | One cohesive **assistant message** (readable prose flow) with **verifiable citations** without audit-report noise                             |
| Follow-up | Prior turns remain **visible for the page session**; each new question is clearly **independent** (no implied memory)                         |
| Leave     | No persisted history; refresh clears the thread                                                                                               |

Success is **UX and layout**, not new model capabilities.

---

## 2. Observations from prior art (nyaomaru-portfolio)

**Source inspected:** live site [https://nyaomaru-portfolio.vercel.app/](https://nyaomaru-portfolio.vercel.app/) via browser (Oct 2026). Repo notes in [prior-art.md](../../docs/assistant/prior-art.md) cover RAG mechanics; this section covers **rendered UX only**.

### Directly observed

| Behavior               | Evidence                                                                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entry point**        | Assistant-like interaction lives on the **homepage**, not a separate `/assistant` route. Primary nav: Home, Profile, Articles, Game.            |
| **Initial state**      | Terminal widget titled “nyaomaru is?” with welcome copy, command hints (`who / skills / …`), and prompt “What would you like to know about me?” |
| **Composer**           | Single-line input at bottom of terminal; placeholder “Type a command to learn more about me…”; submissions prefixed with `>` in the transcript  |
| **Command + NL input** | `help` → short guidance; `skills` → bulleted answer; full sentence “What is your experience with React?” → fluent prose answer (RAG path)       |
| **Transcript**         | Prior user lines and responses **accumulate** in the scrollable terminal body; **Reset terminal** clears history                                |
| **Response shape**     | Plain prose / bullets; **no visible citations**, attribution badges, or token usage                                                             |
| **Visual language**    | Retro terminal (monospace, green-on-dark); resizable terminal frame; optional ASCII art toggle                                                  |
| **Mobile (375px)**     | Header collapses to **Open menu** + icon row; terminal remains on homepage (full-width widget)                                                  |

### Inferred (not independently verified)

| Behavior           | Basis                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Loading indicator  | RAG answers returned within a few seconds with **no loading text captured**; a spinner or “…” may exist but was not observed |
| Suggested starters | Hints are **inline copy**, not clickable chips — users must type commands                                                    |
| Keyboard           | Enter likely submits (used successfully); explicit send button **not** seen                                                  |
| Focus after reply  | Input stays at bottom; **auto-scroll** likely on new output (scrollbar present after multi-turn)                             |

### Not verified / absent

| Item                              | Status                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| Dedicated assistant URL           | No `/assistant` visited successfully as a separate product surface                                |
| Claim-level attribution           | Not shown                                                                                         |
| Source links                      | Not shown                                                                                         |
| Abstention UX                     | Not triggered                                                                                     |
| Streaming                         | Not observed                                                                                      |
| Cross-page history                | Profile route is a **carousel**, not chat; transcript appears **homepage-only**                   |
| Accessibility tree for transcript | Terminal output not exposed as discrete message nodes in snapshot (text read via DOM `innerText`) |

Screenshots from the session: homepage welcome, `help` turn, `skills` + natural-language turn, mobile homepage.

---

## 3. Comparison with our current UI (PR #103 / `generation-ui`)

| Dimension                | nyaomaru (homepage terminal)   | Our `/assistant` today                                                                         |
| ------------------------ | ------------------------------ | ---------------------------------------------------------------------------------------------- |
| Information architecture | Chat on home                   | Dedicated `/assistant` + nav (per generation plan — **keep**)                                  |
| Turn visibility          | User `>` lines + answers stack | Only **latest** answer; question stays in form field                                           |
| Composer                 | Always bottom of widget        | Form **above** answer panel                                                                    |
| Answer presentation      | Continuous prose               | **Per-claim articles** with uppercase attribution labels                                       |
| Citations                | None visible                   | **Authoritative** `source_label` / `source_url` from API                                       |
| Grounding transparency   | Implicit                       | Explicit intro + attribution taxonomy                                                          |
| Loading                  | Not observed                   | Global status under form                                                                       |
| Session history          | Yes (until reset)              | No transcript                                                                                  |
| Design system            | Terminal aesthetic             | Portfolio tokens ([design-system.md](../../docs/design-system.md), `app/styles/assistant.css`) |
| API                      | `{ question }` → answer string | `claims[]`, abstention, `usage` — **richer contract we keep**                                  |

**Reuse (do not rebuild):** `postAssistantGenerate`, `parseAssistantGenerateSuccessBody`, `AssistantCitationLinks`, `AssistantUsageFooter`, `SafeClaimText`, attribution copy, suggested question list, abstention messages, existing CSS tokens/patterns where they still fit.

**Replace or re-layer:** `AssistantExperience` state model (single `UiState` → transcript + in-flight turn), layout order (intro → thread → composer), `AssistantQuestionForm` presentation (composer chrome), optional demotion of per-claim **visible** chrome.

---

## 4. Recommended interaction model and rationale

### Layout (desktop and mobile)

```text
┌─────────────────────────────────────┐
│ Intro + starters (first paint only) │
├─────────────────────────────────────┤
│ Scrollable transcript (flex-grow)     │
│   [user message]                      │
│   [assistant loading | answer | err]  │
│   …                                   │
├─────────────────────────────────────┤
│ Sticky composer (multiline + submit)  │
│ Stateless hints (muted, persistent)   │
└─────────────────────────────────────┘
```

**Rationale:**

- **Transcript-first** matches chat mental models without faking multi-turn intelligence.
- **Composer after thread** mirrors nyaomaru’s bottom input and common chat UIs; **sticky on mobile** (locked) keeps input reachable without scrolling past prior answers — pad for safe-area and ensure the transcript scrolls above the sticky block.
- **Intro hidden after first message** (locked) — the thread is the interface; suggested starters hide with the intro.

### Session-only history (locked: full transcript)

Append each completed turn to an in-memory list: `{ id, question, status, answer?, error?, usage? }`.

- Follow-up questions feel natural when prior turns stay visible.
- History is **presentational only** — each API call sends **only** the current question string.

**Stateless UX caution:** A visible transcript can imply coreference (“What technologies does it use?”) even though the model receives no prior turns. Mitigate with copy, not backend memory:

1. **Disclaimer (persistent near composer):** Each question is answered independently from published sources; earlier messages are not sent to the model.
2. **Actionable hint (same area):** Include the subject when asking a new question (e.g. name the project or topic).

Optional **Clear conversation** control (stage 1) resets session state without a full page refresh — distinct from nyaomaru’s terminal reset metaphor.

### Stateless honesty (copy)

Avoid language that implies memory, threads, or “continuing the conversation.” Pair factual disclaimer with the **subject-naming** hint above so visitors know how to phrase follow-ups that work without model context.

### Suggested questions

- **Before first send:** show current chip list (unchanged content from `ASSISTANT_SUGGESTED_QUESTIONS`).
- **After first send:** collapse to a secondary “Ask another…” control or hide until composer empty — avoids competing with transcript.

### Loading

Render an **assistant-side placeholder** in the transcript (“Searching evidence…”) rather than only a detached status line. Disable composer submit during flight; keep textarea focusable for a11y. Reuse spinner styling from `.assistant-spinner`.

### Errors

Insert an **assistant-role error message** in the thread (reuse callout styles) plus retain user message. Do not discard the user turn.

### Abstention

Keep abstention callout **inside** the assistant message bubble; still render `claims[]` when present per contract.

---

## 5. Component changes and reuse

| Piece                                        | Action                                                                                                                                  |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `AssistantExperience`                        | Own `messages[]`, `pendingTurn`, composer state; orchestrate append + scroll                                                            |
| **New** `AssistantTranscript`                | `role="log"` or labelled region, scroll container, `scrollIntoView` on new assistant content                                            |
| **New** `AssistantUserMessage`               | Question text, timestamp optional (skip if not design-system)                                                                           |
| **New** `AssistantAssistantMessage`          | Wrapper for success / abstention / error / loading                                                                                      |
| **New** `AssistantComposer`                  | Evolve from `AssistantQuestionForm` — multiline textarea; **Enter** submit, **Shift+Enter** newline; sticky wrapper on narrow viewports |
| **New** helpers                              | Turn list reducer; **citation numbering** across claims in one assistant message (stable `[n]` ↔ citation metadata)                     |
| `AssistantAnswerPanel`                       | Narrow to assistant bubble contents; may split **`AssistantMessageBody`** (prose-first claims)                                          |
| `AssistantClaimList` / `AssistantClaimBlock` | **Reuse**; add prop `presentation?: "inspectable" \| "conversational"`                                                                  |
| `AssistantSuggestedQuestions`                | Reuse; parent controls visibility                                                                                                       |
| `AssistantUsageFooter`                       | Reuse per turn; stay secondary                                                                                                          |
| `app/styles/assistant.css`                   | Add transcript, message bubbles, composer sticky rules; keep token variables                                                            |

**No changes:** `lib/assistant/client/post-generate.ts`, API route, generation service, DB.

---

## 6. Proposed message and citation presentation

**Distinguish citations from attribution metadata.** Citations are the portfolio differentiator — visitors must see verifiable sources in the reading flow. Attribution labels describe how each claim relates to evidence; they belong in inspection UI, not as the primary reading surface.

### Default assistant message (always visible)

1. **Prose body:** Render `claims[]` in order as connected paragraphs inside the assistant bubble. Use `SafeClaimText` per claim; prefer paragraph breaks between claims for scannability.

2. **Inline numbered citations:** After each claim segment (or merged prose block), append **visible** reference markers `[1]`, `[2]`, … mapped to that claim’s citation list (dedupe identical `evidence_id` + `unit_id` within the message when numbering). Each marker is:
   - **Clickable** when API provides verified `source_url` (`toVisitorHref`); otherwise plain text marker with label available in the expanded list.
   - **Accessible:** link text or `aria-label` includes `source_label` where present (e.g. “Source 1: Codenames AI — Architecture”).

Example reading flow:

```text
Codenames AI generates multiple spymaster clue candidates and validates them
deterministically. A second model evaluates the candidates and selects the
safest option. [1] [2]
```

3. **Do not** hide all sources behind `<details>` only. The numbered refs are part of the default answer.

4. **`answer_text`:** Still do not render as a separate divergent path; body text must remain consistent with `claims[]` (same rule as generation-ui).

### Expandable “Sources & attribution” (default closed)

`<details>` at the bottom of the assistant bubble (summary: **Sources & attribution**):

- Numbered list aligned with inline refs: `[1] Label` (link when URL present), `[2] …`
- Per-claim **attribution** lines using existing `ATTRIBUTION_LABELS` and qualifiers for `uncertain` / `evidence_inferred`
- Optional: reuse compact `AssistantClaimBlock` layout inside the panel for auditors — **not** duplicated as the main reading surface

Uppercase mono attribution badges on every paragraph remain **out of scope** for the default view (locked).

### Usage footer

Unchanged: compact secondary line per successful turn; outside or below the expandable panel.

---

## 7. Accessibility and responsive requirements

| Requirement      | Implementation notes                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Labels           | Composer retains visible label + hint; transcript region `aria-label="Conversation"`                                                                             |
| Live regions     | Loading and new assistant content: `aria-live="polite"` on assistant message container (avoid double-announcing every claim)                                     |
| Focus            | After submit, focus stays in composer; after answer, move focus to new assistant message (`tabIndex={-1}`) — preserve current success focus pattern per **turn** |
| Keyboard         | **Enter** submits; **Shift+Enter** newline (locked); Escape does not clear thread                                                                                |
| Reduced motion   | No new animations; spinner already respects `prefers-reduced-motion`                                                                                             |
| Mobile           | Sticky composer with safe-area padding; transcript scrolls above composer; ~42rem shell; touch targets ≥44px; test 375px + desktop                               |
| Inline citations | Numbered refs keyboard-focusable when linked; list in expanded panel reachable from details                                                                      |
| Scroll           | New content scrolls into view without trapping focus inside transcript                                                                                           |

---

## 8. Loading, error, and abstention states

| State                      | Transcript behavior                                               |
| -------------------------- | ----------------------------------------------------------------- |
| Loading                    | User message committed; assistant row shows spinner + status copy |
| Success                    | Replace loading row with answer bubble + usage footer             |
| Error                      | Replace loading with error callout; user message remains          |
| Abstention                 | Success path with abstention callout atop claims inside bubble    |
| Abort (navigation unmount) | Existing abort controller cleanup unchanged                       |
| Empty submit               | Blocked at composer (unchanged)                                   |

---

## 9. Acceptance criteria

- `/assistant` presents a **scrollable transcript** of user and assistant turns for the current page session.
- Submitting appends a **visible user message** before the network call completes.
- Loading, success, error, and abstention appear as **assistant-side rows** in the transcript.
- Each turn uses **one** `POST /api/assistant/generate` with **only** that turn’s question string (verify in Network tab / test mock).
- **Intro and suggested starters** visible on first paint; **hidden after first successful or attempted send** (intro locked hidden, not collapsed).
- **Stateless disclaimer + subject-naming hint** persist near composer once interaction begins (and on first paint if copy fits idle state).
- **Inline `[n]` citations** visible in default assistant prose; clickable only with API `source_url`; expanded **Sources & attribution** panel default closed.
- **claims[]** remain the render source; no client-side URL inference; usage footer rules unchanged from generation-ui.
- Optional **Clear conversation** clears session transcript without implying server-side memory reset.
- `npm run lint`, `npm run typecheck`, `npm test` pass; extend `tests/assistant-ui.test.ts` or add lightweight render tests for transcript reducer/helpers if extracted.
- Manual check: desktop + 375px width; keyboard submit path; screen reader spot-check for one turn (document in PR).

---

## 10. Explicit non-goals

- Conversation memory, multi-turn model context, or sending prior messages in the request body
- Persistent chat history (localStorage, server threads, URL state)
- Streaming tokens
- Agentic tools or new API fields
- Retrieval, ranking, corpus, embedding, or schema changes
- Homepage integration or floating site-wide widget
- Terminal / retro chrome clone of nyaomaru
- Replacing attribution taxonomy in the API or eval harness
- Operational acceptance or generation plan closure (stays on sibling plan)

---

## 11. Implementation sequence and verification

**Recommended authority:** Open PR only — implement and open PR; do not merge unless explicitly granted.

**Topology (locked):** Branch from latest `origin/main` **after PR #103 (`generation-ui`) merges**. Do not stack conversational UI on the #103 branch for review — keep foundation and redesign independently reviewable.

### Sequence (single PR — three logical stages)

Implement in order within one slice; split into multiple PRs only if review size or risk warrants it (~400+ lines of UI logic is a guideline, not a gate).

**Stage 1 — Transcript and composer**

- Transcript model (append turns, loading replacement, error retention).
- Multiline composer: Enter submit, Shift+Enter newline.
- Submit → user row → loading row → API wiring (unchanged client contract).
- Scroll-into-view for new content; optional **Clear conversation**.
- Hide intro + suggested starters after first interaction.
- Stateless disclaimer + subject-naming hint near composer.

**Stage 2 — Response presentation**

- Prose-first assistant bubble from `claims[]`.
- Cross-claim **citation numbering** and **visible inline `[n]`** markers (links from API only).
- `<details>` **Sources & attribution** (default closed) with numbered source list + claim-level attribution.
- Abstention and error callouts inside assistant rows; usage footer per success turn.

**Stage 3 — Responsive polish**

- Sticky mobile composer (safe-area, no obscured transcript).
- Focus order, live regions, inline citation a11y.
- Empty-state → first-message transition; desktop + 375px verification.

**Verification gate (end of PR):** `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`; manual multi-turn session including a **subject-less follow-up** (document expected weak answer + copy behavior); PR screenshots.

### Verification strategy

| Layer       | What                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------ |
| Unit        | Transcript reducer, **citation index / dedupe numbering** for inline refs, parse tests unchanged |
| Integration | Optional component test for one happy-path turn sequence                                         |
| Manual      | Multi-turn session, abstention fixture question, error path (offline / 429 if available in dev)  |
| Regression  | Citation link still only from `source_url`; no usage on error                                    |

**Split PRs?** Only if review size exceeds ~400 lines of UI logic — otherwise one focused PR.

---

## Slice — conversational-ui

**Recommended authority:** Open PR only

**Rationale:** Product-design follow-up after **`generation-ui`** merges; reshapes visitor UX without changing RAG or API contracts.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Session-local chat transcript on `/assistant` with prose-first answers, visible inline `[n]` citations, expandable **Sources & attribution**, sticky mobile composer, and stateless UX copy — one independent `POST /api/assistant/generate` per turn.

**Dependencies:** PR #103 **`generation-ui`** merged to `main`. Do not start on the #103 branch for review isolation.

**Non-goals:** API/RAG/DB changes; streaming; memory; homepage integration.

**Acceptance:** Per section 9 (transcript, composer keyboard rules, inline citations, collapsed attribution panel, disclaimer + subject hint, tests green, manual desktop + 375px).

**PR boundary:** `components/assistant/*`, `app/styles/assistant.css`, tests — no generation service or route contract changes.

---

## Slice — functional-verification

**Recommended authority:** Manual verification gate

**Rationale:** Phase 3 exit is verification against consolidated `lib/assistant/generation/**` backend, not new UI implementation.

**Agent instruction:** Do not commit production mutations, paid bulk eval, or destructive DB ops. Update [Verification record](#verification-record) and frontmatter `functional-verification: completed` only after pass. Do not start `plan-closure` in the same session unless explicitly requested.

**Prerequisites:** Phase 2 complete on `main` ([#165](https://github.com/mastermichaelt/portfolio/pull/165) verification; [#166](https://github.com/mastermichaelt/portfolio/pull/166) archive); local `DATABASE_URL` + `OPENAI_API_KEY`; `ASSISTANT_PUBLIC_ENABLED` enabled for full UI path.

**Non-goals:** Production Neon ingest; Vercel production smoke; Playwright suite authorship; `{ question }` contract unit test; removal of unused `AssistantQuestionForm` / `AssistantAnswerPanel`; retrieval algorithm changes; relaxing retrieval-eval fixtures or thresholds; **mandatory** 12/12 retrieval-eval for Phase 3 exit (**owner-approved O5: No**).

**Acceptance:** All **blocking** rows in [Verification record](#verification-record) checked; sign-off filled including **environments exercised** (V1). **Informational** retrieval row recorded when DB reflects intended corpus (recommended after articles curation / ingest — see [roadmap post-curation workflow](../2026-10-30-assistant-roadmap.plan.md#phase-5--quality-iteration)). **Do not** defer **functional** failures to Phase 3.1 (V3).

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:** Required docs-only archival after Phase 3 **`functional-verification` pass**; keeps `.cursor/plans/` for active work only.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** **`functional-verification`** pass recorded in [Verification record](#verification-record); **`conversational-ui`** shipped on `main`.

**Deliverables:**

- `# Shipped` note; move plan to `.cursor/plans/archive/2026-10-29-assistant-03-conversational-ui.plan.md`; mark `plan-closure` completed.
- **Update references:** set [roadmap](../2026-10-30-assistant-roadmap.plan.md) Phase 3 to **complete**; update [04-production-reopening](../2026-10-30-assistant-04-production-reopening.plan.md) Phase 3 prerequisites to point at archived plan + Verification record; fix any stale links to this plan path under `.cursor/plans/` (not `archive/`).
- Optional nyaomaru UX paragraph in [prior-art.md](../../docs/assistant/prior-art.md).

---

## Adopt / adapt / avoid (nyaomaru UX)

| Prior art pattern | Recommendation                                                                                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Adopt**         | Scrollable transcript; user line visible before answer; composer anchored at bottom; multi-turn **visual** history; natural-language questions alongside starters                                                      |
| **Adapt**         | Portfolio design language instead of terminal chrome; dedicated `/assistant` route; rich citations + attribution instead of prose-only; explicit stateless disclaimer nyaomaru does not need                           |
| **Avoid**         | Command-only metaphor; **hiding all citations** behind expand-only UI; homepage takeover; copying green terminal aesthetic; implying persistent memory because transcript exists; labeling attribution as “confidence” |

---

## Recommended execution authority

| Slice                   | Recommended authority    | Agent instruction                                         |
| ----------------------- | ------------------------ | --------------------------------------------------------- |
| conversational-ui       | Open PR only             | **Complete** — do not reimplement.                        |
| functional-verification | Manual verification gate | Record pass in Verification record; no implementation PR. |
| plan-closure            | Open PR only             | Do not merge. Stop after opening the PR.                  |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

## Repository topology (default)

Integration branch: **`main`**. Start `conversational-ui` from latest `origin/main` (with `generation-ui` merged). PR base **`main`**; diff contains only this slice.

---

## Agent prompts (copy/paste for Cursor)

**Active prompts** — `functional-verification` and `plan-closure` only. The `conversational-ui` prompt is retained for regression context; the slice is **complete**.

### functional-verification

```text
@.cursor/plans/archive/2026-10-29-assistant-03-conversational-ui.plan.md

Run slice functional-verification only. Do not start plan-closure. Do not change POST /api/assistant/generate, generation service, retrieval, or database schema.

Authority: Manual verification gate — update Verification record and frontmatter on pass only; no implementation PR unless recording sign-off in a docs-only PR.

Topology: N/A (verification). Test from latest origin/main unless recording a specific commit in Verification record.

Prerequisites: Phase 2 complete; local DATABASE_URL + OPENAI_API_KEY; ASSISTANT_PUBLIC_ENABLED enabled.

Deliverables: complete Verification record **blocking** checklist; fill **informational** retrieval row when DB is post-curation ingested (owner-approved roadmap O5 — does not block UI sign-off or plan-closure); mark functional-verification completed in plan frontmatter when blocking rows pass.

Verification: per Verification record and environment routing — combined local + protected Preview allowed (V1); record commit once and per-row environment in Notes. Do not duplicate identical checks. Optional informational row: npm run test -- tests/assistant-retrieval-eval.test.ts; assistant:retrieve smoke — **do not** edit eval fixtures or thresholds. Functional defects block sign-off — not Phase 3.1 (V3).
```

### conversational-ui

```text
@.cursor/plans/archive/2026-10-29-assistant-03-conversational-ui.plan.md

Slice conversational-ui is COMPLETE on main (PR #104). Do not reimplement.

If investigating regressions only: compare origin/main components/assistant/* and lib/assistant/ui/* against acceptance in section 9. Run functional-verification for milestone exit instead of reopening this slice.
```

### plan-closure

```text
@.cursor/plans/archive/2026-10-29-assistant-03-conversational-ui.plan.md

Plan-closure only after Phase 3 functional verification pass (technical acceptance). Completes Phase 3 milestone for roadmap/Phase 4 entry. Do not implement UI in this PR. Do not start Phase 4 slices until this PR merges.

Authority: Open PR only — open docs PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: functional-verification pass recorded in Verification record; conversational-ui shipped on main.

Deliverables: # Shipped note; archive plan; update roadmap Phase 3 complete and 04 plan Phase 3 prerequisites/links; mark plan-closure completed; verify functional-verification and conversational-ui todos completed.

Verification: confirm Verification record sign-off before archiving; npm run validate:plans.
```

---

## Resumption checklist (Phase 3)

1. `git fetch origin` — test from current `origin/main`; run [drift check](#before-running-functional-verification) if assistant UI/API client paths changed.
2. Read [roadmap resumption checklist](../2026-10-30-assistant-roadmap.plan.md#resumption-checklist-whole-roadmap).
3. If [Verification record](#verification-record) unsigned → run `functional-verification` (combined local + protected Preview per V1).
4. After sign-off → `plan-closure` → archive; apply reference updates in deliverables above — **stop** until merged.
5. Phase 4 entry (including `reopening-checklist`): Verification record signed **and** 03 plan archived ([04 plan](../2026-10-30-assistant-04-production-reopening.plan.md)).
