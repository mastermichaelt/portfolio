---
name: Motion phase 1 — ecosystem discovery
overview: Component-first ecosystem discovery—collections, assets, effects, then engines; browser-evaluated shortlists; no production dependencies.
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

**Methodology:** **Component-first, engine-second** ([ADR §1a](../../docs/decisions/asset-driven-motion-design.md); roadmap [M6](../../.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md#cross-phase-decisions-locked-at-roadmap-level)).

## Parent plan

|                    |                                                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md)                                                                          |
| **Phase**          | **1** — Ecosystem & asset discovery                                                                                                                                         |
| **Entry criteria** | **`phase-0-adr` merged to `main`** for `phase-1-ecosystem-brief` (may overlap remaining Phase 0 slices; docs-only per roadmap **M4**)                                       |
| **Dependencies**   | ADR on `main` before starting research; **Phase 2** requires full [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md) exit                                        |
| **Exit criteria**  | Evaluation doc merged; **component-first** investigation complete; labelled **candidate** shortlists with browser-reviewed examples; governance template; no root prod deps |

**Elaboration:** **Research-ready** — component-first, engine-second per [ADR §1a](../../docs/decisions/asset-driven-motion-design.md). Do not select winning stack here.

## Component-first investigation order

Investigate in **priority order** (engines last):

1. **Component collections** — React Bits, Magic UI, Motion Primitives, Aceternity UI (and peers surfaced during research).
2. **Visual asset libraries** — LottieFiles, Rive Community, public-domain / museum collections.
3. **Specialised visual effects** — shaders, canvas patterns, Codrops-style references.
4. **Underlying animation engines** — Motion, GSAP, native CSS / View Transitions / Web Animations.

Evaluate **working examples in rendered browsers**, not documentation, popularity, or feature matrices alone. **Adoption metrics** are supporting evidence, not a substitute for visual fit and interaction quality.

### Shortlist record (per candidate example)

For each shortlisted example, capture:

| Field                    | Content                                                   |
| ------------------------ | --------------------------------------------------------- |
| Live demonstration URL   | Runnable demo or official preview                         |
| Source URL               | Component repo, asset page, or pattern origin             |
| Visual characteristics   | Aesthetic, motion temperament, density                    |
| Interaction quality      | Navigation, input, mobile behaviour observed              |
| TEAM Portability         | Fit for `/articles` band model and canonical inventory    |
| Runtime and dependencies | What the example actually runs on                         |
| Customisation effort     | Integration surface, theming, content swap                |
| Accessibility            | Reduced motion, keyboard, contrast notes from observation |
| Performance              | Load, jank, mobile impression                             |
| Licensing                | Including Commons Clause and commercial-use flags         |

Outputs remain **candidates, not decisions** until **G1** ([motion-02](./2027-01-01-motion-02-visual-exploration.plan.md)).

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

**Goal:** [`docs/experiments/motion-ecosystem-evaluation.md`](../../docs/experiments/motion-ecosystem-evaluation.md) structured per [Component-first investigation order](#component-first-investigation-order):

**Required coverage:** tiers 1–4 above (component collections through engines). Include additional peers only when browser review surfaces strong visual fit.

**Evaluation method:** Open live demos/previews; record findings using the [shortlist record](#shortlist-record-per-candidate-example) table. Do not rank primarily on GitHub stars, npm downloads, or doc completeness.

**Outputs:** Separate labelled shortlists for **components**, **assets**, **effects**, and **engines** — all **candidates, not decisions**; cross-links from each shortlist entry to observed demo URLs.

**Optional gitignored:** `.agent-runs/motion-ecosystem/` for screenshots, bundle sniff tests, or review notes.

**Acceptance:** Investigation follows component-first order; each shortlisted example has demo + source URLs and TEAM Portability notes; React Bits **MIT + Commons Clause** called out; no changes to [`package.json`](../../package.json) dependencies; no `/articles` route changes.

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

Deliverables: motion-ecosystem-evaluation.md (component-first tiers 1–4, browser-reviewed shortlists, per-example record fields) + governance field template; React Bits Commons Clause called out. Follow ADR §1a and roadmap M6. Mark phase-1-ecosystem-brief completed in motion-01 plan frontmatter in this PR.

Verification: format:check; docs-only; confirm investigation order and shortlist fields in evaluation doc.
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
