---
name: Motion phase 4 — verification hardening
overview: "Provisional: optional infrastructure after G2—scripts, budgets, extended e2e. Does not define or defer Phase 3 production acceptance."
todos:
  - id: phase-4-verification-infrastructure
    content: "PR: repeatable perf capture, budget docs, supplemental e2e—no new acceptance definition"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — archive plan; roadmap Phase 4 complete"
    status: pending
isProject: false
---

# Motion phase 4 — verification & experience hardening

## Parent plan

|                    |                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md)                  |
| **Phase**          | **4** — Verification infrastructure                                                                                 |
| **Entry criteria** | **G2** — [motion-03](./2027-01-01-motion-03-articles-production.plan.md) production merged                          |
| **Dependencies**   | Phase 3 exit                                                                                                        |
| **Exit criteria**  | Infra slice merged **or** [documented skip](#documented-skip-when-infra-is-not-justified); roadmap Phase 4 complete |

**Elaboration:** **Provisional** scope until `/articles` ships. This phase **hardens repeatability**; it **must not** be where Phase 3 first proves a11y, performance, responsive behaviour, or visual quality.

## In scope (examples—refine when executing)

- Script or doc for consistent Lighthouse/Web Vitals capture on `/`, `/articles`, `/projects/codenames-ai`
- Documented incremental budgets in `docs/`
- Supplemental e2e: repeated interaction, off-viewport animation idle, theme toggle on `/articles`
- Import guard for `experiments/**` if not landed in Phase 2

## Documented skip (when infra is not justified)

If repeatable scripts or extended e2e are **not** worth maintaining after G2:

1. Open a **docs-only** PR recording rationale in `docs/decisions/motion-verification-infra-skip.md` (or equivalent durable path).
2. Mark `phase-4-verification-infrastructure` todo **`cancelled`** in motion-04 frontmatter in that PR; cite the decision doc in `# Shipped` or PR body.
3. Proceed to [plan-closure](#slice--plan-closure) without merging infra.

**Constraints:** Skip does **not** relax [motion-03](./2027-01-01-motion-03-articles-production.plan.md) acceptance or thresholds. Skip does **not** block [roadmap programme closure](./2027-01-01-asset-driven-motion-roadmap.plan.md#programme-closure).

## Out of scope

- Redefining [motion-03 merge gate](./2027-01-01-motion-03-articles-production.plan.md#production-merge-gate)
- Substituting for **G2** human visual review
- New `/articles` visual direction without new G1

## Recommended execution authority

| Slice                               | Recommended authority | Agent instruction                        |
| ----------------------------------- | --------------------- | ---------------------------------------- |
| phase-4-verification-infrastructure | Open PR only          | Do not merge. Stop after opening the PR. |
| plan-closure                        | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

---

## Slice — phase-4-verification-infrastructure

**Recommended authority:** Open PR only

**Rationale:**

- Repeatable verification tooling after production acceptance—not a substitute for Phase 3 gate.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Optional scripts/docs/supplemental e2e per plan scope.

**Acceptance:** Merge-safe on `main`; CI green; no mandatory UX change unless fixing regression.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Archive completed phase plan.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `phase-4-verification-infrastructure` **merged**, **or** documented skip completed (infra todo `cancelled` + decision doc merged).

**Goal:** Archive to `.cursor/plans/archive/2027-01-01-motion-04-verification-hardening.plan.md`; roadmap Phase 4 **complete**.

**Reference hygiene:** Update active links to archive path; preserve skip decision under `docs/decisions/` when used.

**Acceptance:** Docs-only; plan-closure todo complete.

---

## Agent prompts (copy/paste for Cursor)

### phase-4-verification-infrastructure

```text
@.cursor/plans/2027-01-01-motion-04-verification-hardening.plan.md

Implement slice phase-4-verification-infrastructure only. Prerequisite: motion-03 merged with G2.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; PR base must be main.

Deliverables: verification infra per plan; do not move Phase 3 acceptance criteria here. Mark phase-4-verification-infrastructure completed in motion-04 plan frontmatter in this PR. If infra is not justified, use plan § Documented skip instead (do not run this prompt).

Verification: full CI.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-motion-04-verification-hardening.plan.md
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Execute motion-04 plan-closure after phase-4-verification-infrastructure merged OR after documented skip per plan § Documented skip (docs/decisions/motion-verification-infra-skip.md + phase-4-verification-infrastructure cancelled).

Authority: Open PR only — docs-only archive PR.

Topology: start from latest origin/main; PR base must be main.

Deliverables: archive motion-04 plan; roadmap Phase 4 complete; update cross-plan links to archive path.

Verification: roadmap Plan validation section.
```
