---
name: Asset-driven motion roadmap
overview: Parent orchestration plan for retiring scroll choreography and evolving toward asset-driven motion design (phases 0–5). Child phase plans hold slices and verification; detail lives there—not here.
todos:
  - id: plan-review
    content: "Plan-only PR: commit roadmap + motion-00…05 child plans; plan-validator; no implementation"
    status: completed
  - id: plan-closure
    content: "Docs-only PR when phases 0–5 child plan-closures complete — archive roadmap and update references"
    status: pending
isProject: false
---

# Asset-driven motion design — roadmap

**Role:** **Parent orchestration plan** for the asset-driven motion initiative. Single source of truth for **execution order**, **phase status**, **dependencies**, and **human gates**. Child phase plans are independently executable.

**Created:** 2027-01-01 (filename date = plan authorship).

**Current phase:** **Phase 0 queued** — [motion-00 scroll retirement](./2027-01-01-motion-00-scroll-retirement.plan.md) (not started until `plan-review` merges).

## Child phase plans

| Phase | Child plan                                                                                                   | Elaboration level                                              |
| ----- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| 0     | [2027-01-01-motion-00-scroll-retirement.plan.md](./2027-01-01-motion-00-scroll-retirement.plan.md)           | **Implementation-ready**                                       |
| 1     | [2027-01-01-motion-01-ecosystem-discovery.plan.md](./2027-01-01-motion-01-ecosystem-discovery.plan.md)       | **Research-ready**                                             |
| 2     | [2027-01-01-motion-02-visual-exploration.plan.md](./2027-01-01-motion-02-visual-exploration.plan.md)         | Exploration deliverables + **G1**; direction not predetermined |
| 3     | [2027-01-01-motion-03-articles-production.plan.md](./2027-01-01-motion-03-articles-production.plan.md)       | **Provisional** until G1 + direction record                    |
| 4     | [2027-01-01-motion-04-verification-hardening.plan.md](./2027-01-01-motion-04-verification-hardening.plan.md) | **Provisional** infrastructure follow-on after **G2**          |
| 5     | [2027-01-01-motion-05-adoption-assessment.plan.md](./2027-01-01-motion-05-adoption-assessment.plan.md)       | **Provisional**; precedes **G3**                               |

```text
Asset-driven motion roadmap
│
├── Phase 0 — Scroll retirement & production baseline
│   └── 2027-01-01-motion-00-scroll-retirement.plan.md
│
├── Phase 1 — Motion ecosystem & asset discovery
│   └── 2027-01-01-motion-01-ecosystem-discovery.plan.md
│
├── Phase 2 — Isolated visual exploration
│   └── 2027-01-01-motion-02-visual-exploration.plan.md
│
├── Phase 3 — Articles production integration
│   └── 2027-01-01-motion-03-articles-production.plan.md
│
├── Phase 4 — Verification & experience hardening (infrastructure)
│   └── 2027-01-01-motion-04-verification-hardening.plan.md
│
└── Phase 5 — Broader adoption assessment
    └── 2027-01-01-motion-05-adoption-assessment.plan.md
```

## Strategic intent

Evolve the portfolio from **bespoke scroll choreography** toward **curated visual assets**, **reusable motion primitives**, and **explicit user-driven navigation**—using AI primarily for composition, integration, adaptation, and verification.

**Reference quality bar (not a spec):** [dev-2026-yearbook](https://github.com/levelksk/dev-2026-yearbook) — provenance-first art, coherent metaphor, explicit paths, simple technology, strong human review.

## Goals and non-goals

### Goals

- Substance readable immediately; motion supports navigation or relationships.
- Preserve **TEAM Portability** on `/articles`, canonical inventory (**26** articles; band counts **6 / 4 / 6 / 4 / 6** per [`tests/article-lines.test.ts`](../../tests/article-lines.test.ts)), and repository layering.
- Record why **scroll choreography as architectural default** was retired ([scroll-craft baseline](../../docs/experiments/scroll-craft-baseline.md) retained as methodology only).

### Non-goals

- Reproducing the yearbook site.
- Mandating Motion, Lottie, Rive, or registries before Phase 1–2 evidence.
- Parallel article inventories.
- Portfolio-wide redesign before Phase 5 assessment after **G2**.

## Architectural principles and enduring constraints

| Enduring (non-negotiable)                                                  | Deliberately not fixed in this roadmap                                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Accessibility: WCAG 2.2 AA, keyboard, focus, reduced motion, semantic HTML | Hairlines, no elevation, square radius, typography-only layout — **Phase 2 may challenge** with evidence |
| Content integrity: canonical `content/*` classifications and claims        | Specific motion runtime or component registry                                                            |
| SSR degradation floor for production routes                                | Whether GSAP re-enters only via a vetted third-party primitive                                           |
| `domain/` / `repositories/` unaware of animation runtimes                  | Final visual direction for `/articles`                                                                   |
| No scroll hijacking / pin-scrub storytelling as default pattern            |                                                                                                          |

**Rejected precedent (not a permanent technology ban):** **Bespoke scroll choreography as the default architecture** (scroll-craft engine, ScrollTrigger pin/scrub case studies, archived [homepage cinematic plan](./archive/2026-10-15-homepage-cinematic-redesign.plan.md) as active guidance). **GSAP removal** in Phase 0 follows from retiring **current consumers**; re-introduction requires Phase 1–2 evidence and governance ([motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md), [motion-03](./2027-01-01-motion-03-articles-production.plan.md)).

**Cross-cutting policies** (detail in child plans): [asset & component governance](./2027-01-01-motion-01-ecosystem-discovery.plan.md#asset-and-component-governance) (incl. React Bits **MIT + Commons Clause**); [prototype build isolation](./2027-01-01-motion-02-visual-exploration.plan.md#prototype-build-isolation) (not `noindex` alone).

## Phase sequence

```text
Phase 0 → Phase 1 → Phase 2 → G1 → Phase 3 → G2 → Phase 4 ∥ Phase 5 → G3
```

| Phase | Name                           | Status      | Implementation                                                     |
| ----- | ------------------------------ | ----------- | ------------------------------------------------------------------ |
| **0** | Scroll retirement & baseline   | **Queued**  | [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md)      |
| **1** | Ecosystem & asset discovery    | Not started | [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md)    |
| **2** | Isolated visual exploration    | Not started | [motion-02](./2027-01-01-motion-02-visual-exploration.plan.md)     |
| **3** | Articles production            | Not started | [motion-03](./2027-01-01-motion-03-articles-production.plan.md)    |
| **4** | Verification hardening (infra) | Not started | [motion-04](./2027-01-01-motion-04-verification-hardening.plan.md) |
| **5** | Broader adoption assessment    | Not started | [motion-05](./2027-01-01-motion-05-adoption-assessment.plan.md)    |

### Phase gate summaries

Entry/exit detail: child **Parent plan** tables. Summaries only:

| Phase | Entry                                              | Exit                                                                                     |
| ----- | -------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **0** | **G0** — roadmap + children merged (`plan-review`) | Choreography removed; GSAP deps gone when unused; retirement visuals; ADR on `main`      |
| **1** | Phase 0 exit                                       | Evaluation doc with labelled shortlists; no root prod deps                               |
| **2** | Phase 1 exit                                       | Isolated prototypes + **G1** direction record                                            |
| **3** | G1 + direction record                              | Production `/articles` + **G2** (acceptance in child plan—**not deferrable** to Phase 4) |
| **4** | **G2**                                             | Optional infra merged; does not redefine Phase 3 acceptance                              |
| **5** | **G2**                                             | Adoption assessment doc; informs **G3**                                                  |

## Human approval gates

| Gate   | When                                      | Authority                                                                                                                                    |
| ------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **G0** | `plan-review` merged                      | Accept programme structure                                                                                                                   |
| **G1** | After Phase 2                             | Choose one visual direction; archive others                                                                                                  |
| **G2** | **Before merge** of Phase 3 production PR | Production acceptance + rendered sign-off ([motion-03 merge gate](./2027-01-01-motion-03-articles-production.plan.md#production-merge-gate)) |
| **G3** | **After Phase 5**                         | Promote named primitives into [`docs/design-system.md`](../../docs/design-system.md) / [`AGENTS.md`](../../AGENTS.md) via follow-on PR(s)    |

**G3 follows Phase 5** — no architectural standard promotion in Phase 5 slice itself.

## Cross-phase decisions (locked at roadmap level)

| ID     | Decision                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **M1** | Phase 3 production `/articles` **does not merge** without full production acceptance + **G2** ([motion-03](./2027-01-01-motion-03-articles-production.plan.md)).                |
| **M2** | Phase 2 prototypes live **outside** the Next `app/` tree; import guard prevents `experiments/**` → production ([motion-02](./2027-01-01-motion-02-visual-exploration.plan.md)). |
| **M3** | Phase 0 home/Codenames slices require **before/after rendered evidence** (comprehension, not text-only) ([motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md)).        |

Unresolved until **G1/G2** (document in child plans when decided): band navigation model; chosen motion stack; illustration sources.

## Programme-level closure criteria

Roadmap `plan-closure` runs only when:

1. Child plans **00–05** each merged **`plan-closure`** (archived with `# Shipped` where applicable).
2. **G2** satisfied for `/articles`.
3. Phase 5 assessment merged ( **G3** may still be open in separate PRs).
4. No duplicate orchestration authority in active `.cursor/plans/`.

## Execution rules

1. **One active implementation phase** — at most one child plan owns new production PRs at a time (Phase 1 docs-only may overlap Phase 0 tail if merge-safe).
2. **Roadmap stays concise** — slices, files, and verification live in child plans.
3. **Progressive elaboration** — Phases 3–5 remain provisional until upstream gates pass; do not over-specify in roadmap.
4. **Default Open PR only** — per [planning-standards.md](../standards/planning-standards.md).
5. **Topology** — fresh branch from `origin/main`; PR base `main`; merge-safe slices.

## What we are working on now

|             |                                                                                                |
| ----------- | ---------------------------------------------------------------------------------------------- |
| **Now**     | **Plan-only** — commit roadmap + motion-00…05 (`plan-review`); no implementation               |
| **Next**    | Phase 0 — [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md) `phase-0-adr` after G0 |
| **Blocked** | Phases 2–5 until prior phase exit criteria                                                     |

## Recommended execution authority

Orchestration only — child plans define per-slice authority.

| Slice        | Recommended authority | Agent instruction                                      |
| ------------ | --------------------- | ------------------------------------------------------ |
| plan-review  | Plan-only PR          | Do not implement. Stop after opening the plan-only PR. |
| plan-closure | Open PR only          | Do not merge. Stop after opening the PR.               |

Repo default: **Open PR only** ([planning-standards.md](../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

---

## Slice — plan-review

**Recommended authority:** Plan-only PR

**Rationale:**

- Programme structure must be reviewable before Phase 0 implementation.

**Agent instruction:** Do not implement. Stop after opening the plan-only PR.

**Goal:** Commit roadmap + motion-00…05 child plans; remove superseded monolithic plan if present.

**Acceptance:** `plan-validator` passes; no production code changes.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Parent roadmap closes when child phases complete per programme criteria.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Archive roadmap with `# Shipped`; update references.

**Acceptance:** Child plans 00–05 archived; G2 satisfied; no duplicate orchestration authority.

---

## Agent prompts (copy/paste for Cursor)

### plan-review

```text
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Execute only plan-review. Do not start Phase 0 or any implementation slice.

Authority: Plan-only PR — commit planning artefacts only; do not implement. Stop after opening the plan-only PR.

Topology: start from latest origin/main; branch represents only planning files; PR base must be main.

Deliverables: add/update .cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md and child plans 2027-01-01-motion-00-scroll-retirement.plan.md through 2027-01-01-motion-05-adoption-assessment.plan.md; remove superseded monolithic plan if present; mark plan-review completed in roadmap frontmatter in the same PR.

Verification: npm exec --yes --package=@multipliers-dev/plan-validator@<pin> -- plan-validator --repo-root "$(pwd)"; no production code changes.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Execute only roadmap plan-closure after child plans 00–05 have merged plan-closure (archived) and G2 is satisfied.

Authority: Open PR only — docs-only; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: motion-00…05 plan-closure merged; phase-3 production shipped with G2 recorded.

Deliverables: # Shipped on roadmap; move to .cursor/plans/archive/2027-01-01-asset-driven-motion-roadmap.plan.md; mark plan-closure completed; update references.

Verification: plan-validator passes; no active child plan duplicates orchestration authority.
```
