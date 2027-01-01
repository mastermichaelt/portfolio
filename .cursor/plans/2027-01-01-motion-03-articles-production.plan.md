---
name: Motion phase 3 — articles production
overview: "Provisional: integrate G1-approved direction into /articles. Merge blocked until production acceptance + G2—not deferrable to Phase 4."
todos:
  - id: phase-3-articles-production
    content: "PR: production /articles + full acceptance checklist + G2 before merge"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — archive plan after production PR merged with G2"
    status: pending
isProject: false
---

# Motion phase 3 — articles production integration

## Parent plan

|                    |                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md) |
| **Phase**          | **3** — Articles production                                                                        |
| **Entry criteria** | **G1** + [motion-02 direction record](./2027-01-01-motion-02-visual-exploration.plan.md) merged    |
| **Dependencies**   | Phases 0–2 complete                                                                                |
| **Exit criteria**  | Production `/articles` merged with **G2**; roadmap Phase 3 complete                                |

**Elaboration:** **Provisional** until G1 record exists. Implementation details (components, deps, layout) come from the direction record—not pre-specified here.

## Production merge gate

**This PR must not merge until every row passes.** Phase 4 does not carry first-time acceptance.

| Category          | Merge requirements                                                                                                                                                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Experience**    | Coherent direction; meaningful motion; desktop + mobile; light + dark; substantive content without interaction in first paint                                                                                                                            |
| **Accessibility** | [`e2e/accessibility.spec.ts`](../../e2e/accessibility.spec.ts) clean on `/articles`; new controls covered; [`tests/reduced-motion.test.ts`](../../tests/reduced-motion.test.ts) for new classes; keyboard band index → content; focus during transitions |
| **Performance**   | **Baseline + regression thresholds** recorded **before** coding (see below); post-change LCP/CLS/INP + JS weight measured against those thresholds; lazy/off-viewport motion                                                                             |
| **Responsive**    | E2e at mobile + desktop for new layout                                                                                                                                                                                                                   |
| **Visual**        | **G2:** operator before/after captures attached to PR                                                                                                                                                                                                    |
| **Integrity**     | **26** articles; bands **6/4/6/4/6**; lifecycle questions, leads, `#line-*`, DEV CTA; [`groupArticleLines`](../../lib/article-lines.ts) semantics                                                                                                        |

## Performance regression thresholds (before implementation)

**Order of work:** capture baseline → **define and merge threshold doc** (or PR description section agreed with operator) → only then begin production integration coding.

1. **Baseline capture** — current `/articles` LCP, CLS, INP (lab or field-consistent method), total JS weight, and critical bundle hints; store in `docs/` or attach to the production PR thread.
2. **Thresholds** — explicit max regression per metric (e.g. CLS must not worsen beyond baseline + agreed delta; LCP/INP budgets stated in ms; JS weight ceiling). Thresholds are **acceptance criteria**, not post-hoc commentary.
3. **Verification** — production PR documents measured values **against** thresholds; failures block merge even if Phase 4 infra does not exist.

Phase 4 may later automate capture; it **does not** establish Phase 3 thresholds retroactively.

## Preserved architecture (production)

- Canonical: [`content/articles.ts`](../../content/articles.ts), [`content/article-lines.ts`](../../content/article-lines.ts).
- Route: [`app/(site)/articles/page.tsx`](<../../app/(site)/articles/page.tsx>).
- No parallel inventory; SSR floor + progressive enhancement; no scroll hijacking.
- Promote assets from `experiments/` with full [governance](./2027-01-01-motion-01-ecosystem-discovery.plan.md#asset-and-component-governance).

**Typical touchpoints (confirm against direction record):** `components/articles/*`, `app/styles/articles.css`, `public/art/articles/*`.

## Recommended execution authority

| Slice                       | Recommended authority | Agent instruction                        |
| --------------------------- | --------------------- | ---------------------------------------- |
| phase-3-articles-production | Open PR only          | Do not merge. Stop after opening the PR. |
| plan-closure                | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

---

## Slice — phase-3-articles-production

**Recommended authority:** Open PR only

**Rationale:**

- Production `/articles` ships only after full acceptance and G2—cannot defer to Phase 4.

**Agent instruction:** Do not merge until production merge gate + **G2** documented. **Do not start implementation** until baseline and regression thresholds are recorded. Stop after opening the PR when waiting on G2 evidence. Open PR when ready for review; update PR body if acceptance evidence lands in follow-up commits **before** merge.

**Verification:**

```bash
npm run lint && npm run typecheck && npm test
npm run test:e2e  # articles-related paths
npm run build
```

Plus manual: Lighthouse or equivalent on `/articles`; G2 attachments.

**Acceptance:** Full [production merge gate](#production-merge-gate) satisfied; G2 documented; tests and build green.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Archive phase plan after production merge with G2.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisite:** `phase-3-articles-production` merged with G2.

**Goal:** Archive to `.cursor/plans/archive/2027-01-01-motion-03-articles-production.plan.md`; roadmap Phase 3 **complete**.

**Reference hygiene:** Point sibling links at archive path; keep production evidence (G2 captures, threshold doc) under `docs/` or PR history—not only in archived plan.

**Acceptance:** Docs-only; `phase-3-articles-production` completed in frontmatter.

---

## Agent prompts (copy/paste for Cursor)

### phase-3-articles-production

```text
@.cursor/plans/2027-01-01-motion-03-articles-production.plan.md
@.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md

Implement slice phase-3-articles-production only. Prerequisite: motion-02 direction record merged.

Authority: Open PR only — open PR for review; do not merge until production merge gate and G2 are satisfied.

Topology: start from latest origin/main; PR base must be main.

Deliverables: baseline + regression thresholds before coding; production /articles per approved direction; governed asset promotion; preserve 26-article TEAM IA. Mark phase-3-articles-production completed in motion-03 plan frontmatter in the merging PR only.

Verification: full merge gate table; thresholds satisfied; axe; e2e; performance vs thresholds; G2 renders in PR.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-motion-03-articles-production.plan.md

Execute motion-03 plan-closure after phase-3-articles-production merged with G2.

Authority: Open PR only — docs-only archive PR.

Topology: start from latest origin/main; PR base must be main.

Deliverables: # Shipped; archive motion-03 plan.

Verification: G2 satisfied; roadmap Plan validation section if needed.
```
