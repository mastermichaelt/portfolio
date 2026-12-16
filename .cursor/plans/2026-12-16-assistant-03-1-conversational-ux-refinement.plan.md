---
name: Assistant conversational UX refinement
overview: Phase 3.1 — assistant-ui LocalRuntime adoption (stateless generate bridge + functional parity); dedicated conversational layout overhaul; mocked Playwright O3; protected Preview owner sign-off before Phase 4.
todos:
  - id: theming-gate
    content: "Manual gate — DESIGN.md theming + grounded-message UX sign-off (citations/evidence/stateless copy) before assistant-ui integration PRs"
    status: completed
  - id: assistant-ui-adoption
    content: "PR: @assistant-ui/react runtime — LocalRuntime + adapter, grounded metadata messages, legacy bespoke shell removal; functional parity only (not structural layout redesign)"
    status: completed
  - id: conversational-layout
    content: "PR: dedicated conversational UI — assistant-ui Thread/Composer reference layout; replace legacy portfolio-page chat chrome; tokens inform appearance, not interaction model"
    status: completed
  - id: playwright-assistant-smoke
    content: "PR: e2e /assistant smoke — mocked POST /api/assistant/generate; no live DATABASE_URL or OpenAI in CI (roadmap O3, moved from Phase 4)"
    status: pending
  - id: preview-owner-acceptance
    content: "Manual gate — protected Vercel Preview UX sign-off after assistant-ui-adoption (+ Playwright green on main)"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — # Shipped note, archive plan, update roadmap Phase 3.1 complete and 04 entry refs"
    status: pending
isProject: false
---

# Assistant conversational UX refinement (Phase 3.1)

## Reconciliation baseline

| Field                              | Value                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Reconciliation date**            | 2026-12-16 — runtime adoption scoped in [PR #188](https://github.com/mastermichaelt/portfolio/pull/188); structural layout overhaul authorised as `conversational-layout` (owner 2026-12-16)                                                                                                                                                                           |
| **Reconciliation baseline commit** | `97c79cf2072131038b43e7db010d6ea677c3bbce` — merge of [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) (fail-closed `ASSISTANT_PUBLIC_ENABLED`, nav visibility, Preview operating docs)                                                                                                                                                                 |
| **Prerequisite**                   | **Phase 3 milestone complete** — [03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) signed off **and** 03 plan archived via merged **`plan-closure`**                                                                                                                                                           |
| **UI integration (approved)**      | [assistant-ui](https://github.com/assistant-ui/assistant-ui) — **MIT** `@assistant-ui/react` only. **Do not** adopt `assistant-cloud`, `@assistant-ui/ai-sdk`, or the Vercel AI SDK `ai` package. Any additional package or integration path requires **explicit owner approval** before install or PR open — not agent discretion and not “documented blocker” alone. |

**Relationship to Phase 3:** Phase 3 owns **functional** verification (stateless contract, grounding, abstention, live generate path) and closure. Phase 3.1 replaces the **bespoke conversational shell** with assistant-ui while preserving backend contracts and grounded-answer presentation semantics. It is **not** a backlog for functional defects deferred from Phase 3.

**Supersedes (2026-12-16):** The prior Phase 3.1 slice model (`design-review` + CSS-only `ux-refinement`) is replaced by **assistant-ui runtime adoption**, **`conversational-layout` structural redesign**, Playwright O3, and Preview acceptance. No comparative chat-UI library evaluation is in scope.

## Problem statement

After Phase 3, the assistant **works end-to-end** on protected Preview. **`assistant-ui-adoption`** ([PR #188](https://github.com/mastermichaelt/portfolio/pull/188)) migrates off the bespoke React state machine onto **LocalRuntime** while preserving backend contracts and grounded rendering — but **retains much of the legacy visual layout** (portfolio page containing a chat form). The owner is **dissatisfied** with that interface and **authorises a substantial overhaul** in **`conversational-layout`**: a **dedicated conversational surface**, not incremental polish of the pre-3.1 shell.

## Owner design direction — conversational layout (2026-12-16)

**Intent:** A **dedicated conversational interface**, not a portfolio page with an embedded chat form.

| Topic            | Direction                                                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design reference | **Not** the current `/assistant` UI — it is a migration artifact, not a layout target                                                             |
| Non-goals        | Visual or layout **parity** with the legacy assistant interface                                                                                   |
| Change budget    | Existing assistant components, CSS, copy, and information hierarchy may be **substantially replaced or removed**                                  |
| Starting point   | assistant-ui **established Thread and Composer** reference implementations — **not** incremental edits to legacy markup                           |
| Interaction      | Prefer **established conversational UX patterns** over bespoke interaction design                                                                 |
| Styling          | Portfolio **design tokens** inform **appearance**; they **do not** constrain the **interaction model**                                            |
| Styling stack    | **No** new styling framework — existing layered CSS + tokens + assistant-ui primitives ([B4](#compatibility-decisions-owner-approved-2026-12-16)) |

**Target layout (structural — subjective aesthetic refinement remains `preview-owner-acceptance`):**

- Centred, **spacious** conversation surface
- **Independently scrolling transcript** using available viewport height effectively
- **Compact, persistent composer** with integrated send action
- **Compact welcome state** with suggested questions
- **Minimal persistent chrome** and **concise** disclosure copy
- Responsive **desktop and mobile** behaviour

**Preserve without regression:** `POST /api/assistant/generate` contract, grounding, citations, required disclosures, accessibility, operational safeguards (`ASSISTANT_PUBLIC_ENABLED`, maintenance view), and approved dependency scope (`@assistant-ui/react` MIT only).

## Locked constraints (unchanged from Phase 3)

| Topic              | Constraint                                                                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API                | **No** changes to `POST /api/assistant/generate` contract, handlers, or generation service                                                                                  |
| Retrieval / corpus | **No** ingest, ranking, embedding, or fixture changes                                                                                                                       |
| Interaction model  | **Stateless** — each generate request body remains `{ "question": "<current turn text only>" }`; thread history is **presentational** and **must not** be sent to the model |
| Public access      | **Production** remains public-off until Phase 4 gates ([roadmap O2](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-09))                            |
| Fail-closed flag   | Only `ASSISTANT_PUBLIC_ENABLED=true` enables nav, `/assistant`, and API ([maintenance-mode.md](../../docs/assistant/maintenance-mode.md), PR #182)                          |
| Cloud              | **No** assistant-cloud / managed thread persistence                                                                                                                         |

## Parent plan

|                         |                                                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap**      | [2026-10-30-assistant-roadmap.plan.md](./2026-10-30-assistant-roadmap.plan.md)                                                                                                            |
| **Phase**               | **3.1** — Conversational UX refinement (assistant-ui adoption)                                                                                                                            |
| **Phase objective**     | Ship assistant-ui **runtime** + **dedicated conversational layout**, CI-safe mocked Playwright smoke (**O3**), and owner acceptance on **protected Preview** before Phase 4.              |
| **Entry criteria**      | Phase 3 **milestone complete** (03 Verification record + merged 03 `plan-closure`).                                                                                                       |
| **Dependencies**        | Phase 3 on `main`; protected Preview env per [assistant-database.md § Hosted environments](../../docs/assistant/assistant-database.md#hosted-environments-vercel-preview-and-production). |
| **Completion criteria** | **Technical acceptance:** `preview-owner-acceptance` pass + `playwright-assistant-smoke` merged on `main`. **Milestone complete:** above + merged **`plan-closure`**.                     |

**Sequential gates:** Do not start Phase 4 `reopening-checklist` until Phase **3** and **3.1** milestones are complete ([roadmap phase gates](./2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4)). **Phase 4 reopening gates are unchanged.**

---

## Integration architecture (approved direction)

**Official reference (implement against current docs, not training-data assumptions):**

| Topic                          | Documentation                                                                                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **LocalRuntime** (preferred)   | [LocalRuntime — custom backend](https://www.assistant-ui.com/docs/runtimes/custom/local) (`useLocalRuntime`, `ChatModelAdapter`, `AssistantRuntimeProvider`)       |
| **Custom backends (overview)** | [Pick / runtimes](https://www.assistant-ui.com/docs/runtimes/pick) — use **LocalRuntime** path; do not adopt ExternalStore unless owner approves a scope departure |
| **Not in scope**               | [Assistant Cloud](https://www.assistant-ui.com/docs/cloud/overview), [`@assistant-ui/ai-sdk`](https://www.assistant-ui.com/docs/runtimes/ai-sdk/use-chat)          |

### Runtime and backend bridge

```text
app/(site)/assistant/page.tsx          (server — maintenance gate unchanged)
    └── AssistantExperience            (client — thin shell)
            └── AssistantRuntimeProvider
                    useLocalRuntime(PortfolioChatModelAdapter)
                            └── Thread (+ portfolio-styled primitives)

PortfolioChatModelAdapter.run:
  1. Read latest user message text from assistant-ui messages (ignore prior turns for API body).
  2. postAssistantGenerate(question, abortSignal)  →  POST /api/assistant/generate { question }
  3. Map success to assistant-ui assistant message:
       - Primary readable text: answer.answer_text (or equivalent public prose field)
       - Structured payload: AssistantPublicAnswer + AssistantPublicUsage on **native message metadata**
         (no parallel client store for answer envelope)
  4. Map failures to assistant-ui **native error message** UX (no silent fallback); **Phase 3 parity:** user question remains in thread; **no usage footer** on error ([03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) error row)
```

**Preferred runtime:** [`LocalRuntime`](https://www.assistant-ui.com/docs/runtimes/custom/local) + single `ChatModelAdapter`. **Do not** introduce `ExternalStoreRuntime` or any parallel message/answer store — grounded payload lives on assistant-ui **message metadata** only.

**Explicitly out of scope:** `useChatRuntime` / `@assistant-ui/ai-sdk`, streaming migration, tool-calling, attachments, voice, multi-thread persistence, Assistant Cloud.

### Statelessness and assistant-ui features

assistant-ui enables edit, regenerate, and branching by default. **Owner-approved (2026-12-16):**

| assistant-ui capability    | Phase 3.1 policy                                                                                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Multi-message thread UI    | **Keep** — presentational history only                                                                                                                    |
| Regenerate / edit / branch | **Disable in UI** — use assistant-ui's established interaction patterns minus these actions; do not design a bespoke chat chrome                          |
| Adapter POST body          | **Independently enforce** stateless `{ "question": "<latest user text only>" }` inside `PortfolioChatModelAdapter` even if runtime passes full `messages` |
| Cancel in-flight request   | **Keep** — wire `abortSignal` to `postAssistantGenerate` ([LocalRuntime](https://www.assistant-ui.com/docs/runtimes/custom/local) cancellation)           |
| Clear / reset conversation | **Keep** — use assistant-ui **native thread reset** (new thread / clear), not bespoke transcript epoch or turn-store guards                               |
| Composer submit lock       | **Keep** — rely on runtime + adapter; preserve single-flight semantics (no overlapping generates for one thread)                                          |

**Request lifecycle (behaviour, not bespoke infrastructure):** After adoption, in-flight `postAssistantGenerate` calls must abort on runtime cancel; cleared or superseded threads must not apply late responses. Implement via assistant-ui lifecycle + adapter — **do not** retain `transcript-request-guard` or custom epoch refs for parity.

Adapter contract tests (required): assert `postAssistantGenerate` receives **only** the current question string when the thread contains multiple user/assistant pairs; add cases for abort-on-reset and ignored stale responses (migrate coverage from `tests/assistant-single-flight.test.ts`). Error adapter mapping: surfaced via assistant-ui error state without usage metadata on failed turns.

### Presentation layering

| Layer                               | Responsibility                                                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| assistant-ui                        | Thread viewport, scroll follow, composer chrome, message list, loading states, a11y primitives                                                                           |
| Portfolio custom message parts      | Grounded answer: inline citation markers, collapsible sources/attribution, abstention callout, usage footer, evaluation disclosure adjacent to composer                  |
| `app/styles/assistant.css` + tokens | **`conversational-layout`:** new conversation-first layout/CSS; tokens + [DESIGN.md](../../DESIGN.md) for palette/typography — **not** legacy assistant page composition |

**Owner-approved styling (2026-12-16):** Portfolio tokens + layered CSS + assistant-ui primitives — **do not** introduce another styling system (no new Tailwind layer, no shadcn theme adoption). CLI `add thread` may scaffold primitives when restyled to the portfolio stack; headless composition is fine.

**Design decision timing:** **Structural** layout belongs in **`conversational-layout`** per [Owner design direction](#owner-design-direction--conversational-layout-2026-12-16). **Subjective** aesthetic refinement (spacing nuance, citation density, micro-polish) is **`preview-owner-acceptance`** on protected Preview. Do not defer usability sign-off past Phase 3.1 exit — satisfactory Preview UX is required before `plan-closure`.

### Retain / adapt / replace / remove

#### Retain (no behavioural regression)

| Area                       | Paths / notes                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Generate API route         | `app/api/assistant/generate/route.ts`                                                                                                                       |
| Client fetch + parse       | `lib/assistant/client/post-generate.ts`                                                                                                                     |
| Public answer types        | `lib/assistant/api/public-envelope.ts`, citation display helpers                                                                                            |
| Maintenance mode page      | `AssistantMaintenanceView`, `resolveAssistantPublicEnabled` wiring on `app/(site)/assistant/page.tsx`                                                       |
| Evaluation disclosure copy | `lib/assistant/evaluation/disclosure-copy.ts` — surface in composer footer region                                                                           |
| Stateless disclaimers      | Composer-adjacent copy from current `AssistantComposer` (wording may shorten, semantics unchanged)                                                          |
| Pure UI helpers            | `lib/assistant/ui/citation-numbering.ts`, `attribution-copy.ts`, `SafeClaimText.tsx`, `visitor-href.ts`, `format-usage-footer.ts`, `suggested-questions.ts` |
| Backend / generation tests | All `tests/assistant-generation-*`, API, retrieval, eval tests — untouched                                                                                  |

#### Adapt (move onto assistant-ui hooks / primitives)

| Current                                          | Direction                                                                                                                                |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `AssistantMessageBody`, claim/citation rendering | Custom **Assistant** message component registered in Thread (`components/assistant-ui/` or thin `components/assistant/` wrappers)        |
| `AssistantSuggestedQuestions`                    | Empty-state / welcome suggestions before first message — assistant-ui empty state or pre-thread strip (not a second composer)            |
| In-flight generate + clear conversation          | `PortfolioChatModelAdapter` + assistant-ui cancel/reset; delete `single-flight-submit.ts` / submission-lock orchestration when redundant |

#### Replace

| Current                                                                  | Replacement                                                          |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| `AssistantExperience` turn state machine                                 | `AssistantRuntimeProvider` + `useLocalRuntime`                       |
| `AssistantTranscript`, scroll effects                                    | assistant-ui Thread scroll behaviour                                 |
| `AssistantComposer`, `AssistantUserMessage`, `AssistantAssistantMessage` | assistant-ui Composer + Message primitives (styled)                  |
| Bespoke `assistant-shell` layout                                         | assistant-ui Thread layout + portfolio section wrapper in `page.tsx` |

#### Remove (same PR as adoption — no parallel implementations)

Delete unreferenced legacy files when migration lands, including:

- `components/assistant/AssistantTranscript.tsx`, `AssistantComposer.tsx`, `AssistantUserMessage.tsx`, `AssistantAssistantMessage.tsx`, `AssistantQuestionForm.tsx`, `AssistantAnswerPanel.tsx`
- `lib/assistant/ui/transcript-turns.ts`, `transcript-scroll.ts`, `transcript-request-guard.ts`, `single-flight-submit.ts`, `submission-lock.ts` when assistant-ui owns scroll, reset, and cancel
- Tests tied only to removed modules — rewrite **behaviour** at the adapter/runtime layer:
  - `tests/assistant-transcript-scroll.test.ts` — delete or replace (scroll owned by assistant-ui)
  - `tests/assistant-single-flight.test.ts` — migrate abort/reset/stale-response cases to adapter contract tests
  - `tests/assistant-ui.test.ts` — **retain** pure-helper describes (citation numbering, `parseAssistantGenerateSuccessBody`, usage footer, URL helpers); **relocate or replace** describes for `transcript-turns`, `transcript-scroll`, and `transcript-request-guard` (today ~L230–326)

**Do not** keep feature flags that run old and new shells side by side.

---

## Compatibility decisions (owner-approved 2026-12-16)

| ID                         | Decision                                                                                                                                                                     | Implementation note                                                                                                                                                                                                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B1 — structured answer** | **Native message metadata** for `AssistantPublicAnswer` + `usage`; **no** parallel state store                                                                               | Per [LocalRuntime](https://www.assistant-ui.com/docs/runtimes/custom/local) adapter return shape; custom Assistant message reads metadata. If metadata is unsupported, **stop** and obtain **explicit owner approval** before `ExternalStoreRuntime` or any extra dependency. |
| **B2 — stateless POST**    | **Disable** regenerate, edit, and branching in Thread UI; **independently enforce** `{ question }` from latest user text in adapter + unit tests                             | Do not rely on UI disable alone — adapter must ignore prior turns for API body                                                                                                                                                                                                |
| **B3 — React/Next peers**  | Verify compatibility **during** `npm install @assistant-ui/react` on adoption branch; **do not** use `--legacy-peer-deps` or force peers without **explicit owner approval** | Record resolved versions in adoption PR description; stop PR if install requires scope departure                                                                                                                                                                              |
| **B4 — styling stack**     | **Existing CSS + assistant-ui primitives**; no new styling system                                                                                                            | Strip or avoid CLI theme deps that conflict with portfolio layered CSS                                                                                                                                                                                                        |

---

## Theming gate record (lightweight)

Complete before `assistant-ui-adoption` implementation PRs. **Lightweight gate** — confirm integration policy, official LocalRuntime approach, and [DESIGN.md](../../DESIGN.md) alignment; **do not** run extensive design discovery pre-integration. **Subjective** visual choices are decided on **protected Preview**, not in this gate ([Preview owner acceptance](#preview-owner-acceptance-record)).

| Item                                                                                                                  | Pass? | Notes / date                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Integration architecture + [compatibility decisions](#compatibility-decisions-owner-approved-2026-12-16) acknowledged | ☑     | Owner 2026-12-16; B1–B4 recorded in plan; LocalRuntime + `PortfolioChatModelAdapter` approach verified against slice spec (no install this gate)                                                                                                                                                                                                                             |
| Use assistant-ui Thread/Composer **interaction patterns** + portfolio tokens (not a bespoke chat shell)               | ☑     | 2026-12-16 — [`DESIGN.md`](../../DESIGN.md): semantic CSS + role tokens, hairlines/no elevation, amber focus rings; **B4**: extend [`app/styles/assistant.css`](../../app/styles/assistant.css) + portfolio primitives only — no Tailwind utility surface, no shadcn theme. Subjective spacing/hierarchy deferred to `preview-owner-acceptance` (no pre-integration polish). |
| Grounded message uses metadata + existing citation helpers (functional parity, not pixel parity)                      | ☑     | 2026-12-16 — **B1** native message metadata for `AssistantPublicAnswer` + usage; retain [`lib/assistant/ui/*`](../../lib/assistant/ui/) helpers + custom Assistant message part per plan presentation layering; functional parity with Phase 3, not pixel parity                                                                                                             |
| Non-goals confirmed (no API/RAG/assistant-cloud/AI SDK runtime/streaming/tools)                                       | ☑     | 2026-12-16 — Locked constraints unchanged: stateless `{ question }` POST, no generation/ingest changes, no `assistant-cloud` / `@assistant-ui/ai-sdk` / `ai`; `package.json` on reviewed commit has no `@assistant-ui/react` (expected until adoption PR)                                                                                                                    |

**Sign-off:** ☑ Pass — reviewer: Michael T (owner) — date: 2026-12-16 — commit reviewed: `74567fdbaa1e1d385d41f16ce913534fa4d8bc6f` (`origin/main`)

---

## Preview owner acceptance record

Complete after `conversational-layout` and `playwright-assistant-smoke` are on `main` (`assistant-ui-adoption` prerequisite). Validates **deployed** protected Preview with **live generation** ([roadmap **V4** (a) — protected Preview live generation](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-16--verification-and-phasing)). **Exit requires satisfactory usability** of the **dedicated conversational layout** (centred surface, transcript scroll, composer ergonomics, readable grounded answers) — not functional correctness alone. **Subjective aesthetic** gaps are resolved here via owner judgment; optional **additional Open PR only** polish PRs on `main` before `plan-closure` when Preview finds gaps — still Phase 3.1, not Phase 4.

| Check                                                                                                                                                            | Environment      | Pass? | Notes / date |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ----- | ------------ |
| Protected Preview URL; Assistant in nav; `/assistant` composer                                                                                                   | Vercel Preview   | ☐     |              |
| **Usability:** thread viewport, scroll follow, sticky composer feel acceptable (desktop + 375px)                                                                 | Preview          | ☐     |              |
| Live generate with citations (smoke question)                                                                                                                    | Preview          | ☐     |              |
| Grounded citation/evidence **readable**; hierarchy/density **owner-acceptable** on Preview                                                                       | Preview          | ☐     |              |
| Stateless disclaimer visible; DevTools shows one POST per turn with `{ question }` only                                                                          | Preview          | ☐     |              |
| **Error path (Phase 3 parity):** failed generate → assistant-ui error UX; **user question retained**; **no usage footer** (manual: simulated failure or offline) | Preview or Local | ☐     |              |
| `npm run test:e2e` assistant spec green locally / CI                                                                                                             | Local / CI       | ☐     |              |

**Sign-off:** ☐ Pass — owner: __________ — date: __________ — Preview deployment URL (no secrets): __________ — commit tested: __________

**On pass:** Mark `preview-owner-acceptance` `completed` in frontmatter (docs-only PR allowed).

---

## Slice — theming-gate

**Recommended authority:** Manual verification gate

**Rationale:** Lightweight policy sign-off before deleting bespoke chat code — assistant-ui patterns + DESIGN.md, not a bespoke interface redesign.

**Agent instruction:** Do not open implementation PRs for `assistant-ui-adoption` until this record is signed. No dependency install required for this gate.

**Prerequisites:** Phase 3 milestone complete.

**Deliverables:** Completed [Theming gate record (lightweight)](#theming-gate-record-lightweight).

**Non-goals:** Library comparison; pixel polish; API changes; production env toggles.

---

## Slice — assistant-ui-adoption

**Recommended authority:** Open PR only

**Rationale:** Merge-safe **runtime migration** — LocalRuntime + adapter + grounded metadata messages; remove bespoke single-flight/transcript infrastructure; **functional parity** with Phase 3. **Not** the structural conversational layout redesign ([PR #188](https://github.com/mastermichaelt/portfolio/pull/188)).

**Agent instruction:** Do not merge. Stop after opening the PR. **Do not** implement `conversational-layout` in this PR.

**Prerequisites:** `theming-gate` pass recorded.

**Goal:** Implement [Integration architecture](#integration-architecture-approved-direction) runtime bridge; remove legacy assistant shell per [Retain / adapt / replace / remove](#retain--adapt--replace--remove).

**Acceptance:**

- Dependency: `@assistant-ui/react` (MIT) only — **no** `assistant-cloud`, `@assistant-ui/ai-sdk`, or `ai` without **explicit owner approval** recorded in session/plan.
- `/assistant` uses `useLocalRuntime` + assistant-ui Thread/Composer primitives for enabled public surface; maintenance view unchanged.
- `postAssistantGenerate` remains the only generate client; adapter + Playwright functional verification enforce stateless `{ question }` POST body and request lifecycle (single-flight submit; abort on clear/cancel; no stale UI updates).
- Grounded claims, citations, abstention, usage footer on **success only**, evaluation disclosure behave as before **functionally**.
- **Error path (roadmap V3 — do not weaken Phase 3):** assistant-ui native error presentation; **user question retained** in thread; **no usage footer on the error turn** — parity with [03 Verification record error row](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record).
- Accessible announcement on success (focus + `aria-live` on grounded answer); error turns use native **`role="alert"`** without bespoke focus management.
- Interim functional Playwright coverage via **`tests/assistant-portfolio-functional-verification.spec.ts`** + **`playwright.assistant-functional.config.ts`** (opt-in pre-merge / local only). **Not** default CI `e2e/` — **`playwright-assistant-smoke`** must consolidate these cases into `e2e/` + `playwright.config.ts`.
- `npm run lint`, `typecheck`, `test`, `format:check`, `build` green; CI authoritative for full suite (local flakes in unrelated tests documented on PR).
- No parallel legacy transcript implementation left in tree.
- **Out of scope:** Dedicated conversation-first layout, substantial replacement of `app/styles/assistant.css` page composition, welcome/composer chrome redesign — **`conversational-layout`**. **Out of scope:** wiring assistant lifecycle Playwright into CI ( **`playwright-assistant-smoke`** ).

**PR boundary:** No `lib/assistant/generation/**`, no API route contract changes, no `eval-cases.json`. Runtime/UI bridge under `components/assistant-ui/**`, `components/assistant/**` (retained presentation helpers), `lib/assistant/client/**`, `lib/assistant/ui/**` as needed.

---

## Slice — conversational-layout

**Recommended authority:** Open PR only

**Rationale:** Owner-authorised **structural** conversational UI — replace portfolio-page chat chrome with a dedicated conversation surface while keeping runtime/adapter from `assistant-ui-adoption`.

**Agent instruction:** Do not merge. Stop after opening the PR. **Do not** change generate API, adapter stateless contract, or generation/retrieval layers.

**Prerequisites:** `assistant-ui-adoption` merged on `main` (or equivalent runtime bridge on branch per topology rules).

**Goal:** Implement [Owner design direction — conversational layout](#owner-design-direction--conversational-layout-2026-12-16) using assistant-ui **Thread + Composer reference patterns**; substantially replace or remove legacy assistant layout CSS/markup/copy hierarchy as needed.

**Acceptance:**

- Conversation-first layout: centred spacious surface; viewport-filling independently scrolling transcript; compact persistent composer with integrated send; compact welcome + suggested questions; minimal chrome; concise disclosure copy; desktop + **375px** responsive.
- Portfolio tokens inform appearance; **no** new styling framework; **no** layout parity with pre-adoption assistant UI.
- Preserved: stateless `{ question }` via existing adapter; grounded message metadata rendering; citations/abstention/usage-on-success-only; evaluation/maintenance disclosures and `ASSISTANT_PUBLIC_ENABLED` behaviour.
- `npm run lint`, `typecheck`, `test`, `format:check`, `build` green.
- Manual spot-check on protected Preview encouraged; **subjective aesthetic** sign-off is **`preview-owner-acceptance`**, not this slice alone.

**PR boundary:** `app/(site)/assistant/**`, `components/assistant-ui/**`, `components/assistant/**` presentation, `app/styles/assistant.css` (and related layout tokens only as needed). **No** `app/api/assistant/**`, `lib/assistant/generation/**`, retrieval/ingest, or adapter contract changes unless a demonstrated functional gap requires a minimal fix (prefer layout-only PR).

---

## Slice — playwright-assistant-smoke

**Recommended authority:** Open PR only

**Rationale:** Roadmap **O3** — deterministic `/assistant` smoke in CI; obligation **moved from Phase 4** `reopening-checklist` to Phase 3.1.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** Phase 3 milestone complete; **`conversational-layout` merged on `main`** (selectors target the dedicated layout).

**PR boundary (owner V5):** **Separate PR** after `conversational-layout` unless owner explicitly combines for reviewability; update selectors when Thread DOM changes.

**Goal:** Add `e2e/` spec — submit question, loading state, mocked `POST /api/assistant/generate` success with `claims[]` and citation UI assertions; **no** live `DATABASE_URL` or OpenAI in CI.

**Consolidation (from `assistant-ui-adoption` + #189):** Merge the interim functional suite **`tests/assistant-portfolio-functional-verification.spec.ts`** (single-flight POST bodies, in-flight clear/cancel, error-turn usage parity, `pageerror` guards, desktop + 375px) into **`e2e/`** under default **`playwright.config.ts`**, then remove **`playwright.assistant-functional.config.ts`**. Wire coverage through **`npm run test:e2e` only** — **no** additional interim `package.json` script for the split config (Bugbot triage 2026-12-16). #189 keeps opt-in config until this slice lands.

**Acceptance:**

- `npm run test:e2e` green in CI on non-docs PRs (includes consolidated assistant lifecycle cases above).
- **Explicit assistant enable for e2e only:** set `ASSISTANT_PUBLIC_ENABLED=true` on the Playwright `webServer` environment (see `playwright.config.ts` — e.g. `webServer.env` or equivalent scoped to the test server). Fail-closed defaults otherwise show `AssistantMaintenanceView` and break interactive smoke.
- **Enabled-assistant accessibility:** extend axe / accessibility e2e so `/assistant` is exercised with the flag enabled (conversational composer + transcript), not maintenance-only markup.
- **Grounded UI (mocked generate):** assert citation markers (e.g. `[1]`), sources **`<details>`** disclosure, and suggested-question chip → send interaction, in addition to lifecycle cases above.
- **Fresh server discipline:** preserve fresh-build `webServer` behaviour when consolidating (equivalent to #189 `reuseExistingServer: false` on the interim config).
- **Do not** change production configuration: no production Vercel env edits, no implying `true` in `.env.example` for production, no default-on behaviour outside the Playwright webServer process.

**Out of scope for this slice (retain #189 unless Preview acceptance finds a concrete defect):** `dvh` thread height offsets in `app/styles/assistant.css`; `unstable_focusOnThreadSwitched` on `ComposerPrimitive.Input` (no speculative focus hardening).

---

## Slice — preview-owner-acceptance

**Recommended authority:** Manual verification gate

**Rationale:** Phase 3.1 exit requires human acceptance of **deployed** assistant-ui integration on protected Preview — **functional correctness and satisfactory usability**; subjective design decisions are **resolved on Preview** before sign-off (follow-up PRs in 3.1 allowed).

**Agent instruction:** Fill [Preview owner acceptance record](#preview-owner-acceptance-record); no production re-enable.

**Prerequisites:** `assistant-ui-adoption`, `conversational-layout`, and `playwright-assistant-smoke` on `main`.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:** Archive Phase 3.1; unblock Phase 4 entry per roadmap gates.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `preview-owner-acceptance` pass; prior todos completed.

**Deliverables:** `# Shipped` note; archive to `.cursor/plans/archive/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md`; update [roadmap](./2026-10-30-assistant-roadmap.plan.md) Phase 3.1 **complete**; [04](./2026-10-30-assistant-04-production-reopening.plan.md) entry gate references archived 3.1 plan.

---

## Recommended execution authority

| Slice                      | Recommended authority    | Agent instruction                        |
| -------------------------- | ------------------------ | ---------------------------------------- |
| theming-gate               | Manual verification gate | Record pass; no implementation PR        |
| assistant-ui-adoption      | Open PR only             | Do not merge. Stop after opening the PR. |
| conversational-layout      | Open PR only             | Do not merge. Stop after opening the PR. |
| playwright-assistant-smoke | Open PR only             | Do not merge. Stop after opening the PR. |
| preview-owner-acceptance   | Manual verification gate | Record pass; no production re-enable     |
| plan-closure               | Open PR only             | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

## Repository topology (default)

Integration branch: **`main`**. Each implementation slice branches from latest `origin/main`; PR base **`main`**.

---

## Agent prompts (copy/paste for Cursor)

### theming-gate

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Run slice theming-gate only. Do not start assistant-ui-adoption or playwright-assistant-smoke.

Authority: Manual verification gate — complete Theming gate record only; no implementation PR; do not npm install @assistant-ui/react.

Topology: N/A (manual gate). Review against current origin/main unless recording a specific commit in Theming gate record.

Prerequisites: Phase 3 milestone complete.

Deliverables: signed lightweight Theming gate record; compatibility decisions B1–B4 already owner-approved in plan.

Verification: confirm DESIGN.md + assistant-ui primitive approach in plan record notes; no pre-integration polish cycle.
```

### assistant-ui-adoption

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Implement slice assistant-ui-adoption only per Integration architecture (runtime migration + functional parity). Do not change POST /api/assistant/generate, generation service, retrieval, ingest, or database schema. Do not adopt assistant-cloud or @assistant-ui/ai-sdk. Do not implement conversational-layout (structural redesign is the next slice).

Authority: Open PR only — open PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: theming-gate pass recorded.

Deliverables: assistant-ui LocalRuntime + adapter to postAssistantGenerate; Thread/Composer wiring; custom grounded assistant message via metadata; remove legacy bespoke transcript/composer/single-flight modules; mark assistant-ui-adoption completed in plan frontmatter in this PR.

Verification: lint, typecheck, test, format:check, build; adapter test for stateless { question }; Playwright functional verification (single-flight, clear/cancel, error turn, desktop + 375px) or equivalent evidence on PR; CI authoritative for full suite.
```

### conversational-layout

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Implement slice conversational-layout only per Owner design direction — conversational layout. Do not change POST /api/assistant/generate, generation service, retrieval, ingest, database schema, or adapter stateless contract except for a demonstrated functional gap (prefer layout-only). Do not begin playwright-assistant-smoke in this PR.

Authority: Open PR only — open PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: assistant-ui-adoption merged on main.

Deliverables: dedicated conversation-first /assistant layout per plan (centred surface, scrolling transcript, compact composer, welcome + suggestions, minimal chrome); substantially replace legacy assistant page chrome/CSS; mark conversational-layout completed in plan frontmatter in this PR.

Verification: lint, typecheck, test, format:check, build; desktop + 375px manual spot-check on Preview; preserve grounding, citations, disclosures, maintenance gate.
```

### playwright-assistant-smoke

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Implement slice playwright-assistant-smoke only. Do not implement conversational-layout in this PR.

Authority: Open PR only — open PR; do not merge.

Topology: start from latest origin/main; PR base main.

Prerequisites: Phase 3 milestone complete; conversational-layout merged on main.

Deliverables: e2e /assistant spec with mocked POST /api/assistant/generate (claims + citation UI); consolidate tests/assistant-portfolio-functional-verification.spec.ts into e2e/ + default playwright.config.ts and delete playwright.assistant-functional.config.ts; Playwright webServer env ASSISTANT_PUBLIC_ENABLED=true (e2e-only); no live DATABASE_URL or OpenAI in CI. Mark playwright-assistant-smoke completed in plan frontmatter in this PR.

Verification: npm run lint, typecheck, test, build, test:e2e; confirm maintenance view still default when flag unset outside Playwright; CI runs assistant lifecycle cases (single-flight, clear/cancel, stateless POST, error parity).
```

### preview-owner-acceptance

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Run slice preview-owner-acceptance only.

Authority: Manual verification gate — complete Preview owner acceptance record; do not re-enable production.

Topology: N/A (manual gate). Test protected Vercel Preview deployment; record commit tested from origin/main.

Prerequisites: assistant-ui-adoption, conversational-layout, and playwright-assistant-smoke merged on main.

Deliverables: signed Preview owner acceptance record; mark preview-owner-acceptance completed in frontmatter when pass (docs-only PR allowed).

Verification: complete checklist including stateless POST spot-check; desktop + 375px on Preview; subjective aesthetic sign-off on dedicated conversational layout.
```

### plan-closure

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Plan-closure only after preview-owner-acceptance pass. Unblocks Phase 4 entry together with Phase 3 archive. Do not implement UX in this PR.

Authority: Open PR only — docs-only; do not merge.

Topology: start from latest origin/main; PR base main.

Prerequisites: all prior 3.1 slices complete.

Deliverables: # Shipped note; archive plan; update roadmap and 04 entry refs; mark plan-closure completed.

Verification: npm run validate:plans.
```

---

## Resumption checklist (Phase 3.1)

1. Confirm Phase 3 **milestone complete**.
2. `theming-gate` ✅ — recorded.
3. `assistant-ui-adoption` → [PR #188](https://github.com/mastermichaelt/portfolio/pull/188) (runtime only; merge when approved).
4. `conversational-layout` PR — structural redesign per [Owner design direction](#owner-design-direction--conversational-layout-2026-12-16).
5. `playwright-assistant-smoke` on `main` (after layout).
6. `preview-owner-acceptance` on protected Preview (subjective aesthetic).
7. `plan-closure` → archive; then Phase 4 `reopening-checklist` is unblocked ([04 plan](./2026-10-30-assistant-04-production-reopening.plan.md)).
