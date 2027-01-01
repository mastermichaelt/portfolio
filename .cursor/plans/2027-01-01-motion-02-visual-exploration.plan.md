---
name: Motion phase 2 — visual exploration
overview: Adapt Phase 1 working visual examples in isolated prototypes; rendered evidence before production engineering; G1; no /articles production integration.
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

**Methodology:** **Component-first, engine-second** ([ADR §1a](../../docs/decisions/asset-driven-motion-design.md); roadmap [M6](../../.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md#cross-phase-decisions-locked-at-roadmap-level)).

## Parent plan

|                    |                                                                                                                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Parent roadmap** | [2027-01-01-asset-driven-motion-roadmap.plan.md](./2027-01-01-asset-driven-motion-roadmap.plan.md)                                                                                           |
| **Phase**          | **2** — Isolated visual exploration                                                                                                                                                          |
| **Entry criteria** | **Phase 0 exit and Phase 1 exit** (roadmap **M4** — Phase 1 research may overlap Phase 0, but Phase 2 does not start until both complete)                                                    |
| **Dependencies**   | [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md) and [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md) complete                                                   |
| **Exit criteria**  | Prototypes from Phase 1 examples; **rendered visual evidence** (desktop + mobile); bespoke infra gap analysis when needed; **G1** recorded; direction doc merged; no prod `/articles` change |

**Elaboration:** **Component-first, engine-second** ([ADR §1a](../../docs/decisions/asset-driven-motion-design.md), roadmap **M6**). Start from **compelling working examples** identified in [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md)—adapt and compose with **real portfolio content and assets**, not agent-invented motion systems. Define **2–4 candidate directions** (illustrated atlas, field-report archive, discipline explorer, curated art + transitions, etc.) — **none predetermined**. Compare against current UI including **challenges to hairlines, elevation, typography-only** layouts using side-by-side **rendered** evidence. [`docs/design-system.md`](../../docs/design-system.md) is a baseline for comparison, not a veto.

## Exploration methodology (component-first)

| Priority | Activity                                                                                                             |
| -------- | -------------------------------------------------------------------------------------------------------------------- |
| Source   | Pick concrete examples from Phase 1 shortlists (demo URLs documented).                                               |
| Adapt    | Swap in portfolio copy, article band structure, and curated assets—not placeholder lorem.                            |
| Compose  | Combine shortlisted components/effects; avoid new site-wide choreography unless justified.                           |
| Judge    | Visual composition, asset quality, navigation/interaction, desktop + mobile renders, aesthetic differentiation.      |
| Gate     | **Rendered visual evidence** required before deeper production engineering investment.                               |
| Bespoke  | If custom infrastructure is needed, document **which components were evaluated** and **why they were insufficient**. |

Preserve: [client motion enhancement](../../docs/decisions/client-motion-enhancement.md), [prototype build isolation](#prototype-build-isolation), [asset governance](./2027-01-01-motion-01-ecosystem-discovery.plan.md#asset-and-component-governance), and **G1** human approval.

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

**Goal:** Runnable prototypes **derived from Phase 1 working examples**; real assets and shortlisted components; governance manifests per [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md).

**Deliverables:** `experiments/articles-visual-directions/README.md` (local run; cite Phase 1 demo/source URLs per direction); **rendered visual evidence** (desktop + mobile captures or equivalent) in PR or gitignored memo path; **G1** comparison memo; **bespoke gap analysis** when any direction requires infrastructure not present in shortlisted components.

**Non-goals:** Greenfield scroll choreography; inventing motion systems without Phase 1 precedent; changing [`content/articles.ts`](../../content/articles.ts) taxonomy; sitemap/production routes.

**Acceptance:** Each direction traces to Phase 1 shortlist entries; import guard in CI/tests; build unchanged for production graph; rendered evidence attached before merge request asks for production engineering follow-on.

---

## Slice — phase-2-direction-record

**Recommended authority:** Open PR only

**Rationale:**

- Locks G1 decision for Phase 3 without production integration.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Prerequisite:** **G1** sign-off referenced in PR.

**Goal:** Docs-only record: chosen direction, rejected paths, **Phase 1 examples adapted**, stylistic deltas vs design system, asset registry summary, primitive candidates for Phase 3, and **documented bespoke gaps** (if any).

**Acceptance:** No production `/articles` UI; G1 references rendered evidence from exploration slice.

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

Deliverables: experiments/articles-visual-directions/ per plan (adapt Phase 1 working examples; real content/assets); import guard; rendered desktop+mobile evidence; G1 memo; bespoke gap doc if needed. Follow ADR §1a and roadmap M6. Mark phase-2-exploration completed in motion-02 plan frontmatter in this PR.

Verification: npm run build; guard test; content/articles.ts unchanged; each direction links to Phase 1 shortlist entries.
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
