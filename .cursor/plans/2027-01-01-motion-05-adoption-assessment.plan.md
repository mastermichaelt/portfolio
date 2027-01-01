---
name: Motion phase 5 — adoption assessment
overview: "Provisional: docs-only assessment of broader adoption after G2; precedes G3 standard promotion; no design-system/AGENTS promotion in this slice."
todos:
  - id: phase-5-adoption-assessment
    content: "PR: adoption assessment doc; primitives recommended for G3 only"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — archive plan; roadmap Phase 5 complete"
    status: pending
isProject: false
---

# Motion phase 5 — broader adoption assessment

## Parent plan

|                    |                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md) |
| **Phase**          | **5** — Broader adoption assessment                                                                |
| **Entry criteria** | **G2** satisfied                                                                                   |
| **Dependencies**   | Phase 3 exit (may parallel [motion-04](./2027-01-01-motion-04-verification-hardening.plan.md))     |
| **Exit criteria**  | Assessment doc merged; informs **G3**; roadmap Phase 5 complete                                    |

**Elaboration:** **Provisional** until `/articles` evidence exists. No simultaneous portfolio-wide redesign in this slice.

## G3 relationship

| Step               | Owner                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Phase 5 assessment | Recommends **whether** and **where** to apply patterns (Codenames, projects index, home, ecosystem)                                              |
| **G3** (human)     | Approves promoting **named** primitives/conventions to [`docs/design-system.md`](../../docs/design-system.md) and [`AGENTS.md`](../../AGENTS.md) |
| Follow-on PR(s)    | Implement G3 doc updates and any scoped rollouts—**outside** this plan unless new child plan created                                             |

**Do not** update design-system or AGENTS motion standards in `phase-5-adoption-assessment` PR.

## Recommended execution authority

| Slice                       | Recommended authority | Agent instruction                        |
| --------------------------- | --------------------- | ---------------------------------------- |
| phase-5-adoption-assessment | Open PR only          | Do not merge. Stop after opening the PR. |
| plan-closure                | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

---

## Slice — phase-5-adoption-assessment

**Recommended authority:** Open PR only

**Rationale:**

- Broader adoption decision precedes G3 standard promotion.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** `docs/decisions/motion-adoption-assessment.md` (or `docs/experiments/`):

- Per-surface recommendation: adopt / defer / reject with evidence from `/articles`
- Risks of portfolio-wide motion creep
- Candidate primitives **for G3 consideration only**
- Retirement criteria if motion stack fails in production

**Acceptance:** Docs-only; no broad route redesign; no design-system/AGENTS updates in this PR.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Archive completed phase plan before roadmap closure.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `phase-5-adoption-assessment` merged.

**Goal:** Archive to `.cursor/plans/archive/2027-01-01-motion-05-adoption-assessment.plan.md`; roadmap Phase 5 **complete**.

**Reference hygiene:** Update active links to archive path; keep `docs/decisions/motion-adoption-assessment.md` (or chosen path) as the durable G3 input.

**Acceptance:** Docs-only.

---

## Agent prompts (copy/paste for Cursor)

### phase-5-adoption-assessment

```text
@.cursor/plans/2027-01-01-motion-05-adoption-assessment.plan.md

Implement slice phase-5-adoption-assessment only. Prerequisite: G2 complete.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; PR base must be main.

Deliverables: adoption assessment doc; do not update design-system.md or AGENTS.md in this PR. Mark phase-5-adoption-assessment completed in motion-05 plan frontmatter in this PR.

Verification: docs-only; format:check.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-motion-05-adoption-assessment.plan.md

Execute motion-05 plan-closure after phase-5-adoption-assessment merged.

Authority: Open PR only — docs-only archive PR.

Topology: start from latest origin/main; PR base must be main.

Deliverables: archive motion-05 plan; roadmap Phase 5 complete; note G3 may follow separately.

Verification: roadmap Plan validation section if needed.
```
