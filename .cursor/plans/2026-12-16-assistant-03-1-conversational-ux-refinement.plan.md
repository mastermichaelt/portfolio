---
name: Assistant conversational UX refinement
overview: Phase 3.1 — presentation-only follow-up after Phase 3 functional verification. Improve transcript layout, scrolling, composer, and citation/evidence hierarchy on protected Preview; add mocked Playwright coverage; owner sign-off on deployed Preview before Phase 4.
todos:
  - id: design-review
    content: "Manual gate — design review (/impeccable or equivalent) against DESIGN.md + prior-art; record accepted direction before implementation"
    status: pending
  - id: ux-refinement
    content: "PR: transcript viewport + scroll, composer layout, visual hierarchy, tighter citation/evidence presentation — no API/RAG/stateless contract changes"
    status: pending
  - id: playwright-assistant-smoke
    content: "PR: e2e /assistant smoke — mocked POST /api/assistant/generate; no live DATABASE_URL or OpenAI in CI (roadmap O3, moved from Phase 4)"
    status: pending
  - id: preview-owner-acceptance
    content: "Manual gate — protected Vercel Preview UX sign-off after ux-refinement (+ Playwright green on main)"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — # Shipped note, archive plan, update roadmap Phase 3.1 complete and 04 entry refs"
    status: pending
isProject: false
---

# Assistant conversational UX refinement (Phase 3.1)

## Reconciliation baseline

| Field                              | Value                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Reconciliation date**            | 2026-12-16                                                                                                                                                                                                   |
| **Reconciliation baseline commit** | `97c79cf2072131038b43e7db010d6ea677c3bbce` — merge of [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) (fail-closed `ASSISTANT_PUBLIC_ENABLED`, nav visibility, Preview operating docs)       |
| **Prerequisite**                   | **Phase 3 milestone complete** — [03 Verification record](./archive/2026-10-29-assistant-03-conversational-ui.plan.md#verification-record) signed off **and** 03 plan archived via merged **`plan-closure`** |

**Relationship to Phase 3:** Phase 3 owns **functional** verification (stateless contract, grounding, abstention, live generate path) and closure. Phase 3.1 owns **presentation-only** gaps (owner **V2–V3**, [roadmap](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-16--verification-and-phasing)) — **not** a backlog for functional defects deferred from Phase 3. Citation/evidence **density and hierarchy** are decided only in **`design-review`**, not in Phase 3 sign-off.

## Problem statement (observed on protected Preview, 2026-12-16)

After [PR #182](https://github.com/mastermichaelt/portfolio/pull/182) and successful live generation on **protected Vercel Preview** (`ASSISTANT_PUBLIC_ENABLED=true`, shared Neon, Deployment Protection), the assistant **works end-to-end** but the conversational shell underuses viewport and feels audit-heavy:

| Area                 | Observation                                                                         |
| -------------------- | ----------------------------------------------------------------------------------- |
| Transcript viewport  | Constrained height; thread does not feel primary                                    |
| Scrolling            | Awkward scroll affordance; new turns not always comfortably in view                 |
| Viewport utilisation | Wasted vertical space; weak chat-shaped hierarchy                                   |
| Composer layout      | Sticky composer present but spacing/alignment polish needed                         |
| Citations & evidence | Inline refs + expandable panel read verbose; attribution competes with answer prose |

These are **presentation** issues (V2). Broken scroll/sticky behaviour, failed live generate, or contract violations **block Phase 3** (V3) — Phase 3.1 does not waive them.

## Locked constraints (unchanged from Phase 3)

| Topic              | Constraint                                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| API                | **No** changes to `POST /api/assistant/generate` contract, handlers, or generation service                                                         |
| Retrieval / corpus | **No** ingest, ranking, embedding, or fixture changes                                                                                              |
| Interaction model  | **Stateless** — one `{ "question": "<current only>" }` per turn; session-local transcript is presentational only                                   |
| Public access      | **Production** remains public-off until Phase 4 gates ([roadmap O2](./2026-10-30-assistant-roadmap.plan.md#resolved-owner-decisions-2026-12-09))   |
| Fail-closed flag   | Only `ASSISTANT_PUBLIC_ENABLED=true` enables nav, `/assistant`, and API ([maintenance-mode.md](../../docs/assistant/maintenance-mode.md), PR #182) |

## Parent plan

|                         |                                                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap**      | [2026-10-30-assistant-roadmap.plan.md](./2026-10-30-assistant-roadmap.plan.md)                                                                                                            |
| **Phase**               | **3.1** — Conversational UX refinement                                                                                                                                                    |
| **Phase objective**     | Ship presentation improvements and CI-safe UI smoke; obtain owner acceptance on **protected Preview** before Phase 4.                                                                     |
| **Entry criteria**      | Phase 3 **milestone complete** (03 Verification record + merged 03 `plan-closure`).                                                                                                       |
| **Dependencies**        | Phase 3 on `main`; protected Preview env per [assistant-database.md § Hosted environments](../../docs/assistant/assistant-database.md#hosted-environments-vercel-preview-and-production). |
| **Completion criteria** | **Technical acceptance:** `preview-owner-acceptance` pass + `playwright-assistant-smoke` merged on `main`. **Milestone complete:** above + merged **`plan-closure`**.                     |

**Sequential gates:** Do not start Phase 4 `reopening-checklist` until Phase **3** and **3.1** milestones are complete ([roadmap phase gates](./2026-10-30-assistant-roadmap.plan.md#phase-gate-definitions-phase-3--31--4)).

## Design review record

Complete before `ux-refinement` implementation PRs. **Do not** mark `design-review` `completed` until direction is accepted.

| Item                                                                                                                                                                      | Pass? | Notes / date |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------ |
| Review run (`/impeccable` critique or polish scope, or documented design review against [DESIGN.md](../../DESIGN.md) + [prior-art.md](../../docs/assistant/prior-art.md)) | ☐     |              |
| Accepted: transcript max-height / flex growth within assistant shell                                                                                                      | ☐     |              |
| Accepted: scroll container + scroll-into-view behaviour                                                                                                                   | ☐     |              |
| Accepted: composer sticky + safe-area on 375px                                                                                                                            | ☐     |              |
| Accepted: citation/evidence hierarchy (readable default; audit on demand)                                                                                                 | ☐     |              |
| Explicit **non-goals** confirmed (no API/RAG/memory)                                                                                                                      | ☐     |              |

**Sign-off:** ☐ Pass — reviewer: __________ — date: __________ — commit reviewed: __________

## Preview owner acceptance record

Complete after `ux-refinement` and `playwright-assistant-smoke` are on `main`. Validates **deployed presentation** on protected Preview with **live generation** (**roadmap V4a**). Does **not** replace Phase 3 functional sign-off or Phase 4 production public-off/on checks (**V4b–V4c**).

| Check                                                            | Environment    | Pass? | Notes / date |
| ---------------------------------------------------------------- | -------------- | ----- | ------------ |
| Protected Preview URL; Assistant in nav; `/assistant` composer   | Vercel Preview | ☐     |              |
| Multi-turn transcript scroll + sticky composer (desktop + 375px) | Preview        | ☐     |              |
| Live generate with citations (smoke question)                    | Preview        | ☐     |              |
| Citation/evidence presentation matches accepted design review    | Preview        | ☐     |              |
| `npm run test:e2e` assistant spec green locally / CI             | Local / CI     | ☐     |              |

**Sign-off:** ☐ Pass — owner: __________ — date: __________ — Preview deployment URL (no secrets): __________ — commit tested: __________

**On pass:** Mark `preview-owner-acceptance` `completed` in frontmatter (docs-only PR allowed).

---

## Slice — design-review

**Recommended authority:** Manual verification gate

**Rationale:** Usability fixes need an agreed visual hierarchy before code churn. **Owner V2:** citation/evidence presentation decisions are **finalized here only** — not in Phase 3 functional verification.

**Agent instruction:** Do not open implementation PRs for `ux-refinement` until this record is signed. No API or generation changes.

**Prerequisites:** Phase 3 milestone complete.

**Deliverables:** Completed [Design review record](#design-review-record) including accepted citation/evidence hierarchy; optional short bullet list in PR description for `ux-refinement` (no new long-lived diagnostic dirs required for routine polish).

**Non-goals:** Retrieval eval changes; production env toggles; absorbing Phase 3 functional defects (V3).

---

## Slice — ux-refinement

**Recommended authority:** Open PR only

**Rationale:** Address observed Preview usability without expanding backend scope.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `design-review` pass recorded.

**Goal:** Improve transcript viewport utilisation, scrolling, composer layout, and citation/evidence presentation per accepted design review.

**Acceptance:**

- `components/assistant/*` + `app/styles/assistant.css` only (plus tests touching UI helpers if needed).
- Desktop + **375px** manual check on local or Preview.
- `npm run lint`, `typecheck`, `test`, `format:check`, `build` green.
- Stateless disclaimer and one-POST-per-turn behaviour unchanged (existing unit tests + manual DevTools spot-check).

**PR boundary:** No `lib/assistant/generation/**`, no API route contract changes, no `eval-cases.json`.

---

## Slice — playwright-assistant-smoke

**Recommended authority:** Open PR only

**Rationale:** Roadmap **O3** — deterministic `/assistant` smoke in CI; obligation **moved from Phase 4** `reopening-checklist` to Phase 3.1.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** Phase 3 milestone complete.

**PR boundary (owner V5 — flexible):** Ship **in the same PR as `ux-refinement`** or **in a separate PR** based on **implementation scope and reviewability** (not a fixed line-count gate). When combined, one PR must still be merge-safe on its own. When split, `playwright-assistant-smoke` may land before or after `ux-refinement`; if layout changes break selectors, update the spec in the UX PR.

**Goal:** Add `e2e/` spec — submit question, loading state, mocked `POST /api/assistant/generate` success with `claims[]` and citation UI assertions; **no** live `DATABASE_URL` or OpenAI in CI.

**Acceptance:** `npm run test:e2e` green in CI on non-docs PRs.

---

## Slice — preview-owner-acceptance

**Recommended authority:** Manual verification gate

**Rationale:** Phase 3.1 exit requires human acceptance of the **deployed** protected Preview experience.

**Agent instruction:** Fill [Preview owner acceptance record](#preview-owner-acceptance-record); no production re-enable.

**Prerequisites:** `ux-refinement` on `main`; `playwright-assistant-smoke` on `main`.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:** Archive Phase 3.1; unblock Phase 4 entry.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `preview-owner-acceptance` pass; `design-review`, `ux-refinement`, `playwright-assistant-smoke` todos completed.

**Deliverables:**

- `# Shipped` note; move plan to `.cursor/plans/archive/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md`
- Update [roadmap](./2026-10-30-assistant-roadmap.plan.md) Phase 3.1 **complete**; [04](./2026-10-30-assistant-04-production-reopening.plan.md) entry gate references archived 3.1 plan
- Mark `plan-closure` completed

---

## Recommended execution authority

| Slice                      | Recommended authority    | Agent instruction                        |
| -------------------------- | ------------------------ | ---------------------------------------- |
| design-review              | Manual verification gate | Record pass; no implementation PR        |
| ux-refinement              | Open PR only             | Do not merge. Stop after opening the PR. |
| playwright-assistant-smoke | Open PR only             | Do not merge. Stop after opening the PR. |
| preview-owner-acceptance   | Manual verification gate | Record pass; no production re-enable     |
| plan-closure               | Open PR only             | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

## Repository topology (default)

Integration branch: **`main`**. Each implementation slice branches from latest `origin/main`; PR base **`main`**.

---

## Agent prompts (copy/paste for Cursor)

### design-review

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Run slice design-review only. Do not start ux-refinement or playwright-assistant-smoke.

Authority: Manual verification gate — complete Design review record only; no implementation PR.

Topology: N/A (manual gate). Review against current origin/main unless recording a specific commit in Design review record.

Prerequisites: Phase 3 milestone complete (03 Verification record signed and 03 plan archived).

Deliverables: signed Design review record with accepted direction for transcript viewport, scroll, composer, citation/evidence hierarchy. Confirm non-goals (no API/RAG/stateless contract changes).

Verification: use /impeccable critique or polish as appropriate against DESIGN.md and docs/assistant/prior-art.md; document verdict in plan record.
```

### ux-refinement

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Implement slice ux-refinement only. Do not change POST /api/assistant/generate, generation service, retrieval, ingest, or database schema.

Authority: Open PR only — open PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: design-review pass recorded in Design review record.

Deliverables: presentation fixes per accepted design review (transcript viewport, scrolling, composer, citation/evidence hierarchy). Mark ux-refinement completed in plan frontmatter in this PR.

Verification: lint, typecheck, test, format:check, build; manual desktop + 375px; DevTools spot-check one POST per turn unchanged.
```

### playwright-assistant-smoke

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Implement slice playwright-assistant-smoke only — OR combine with ux-refinement in one PR when scope and reviewability warrant (owner V5).

Authority: Open PR only — open PR; do not merge.

Topology: start from latest origin/main; PR base main.

Prerequisites: Phase 3 milestone complete.

Deliverables: e2e /assistant spec with mocked POST /api/assistant/generate (claims + citation UI); no live DATABASE_URL or OpenAI in CI. Mark playwright-assistant-smoke completed in plan frontmatter in this PR.

Verification: npm run lint, typecheck, test, build, test:e2e.
```

### preview-owner-acceptance

```text
@.cursor/plans/2026-12-16-assistant-03-1-conversational-ux-refinement.plan.md

Run slice preview-owner-acceptance only.

Authority: Manual verification gate — complete Preview owner acceptance record; do not re-enable production.

Topology: N/A (manual gate). Test protected Vercel Preview deployment; record commit tested from origin/main.

Prerequisites: ux-refinement and playwright-assistant-smoke merged on main.

Deliverables: signed Preview owner acceptance record on protected Vercel Preview; mark preview-owner-acceptance completed in frontmatter when pass (docs-only PR allowed).

Verification: complete Preview owner acceptance record checklist; desktop + 375px on Preview; confirm playwright-assistant-smoke green on recorded commit.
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

1. Confirm Phase 3 **milestone complete** — do not start 3.1 before merged 03 `plan-closure`.
2. Run `design-review` → record accepted direction.
3. `ux-refinement` PR(s) → `playwright-assistant-smoke` on `main`.
4. `preview-owner-acceptance` on protected Preview.
5. `plan-closure` → archive; then Phase 4 `reopening-checklist` is unblocked ([04 plan](./2026-10-30-assistant-04-production-reopening.plan.md)).
