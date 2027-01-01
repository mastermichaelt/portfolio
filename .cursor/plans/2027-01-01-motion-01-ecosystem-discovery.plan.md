---
name: Motion phase 1 — ecosystem discovery
overview: Portfolio-scoped research on motion runtimes, component sources, and asset pipelines—shortlists only; no production dependencies.
todos:
  - id: phase-1-ecosystem-brief
    content: "PR: docs/experiments/motion-ecosystem-evaluation.md + asset governance template"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — archive plan; roadmap Phase 1 complete"
    status: pending
isProject: false
---

# Motion phase 1 — ecosystem & asset discovery

## Parent plan

|                    |                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md)                                    |
| **Phase**          | **1** — Ecosystem & asset discovery                                                                                                   |
| **Entry criteria** | **`phase-0-adr` merged to `main`** for `phase-1-ecosystem-brief` (may overlap remaining Phase 0 slices; docs-only per roadmap **M4**) |
| **Dependencies**   | ADR on `main` before starting research; **Phase 2** requires full [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md) exit  |
| **Exit criteria**  | Evaluation doc merged; labelled **candidate** shortlists; governance template; no root prod deps added                                |

**Elaboration:** **Research-ready** — do not select winning stack here.

## Asset and component governance

Template for Phase 2+ (also referenced by [motion-03](./2027-01-01-motion-03-articles-production.plan.md) on promotion):

| Field                   | Required                                  |
| ----------------------- | ----------------------------------------- |
| Id                      | Stable name                               |
| Source URL              | Upstream canonical                        |
| Licence                 | e.g. CC0, MIT, **MIT + Commons Clause**   |
| Version / commit        | npm version or Git SHA / museum accession |
| Local modifications     | Or “none”                                 |
| Production dependencies | Root `package.json` only when promoted    |

**React Bits:** Record **MIT + Commons Clause**; flag commercial-use implications in evaluation matrix—no production promotion without explicit operator acceptance in **G1/G3**.

**Locations:** `vendor/*/PROVENANCE.md`, `public/art/*/PROVENANCE.md`, `docs/experiments/asset-registry.md` (or slice appendix).

## Recommended execution authority

| Slice                   | Recommended authority | Agent instruction                        |
| ----------------------- | --------------------- | ---------------------------------------- |
| phase-1-ecosystem-brief | Open PR only          | Do not merge. Stop after opening the PR. |
| plan-closure            | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

## Repository topology

**`main`**; docs-only slices merge-safe alone.

---

## Slice — phase-1-ecosystem-brief

**Recommended authority:** Open PR only

**Rationale:**

- Research doc informs Phase 2 without committing production deps.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** [`docs/experiments/motion-ecosystem-evaluation.md`](../../docs/experiments/motion-ecosystem-evaluation.md):

**Rows (minimum):** React Bits, Motion, Motion Primitives, Magic UI, Aceternity UI, Paper Shaders, LottieFiles, Rive, Codrops patterns, View Transition API, native CSS, public-domain collections.

**Columns:** Visual fit for `/articles`, Next App Router, TypeScript, **licence** (incl. Commons Clause), a11y/reduced-motion, bundle, maintenance, agent/registry ergonomics.

**Outputs:** Shortlists (engines, component sources, asset pipelines) labelled **candidates, not decisions**; notes from **live previews actually opened**.

**Optional gitignored:** `.agent-runs/motion-ecosystem/` for bundle sniff tests.

**Acceptance:** No changes to [`package.json`](../../package.json) dependencies; no `/articles` route changes.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Archive completed phase plan.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `phase-1-ecosystem-brief` merged.

**Goal:** Move plan to `.cursor/plans/archive/2027-01-01-motion-01-ecosystem-discovery.plan.md`; roadmap Phase 1 **complete**.

**Reference hygiene:** Point roadmap and siblings at archive path; retain `docs/experiments/motion-ecosystem-evaluation.md` as durable research output.

**Acceptance:** Docs-only; `phase-1-ecosystem-brief` completed in frontmatter.

---

## Agent prompts (copy/paste for Cursor)

### phase-1-ecosystem-brief

```text
@.cursor/plans/2027-01-01-motion-01-ecosystem-discovery.plan.md
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Implement slice phase-1-ecosystem-brief only. Prerequisite: phase-0-adr merged (may overlap other Phase 0 slices). Do not start Phase 2. Do not add root production dependencies.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; PR base must be main.

Deliverables: motion-ecosystem-evaluation.md + governance field template; React Bits Commons Clause called out. Mark phase-1-ecosystem-brief completed in motion-01 plan frontmatter in this PR.

Verification: format:check; docs-only.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-motion-01-ecosystem-discovery.plan.md

Execute only motion-01 plan-closure after phase-1-ecosystem-brief merged.

Authority: Open PR only — docs-only; do not merge.

Deliverables: archive motion-01 plan with # Shipped; mark plan-closure completed.

Topology: start from latest origin/main; PR base must be main.

Verification: roadmap Plan validation section if needed.
```
