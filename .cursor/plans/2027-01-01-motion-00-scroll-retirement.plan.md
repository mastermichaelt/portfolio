---
name: Motion phase 0 — scroll retirement
overview: Retire bespoke GSAP scroll choreography; restore conventional homepage and Codenames case study; ADR; remove GSAP when unused; before/after visual evidence.
todos:
  - id: phase-0-adr
    content: "PR: ADR + AGENTS/README/homepage-cinematic banner; scroll choreography default rejected"
    status: pending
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

|                    |                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md)      |
| **Phase**          | **0** — Scroll retirement & production baseline                                                         |
| **Entry criteria** | **G0** — plan-only PR merged to `main` (not `plan-review` delivery alone)                               |
| **Dependencies**   | None for `phase-0-adr`; home/Codenames slices need ADR                                                  |
| **Exit criteria**  | All slices below done; GSAP removed when unused; retirement visuals in PRs; roadmap Phase 0 row updated |

## Current-state evidence (audit)

| Asset                                                                                                      | Role                                                                        |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [`components/home/MethodReveal.tsx`](../../components/home/MethodReveal.tsx)                               | Homepage ScrollTrigger stagger                                              |
| [`components/projects/codenames-choreography.ts`](../../components/projects/codenames-choreography.ts)     | Pin/scrub beats                                                             |
| [`components/projects/CodenamesCaseExperience.tsx`](../../components/projects/CodenamesCaseExperience.tsx) | Client arm + SSR markup                                                     |
| [`app/styles/codenames-case.css`](../../app/styles/codenames-case.css)                                     | Large choreography-specific stylesheet (re-measure at slice start: `wc -l`) |
| [`e2e/home-method-reveal.spec.ts`](../../e2e/home-method-reveal.spec.ts)                                   | GSAP contracts                                                              |
| [`e2e/happy-path.spec.ts`](../../e2e/happy-path.spec.ts)                                                   | Codenames scroll states                                                     |

**Keep:** `.fade-in` in [`app/styles/components.css`](../../app/styles/components.css); [`tests/codenames-experience.test.ts`](../../tests/codenames-experience.test.ts) (content); theme/focus motion.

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

**Goal:** `docs/decisions/asset-driven-motion-design.md`:

- Retired: **scroll choreography as architectural default** (scroll-craft → GSAP pin/scrub).
- **GSAP:** remove from `package.json` only when no consumers (`phase-0-remove-gsap`); future use via vetted components allowed with evidence—not banned outright.
- Retain runtime-agnostic rules from [`docs/experiments/scroll-craft-baseline.md`](../../docs/experiments/scroll-craft-baseline.md).

**Files:** [`AGENTS.md`](../../AGENTS.md) (replace § Scroll runtime), [`README.md`](../../README.md), banner [`docs/experiments/homepage-cinematic-concepts.md`](../../docs/experiments/homepage-cinematic-concepts.md).

**Acceptance:** Docs-only merge-safe.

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

Deliverables: ADR; update AGENTS.md, README, banner homepage-cinematic-concepts. Mark phase-0-adr completed in motion-00 plan frontmatter in this PR.

Verification: format:check; roadmap Plan validation section if plan frontmatter edited.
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
