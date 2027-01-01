---
name: Motion phase 0 — scroll retirement
overview: Retire bespoke GSAP scroll choreography; restore conventional homepage and Codenames case study; ADR; remove GSAP when unused; before/after visual evidence.
todos:
  - id: phase-0-adr
    content: "PR: ADR + AGENTS/README/homepage-cinematic banner; scroll choreography default rejected"
    status: completed
  - id: phase-0-home-baseline
    content: "PR: remove MethodReveal; static home method; e2e; before/after renders"
    status: pending
  - id: phase-0-codenames-baseline
    content: "PR: conventional Codenames case; delete choreography; e2e; before/after renders"
    status: pending
  - id: phase-0-remove-gsap
    content: "PR: remove gsap packages when zero imports"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — # Shipped, archive plan, roadmap Phase 0 complete"
    status: pending
isProject: false
---

# Motion phase 0 — scroll retirement & production baseline

## Parent plan

|                    |                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md)              |
| **Phase**          | **0** — Scroll retirement & production baseline                                                                 |
| **Entry criteria** | **G0** — plan-only PR merged to `main` (not `plan-review` delivery alone)                                       |
| **Dependencies**   | None for `phase-0-adr`; home/Codenames slices need ADR                                                          |
| **Exit criteria**  | All slices below done; [Phase 0 exit checklist](#phase-0-exit-checklist) satisfied; roadmap Phase 0 row updated |

## Current-state evidence (audit)

Primary production consumers — see [inventory](#scrollcraft-and-choreography-inventory-phase-0-adr-audit) for full disposition after `phase-0-adr`.

| Asset                                                                                                      | Role                                                                        |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [`components/home/MethodReveal.tsx`](../../components/home/MethodReveal.tsx)                               | Homepage ScrollTrigger stagger                                              |
| [`components/projects/codenames-choreography.ts`](../../components/projects/codenames-choreography.ts)     | Pin/scrub beats                                                             |
| [`components/projects/CodenamesCaseExperience.tsx`](../../components/projects/CodenamesCaseExperience.tsx) | Client arm + SSR markup                                                     |
| [`app/styles/codenames-case.css`](../../app/styles/codenames-case.css)                                     | Large choreography-specific stylesheet (re-measure at slice start: `wc -l`) |
| [`e2e/home-method-reveal.spec.ts`](../../e2e/home-method-reveal.spec.ts)                                   | GSAP contracts                                                              |
| [`e2e/happy-path.spec.ts`](../../e2e/happy-path.spec.ts)                                                   | Codenames scroll experience assertions                                      |

**Keep:** `.fade-in` in [`app/styles/components.css`](../../app/styles/components.css); [`tests/codenames-experience.test.ts`](../../tests/codenames-experience.test.ts) (content); theme/focus motion; [`docs/decisions/client-motion-enhancement.md`](../../docs/decisions/client-motion-enhancement.md).

## Scrollcraft and choreography inventory (`phase-0-adr` audit)

Recorded 2027-01-01. **Disposition** assigns removal to Phase 0 implementation slices; this ADR slice does not delete code.

| Location                                                                                                                                                                             | Kind              | Disposition                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- | ------------------------------------------------------------------ |
| [`components/home/MethodReveal.tsx`](../../components/home/MethodReveal.tsx)                                                                                                         | Active production | **Remove** — `phase-0-home-baseline`                               |
| [`app/(site)/page.tsx`](<../../app/(site)/page.tsx>) (`MethodReveal`, `data-method-reveal`)                                                                                          | Active production | **Remove / simplify** — `phase-0-home-baseline`                    |
| [`app/styles/home.css`](../../app/styles/home.css) (method reveal escapes)                                                                                                           | Active stylesheet | **Simplify** after static method — `phase-0-home-baseline`         |
| [`components/projects/codenames-choreography.ts`](../../components/projects/codenames-choreography.ts)                                                                               | Active production | **Delete** — `phase-0-codenames-baseline`                          |
| [`components/projects/CodenamesCaseExperience.tsx`](../../components/projects/CodenamesCaseExperience.tsx)                                                                           | Active production | **Refactor** to conventional layout — `phase-0-codenames-baseline` |
| [`app/styles/codenames-case.css`](../../app/styles/codenames-case.css) (pin/frame comments)                                                                                          | Active stylesheet | **Reduce** — `phase-0-codenames-baseline`                          |
| `gsap`, `@gsap/react` in [`package.json`](../../package.json)                                                                                                                        | Dependencies      | **Remove** when zero imports — `phase-0-remove-gsap`               |
| [`e2e/home-method-reveal.spec.ts`](../../e2e/home-method-reveal.spec.ts)                                                                                                             | Active test       | **Replace** with static home tests — `phase-0-home-baseline`       |
| [`e2e/happy-path.spec.ts`](../../e2e/happy-path.spec.ts) (`codenames-ai scroll experience…`)                                                                                         | Active test       | **Update** for conventional case — `phase-0-codenames-baseline`    |
| [`e2e/accessibility.spec.ts`](../../e2e/accessibility.spec.ts)                                                                                                                       | Active test       | **Keep** (axe); re-verify after retirement slices                  |
| [`tests/reduced-motion.test.ts`](../../tests/reduced-motion.test.ts), [`tests/signature-motion.test.ts`](../../tests/signature-motion.test.ts)                                       | Active test       | **Keep** (global motion floor / theme)                             |
| [`tests/codenames-experience.test.ts`](../../tests/codenames-experience.test.ts)                                                                                                     | Active test       | **Keep** (content contract)                                        |
| [`docs/experiments/archive/scroll-craft-baseline.md`](../../docs/experiments/archive/scroll-craft-baseline.md) (+ [relocator stub](../../docs/experiments/scroll-craft-baseline.md)) | Historical doc    | **Archived** — superseded; ADR + `client-motion-enhancement`       |
| [`docs/experiments/homepage-cinematic-concepts.md`](../../docs/experiments/homepage-cinematic-concepts.md)                                                                           | Historical doc    | **Banner retired** — ADR reference                                 |
| [`.cursor/plans/archive/2026-10-15-homepage-cinematic-redesign.plan.md`](./archive/2026-10-15-homepage-cinematic-redesign.plan.md)                                                   | Historical plan   | **Keep** in archive unchanged                                      |
| `.gitignore` `/scrollcraft/`                                                                                                                                                         | Config            | **Keep** (local skill workspace; not production)                   |
| No `vendor/scrollcraft`, `public/vendor/scrollcraft`, scroll-craft e2e/tests on `main`                                                                                               | Absent            | **N/A** — already removed                                          |

**Active guidance updated in `phase-0-adr`:** [`AGENTS.md`](../../AGENTS.md), [`README.md`](../../README.md), [`docs/decisions/asset-driven-motion-design.md`](../../docs/decisions/asset-driven-motion-design.md), [`docs/decisions/client-motion-enhancement.md`](../../docs/decisions/client-motion-enhancement.md).

## Phase 0 exit checklist

Phase 0 is complete when **all** of the following hold (implementation slices—not the ADR PR alone):

1. **No Scrollcraft-specific production or experimental implementation** on `main` (engine, `data-sc-*`, vendored assets — already absent; remaining GSAP choreography consumers removed).
2. **No unused choreography dependencies** — `gsap` / `@gsap/react` removed from root `package.json` when import graph is empty.
3. **No active agent guidance** recommending scroll-choreography as default ([`AGENTS.md`](../../AGENTS.md) aligned with ADR).
4. **No obsolete tests** enforcing retired scroll-animation behaviour (`home-method-reveal` GSAP contracts; Codenames pin/scrub e2e expectations).
5. **Historical references** clearly marked superseded (archived scroll-craft baseline, homepage cinematic concepts, archived plans).
6. **Preserved:** canonical content and evidence hierarchy on home and Codenames; WCAG axe gate; reduced-motion floor; responsive behaviour verified with before/after renders per [M3](./2027-01-01-asset-driven-motion-roadmap.plan.md#cross-phase-decisions-locked-at-roadmap-level).

## Recommended execution authority

| Slice                      | Recommended authority | Agent instruction                        |
| -------------------------- | --------------------- | ---------------------------------------- |
| phase-0-adr                | Open PR only          | Do not merge. Stop after opening the PR. |
| phase-0-home-baseline      | Open PR only          | Do not merge. Stop after opening the PR. |
| phase-0-codenames-baseline | Open PR only          | Do not merge. Stop after opening the PR. |
| phase-0-remove-gsap        | Open PR only          | Do not merge. Stop after opening the PR. |
| plan-closure               | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

## Repository topology

Integration branch **`main`**. Each slice: fresh branch from `origin/main`; PR base **`main`**.

---

## Slice — phase-0-adr

**Recommended authority:** Open PR only

**Rationale:**

- Decision record must land before code retirement slices.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Land durable direction and audit inventory:

- [`docs/decisions/asset-driven-motion-design.md`](../../docs/decisions/asset-driven-motion-design.md) — asset-driven motion; retire scroll choreography default; GSAP not permanently banned.
- [`docs/decisions/client-motion-enhancement.md`](../../docs/decisions/client-motion-enhancement.md) — runtime-agnostic rules (extracted from archived scroll-craft baseline, not engine patterns).
- Archive [`scroll-craft-baseline.md`](../../docs/experiments/archive/scroll-craft-baseline.md); [inventory](#scrollcraft-and-choreography-inventory-phase-0-adr-audit) and [exit checklist](#phase-0-exit-checklist) in this plan.

**Files:** [`AGENTS.md`](../../AGENTS.md) (replace § Scroll runtime), [`README.md`](../../README.md), banner [`docs/experiments/homepage-cinematic-concepts.md`](../../docs/experiments/homepage-cinematic-concepts.md).

**Acceptance:** Docs-only merge-safe; no production code or dependency removal.

---

## Slice — phase-0-home-baseline

**Recommended authority:** Open PR only

**Rationale:**

- Homepage method section must degrade without ScrollTrigger.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisite:** `phase-0-adr` merged.

**Goal:** Remove [`MethodReveal.tsx`](../../components/home/MethodReveal.tsx) and all homepage integration: [`app/(site)/page.tsx`](<../../app/(site)/page.tsx>) (import, `<MethodReveal />`, `data-method-reveal` attributes and related comments); method section settled without ScrollTrigger; simplify [`app/styles/home.css`](../../app/styles/home.css) if needed.

**Retirement verification (required in PR):** Before/after captures (wide + narrow; light + dark if relevant)—**visual comprehension** and hierarchy of “two systems, one method,” not only DOM visibility.

**Tests:** Replace [`e2e/home-method-reveal.spec.ts`](../../e2e/home-method-reveal.spec.ts) for static behaviour.

**Acceptance:** `npm test`, home e2e, `npm run build`; axe on `/` not regressed.

---

## Slice — phase-0-codenames-baseline

**Recommended authority:** Open PR only

**Rationale:**

- Codenames pin/scrub complexity does not justify UX; evidence layout must remain legible.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisite:** `phase-0-adr` merged (may parallel home slice if merge-safe).

**Goal:** Conventional case study from [`content/codenames-experience.ts`](../../content/codenames-experience.ts); delete [`codenames-choreography.ts`](../../components/projects/codenames-choreography.ts); reduce [`codenames-case.css`](../../app/styles/codenames-case.css).

**Retirement verification (required in PR):** Before/after (desktop + mobile)—beats, board, qualified figures, field-report doors; **evidence hierarchy** preserved.

**Tests:** Update Codenames section in [`e2e/happy-path.spec.ts`](../../e2e/happy-path.spec.ts); keep [`tests/codenames-experience.test.ts`](../../tests/codenames-experience.test.ts).

**Acceptance:** Content tests pass; no ScrollTrigger.pin requirement.

---

## Slice — phase-0-remove-gsap

**Recommended authority:** Open PR only

**Rationale:**

- Dependency removal follows consumer retirement, not ideology.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisite:** Home + Codenames slices merged.

**Goal:** Remove `gsap` / `@gsap/react` when zero production imports.

**Acceptance:** Full test suite + build.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Archive completed phase plan; update roadmap status.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** Implementation slices merged and marked `completed`.

**Goal:** `# Shipped`; move plan to `.cursor/plans/archive/2027-01-01-motion-00-scroll-retirement.plan.md`; update [roadmap](./2027-01-01-asset-driven-motion-roadmap.plan.md) Phase 0 **complete**.

**Reference hygiene:** Update active cross-links in roadmap and sibling plans from `.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md` to the **archive** path. Keep durable records under `docs/decisions/` (e.g. asset-driven-motion ADR)—do not rely on archived plan text alone.

**Acceptance:** Docs-only; phase todos verified complete; validation per [roadmap Plan validation](./2027-01-01-asset-driven-motion-roadmap.plan.md#plan-validation).

---

## Agent prompts (copy/paste for Cursor)

### phase-0-adr

```text
@.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Implement slice phase-0-adr only in motion-00 plan. Do not remove GSAP implementation yet.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: ADR + client-motion-enhancement; archive scroll-craft-baseline; scrollcraft/choreography inventory and Phase 0 exit checklist in motion-00 plan; update AGENTS.md, README, homepage-cinematic banner; update roadmap G0/phase status. Mark phase-0-adr completed in motion-00 plan frontmatter in this PR.

Verification: format:check; npm run validate:plans -- --repo-root /absolute/path/to/portfolio from cursor-team-marketplace; PR diff docs/plans only.
```

### phase-0-home-baseline

```text
@.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md

Implement slice phase-0-home-baseline only. Prerequisite: phase-0-adr merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: remove MethodReveal and wiring in app/(site)/page.tsx; static method section; e2e; before/after rendered evidence (comprehension). Mark phase-0-home-baseline completed in motion-00 plan frontmatter in this PR.

Verification: npm test, npm run test:e2e (home), npm run build.
```

### phase-0-codenames-baseline

```text
@.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md

Implement slice phase-0-codenames-baseline only. Prerequisite: phase-0-adr merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: conventional Codenames case; delete codenames-choreography.ts; before/after rendered evidence. Mark phase-0-codenames-baseline completed in motion-00 plan frontmatter in this PR.

Verification: npm test, npm run test:e2e (codenames), tests/codenames-experience.test.ts, npm run build.
```

### phase-0-remove-gsap

```text
@.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md

Implement slice phase-0-remove-gsap only. Prerequisites: phase-0-home-baseline and phase-0-codenames-baseline merged.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Deliverables: remove gsap packages when zero consumers. Mark phase-0-remove-gsap completed in motion-00 plan frontmatter in this PR.

Verification: full npm test, npm run test:e2e, npm run build.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Execute only motion-00 plan-closure after phase-0-remove-gsap merged.

Authority: Open PR only — docs-only archive PR; do not merge.

Topology: start from latest origin/main; PR base must be main.

Deliverables: # Shipped; archive motion-00 plan; mark plan-closure completed; set roadmap Phase 0 complete in narrative.

Verification: roadmap Plan validation section if roadmap frontmatter updated.
```
