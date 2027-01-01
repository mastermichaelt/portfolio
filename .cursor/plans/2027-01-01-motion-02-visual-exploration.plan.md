---
name: Motion phase 2 — visual exploration
overview: Build-isolated prototypes with real assets; G1 approval; stylistic constraints open to challenge; no production /articles integration.
todos:
  - id: phase-2-exploration
    content: "PR: experiments/articles-visual-directions/ + import guard; G1 comparison memo"
    status: pending
  - id: phase-2-direction-record
    content: "PR: docs-only direction record after human G1"
    status: pending
  - id: plan-closure
    content: "Docs-only PR — archive plan; roadmap Phase 2 complete"
    status: pending
isProject: false
---

# Motion phase 2 — isolated visual design exploration

## Parent plan

|                    |                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md)                                         |
| **Phase**          | **2** — Isolated visual exploration                                                                                                        |
| **Entry criteria** | **Phase 0 exit and Phase 1 exit** (roadmap **M4** — Phase 1 research may overlap Phase 0, but Phase 2 does not start until both complete)  |
| **Dependencies**   | [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md) and [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md) complete |
| **Exit criteria**  | Prototypes runnable locally; **G1** recorded; direction doc merged; no prod `/articles` change                                             |

**Elaboration:** Define **2–4 candidate directions** (illustrated atlas, field-report archive, discipline explorer, curated art + transitions, etc.) — **none predetermined**. Compare against current UI including **challenges to hairlines, elevation, typography-only** layouts using side-by-side evidence. [`docs/design-system.md`](../../docs/design-system.md) is a baseline for comparison, not a veto.

## Prototype build isolation

**Not sufficient:** `noindex`, robots omission, or hiding from [`SiteHeader`](../../components/SiteHeader.tsx).

**Required:**

```text
experiments/articles-visual-directions/
  README.md
  package.json          # prototype-only deps (optional mini-app)
  … entrypoints …
  assets/
  PROVENANCE.md
  asset-registry.md
```

| Rule                             |                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| No `app/` routes                 | Prototypes never under `app/(site)/`                                                                               |
| No prod imports from experiments | Guard test: `experiments/**` not imported by `app/`, `components/`, `lib/`, `content/`, `domain/`, `repositories/` |
| Root `package.json`              | No new deps until Phase 3 promotion                                                                                |
| `npm run build`                  | Must not bundle experiment code                                                                                    |

## Recommended execution authority

| Slice                    | Recommended authority | Agent instruction                        |
| ------------------------ | --------------------- | ---------------------------------------- |
| phase-2-exploration      | Open PR only          | Do not merge. Stop after opening the PR. |
| phase-2-direction-record | Open PR only          | Do not merge. Stop after opening the PR. |
| plan-closure             | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

---

## Slice — phase-2-exploration

**Recommended authority:** Open PR only

**Rationale:**

- Visual directions must be judged from real prototypes outside production builds.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Runnable prototypes; real assets and shortlisted components; governance manifests per [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md).

**Deliverables:** `experiments/articles-visual-directions/README.md` (local run); comparison memo for **G1** (operator reviews renders outside CI).

**Non-goals:** Change [`content/articles.ts`](../../content/articles.ts) taxonomy; sitemap/production routes.

**Acceptance:** Import guard in CI/tests; build unchanged for production graph.

---

## Slice — phase-2-direction-record

**Recommended authority:** Open PR only

**Rationale:**

- Locks G1 decision for Phase 3 without production integration.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisite:** **G1** sign-off referenced in PR.

**Goal:** Docs-only record: chosen direction, rejected paths, stylistic deltas vs design system, asset registry summary, primitive candidates for Phase 3.

**Acceptance:** No production `/articles` UI.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Archive completed phase plan.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisites:** `phase-2-direction-record` merged.

**Goal:** Archive to `.cursor/plans/archive/2027-01-01-motion-02-visual-exploration.plan.md`; roadmap Phase 2 **complete**.

**Reference hygiene:** Update links to archive path; preserve G1 direction record location (`docs/` path named in direction-record PR).

**Acceptance:** Docs-only; phase todos complete.

---

## Agent prompts (copy/paste for Cursor)

### phase-2-exploration

```text
@.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md

Implement slice phase-2-exploration only. Prerequisites: Phase 0 and Phase 1 exit per roadmap. No app/ routes; no production /articles.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main; PR base must be main.

Deliverables: experiments/articles-visual-directions/ per plan; import guard; G1 memo. Mark phase-2-exploration completed in motion-02 plan frontmatter in this PR.

Verification: npm run build; guard test; content/articles.ts unchanged.
```

### phase-2-direction-record

```text
@.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md

Implement slice phase-2-direction-record only. Prerequisite: G1 documented in PR.

Authority: Open PR only — implement and open the PR; do not merge.

Deliverables: docs-only direction record. Mark phase-2-direction-record completed in motion-02 plan frontmatter in this PR.

Topology: start from latest origin/main; PR base must be main.

Verification: no production /articles change.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md

Execute motion-02 plan-closure after phase-2-direction-record merged.

Authority: Open PR only — docs-only archive PR.

Topology: start from latest origin/main; PR base must be main.

Deliverables: # Shipped; archive plan; roadmap Phase 2 complete.

Verification: roadmap Plan validation section if needed.
```
