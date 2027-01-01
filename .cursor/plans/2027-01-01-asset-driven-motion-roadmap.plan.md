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

**Current phase:** **Phase 0 — scroll retirement** — **G0 satisfied** ([PR #205](https://github.com/mastermichaelt/portfolio/pull/205) merged); **`phase-0-adr`** delivers direction record and audit inventory; remaining slices are implementation (home, Codenames, remove-gsap).

**G0 vs `plan-review`:** The **`plan-review` todo** marks delivery of roadmap + child plans only. **G0** is the human gate accepting programme structure and merging the plan-only PR. Do not treat `plan-review: completed` as G0 satisfied.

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

**Component-first, engine-second** ([ADR §1a](../../docs/decisions/asset-driven-motion-design.md)): Phases 1–2 investigate **working visual examples and component sources before** underlying animation engines. The scroll-craft era inverted that stack; do not repeat it.

**Reference quality bar (not a spec):** [dev-2026-yearbook](https://github.com/levelksk/dev-2026-yearbook) — provenance-first art, coherent metaphor, explicit paths, simple technology, strong human review.

## Goals and non-goals

### Goals

- Substance readable immediately; motion supports navigation or relationships.
- Preserve **TEAM Portability** on `/articles`, canonical inventory (**26** articles; band counts **6 / 4 / 6 / 4 / 6** per [`tests/article-lines.test.ts`](../../tests/article-lines.test.ts)), and repository layering.
- Record why **scroll choreography as architectural default** was retired ([ADR](../../docs/decisions/asset-driven-motion-design.md); [client motion enhancement](../../docs/decisions/client-motion-enhancement.md); [archived scroll-craft baseline](../../docs/experiments/archive/scroll-craft-baseline.md) for provenance only).

### Non-goals

- Reproducing the yearbook site.
- Mandating Motion, Lottie, Rive, or registries before Phase 1–2 evidence.
- Parallel article inventories.
- Portfolio-wide redesign before Phase 5 assessment after **G2**.

## Architectural principles and enduring constraints

| Enduring (non-negotiable)                                                                                                                                                                                           | Deliberately not fixed in this roadmap                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Accessibility: WCAG 2.2 AA, keyboard, focus, reduced motion, semantic HTML                                                                                                                                          | Hairlines, no elevation, square radius, typography-only layout — **Phase 2 may challenge** with evidence |
| Content integrity: canonical `content/*` classifications and claims                                                                                                                                                 | Specific motion runtime or component registry                                                            |
| SSR degradation floor for production routes                                                                                                                                                                         | Whether GSAP re-enters only via a vetted third-party primitive                                           |
| `domain/` / `repositories/` unaware of animation runtimes                                                                                                                                                           | Final visual direction for `/articles`                                                                   |
| No scroll hijacking / pin-scrub storytelling as default pattern                                                                                                                                                     |                                                                                                          |
| Component-first evaluation: visual fit and rendered evidence before engine choice ([motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md), [motion-02](./2027-01-01-motion-02-visual-exploration.plan.md)) | Which component registry or runtime wins at **G1**                                                       |

**Rejected precedent (not a permanent technology ban):** **Bespoke scroll choreography as the default architecture** (scroll-craft engine, ScrollTrigger pin/scrub case studies, archived [homepage cinematic plan](./archive/2026-10-15-homepage-cinematic-redesign.plan.md) as active guidance). **GSAP removal** in Phase 0 follows from retiring **current consumers**; re-introduction requires Phase 1–2 evidence and governance ([motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md), [motion-03](./2027-01-01-motion-03-articles-production.plan.md)).

**Cross-cutting policies** (detail in child plans): [asset & component governance](./2027-01-01-motion-01-ecosystem-discovery.plan.md#asset-and-component-governance) (incl. React Bits **MIT + Commons Clause**); [prototype build isolation](./2027-01-01-motion-02-visual-exploration.plan.md#prototype-build-isolation) (not `noindex` alone).

## Phase sequence

```text
G0 → Phase 0 (implementation)
     └─ after phase-0-adr: Phase 1 docs-only MAY overlap (merge-safe)
Phase 0 exit + Phase 1 exit → Phase 2 → G1 → Phase 3 → G2 → Phase 4 (optional/skip) ∥ Phase 5 → G3
```

| Phase | Name                           | Status                                                      | Implementation                                                     |
| ----- | ------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| **0** | Scroll retirement & baseline   | **In progress** (`phase-0-adr` + implementation slices)     | [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md)      |
| **1** | Ecosystem & asset discovery    | Not started (`phase-1-ecosystem-brief` after `phase-0-adr`) | [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md)    |
| **2** | Isolated visual exploration    | Not started                                                 | [motion-02](./2027-01-01-motion-02-visual-exploration.plan.md)     |
| **3** | Articles production            | Not started                                                 | [motion-03](./2027-01-01-motion-03-articles-production.plan.md)    |
| **4** | Verification hardening (infra) | Not started                                                 | [motion-04](./2027-01-01-motion-04-verification-hardening.plan.md) |
| **5** | Broader adoption assessment    | Not started                                                 | [motion-05](./2027-01-01-motion-05-adoption-assessment.plan.md)    |

### Phase gate summaries

Entry/exit detail: child **Parent plan** tables. Summaries only:

| Phase | Entry                                                             | Exit                                                                                                                                                                                   |
| ----- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0** | **G0** — plan-only PR merged (human acceptance)                   | [Phase 0 exit checklist](./2027-01-01-motion-00-scroll-retirement.plan.md#phase-0-exit-checklist): choreography removed; GSAP deps gone when unused; retirement visuals; ADR on `main` |
| **1** | **`phase-0-adr` on `main`** (may overlap Phase 0 tail; docs-only) | Evaluation doc with **component-first** investigation order; browser-reviewed shortlists; no root prod deps                                                                            |
| **2** | **Phase 0 exit and Phase 1 exit**                                 | Prototypes from Phase 1 **working examples**; rendered visual evidence; **G1** direction record; bespoke infra justified only if documented                                            |
| **3** | G1 + direction record                                             | Production `/articles` + **G2** (acceptance in child plan—**not deferrable** to Phase 4)                                                                                               |
| **4** | **G2**                                                            | Optional infra merged; does not redefine Phase 3 acceptance                                                                                                                            |
| **5** | **G2**                                                            | Adoption assessment doc; informs **G3**                                                                                                                                                |

## Human approval gates

| Gate   | When                                      | Authority                                                                                                                                    |
| ------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **G0** | Plan-only PR **merged** to `main`         | Accept programme structure (**not** the same as `plan-review` delivery slice alone)                                                          |
| **G1** | After Phase 2                             | Choose one visual direction; archive others                                                                                                  |
| **G2** | **Before merge** of Phase 3 production PR | Production acceptance + rendered sign-off ([motion-03 merge gate](./2027-01-01-motion-03-articles-production.plan.md#production-merge-gate)) |
| **G3** | **After Phase 5**                         | Promote named primitives into [`docs/design-system.md`](../../docs/design-system.md) / [`AGENTS.md`](../../AGENTS.md) via follow-on PR(s)    |

**G3 follows Phase 5** — no architectural standard promotion in Phase 5 slice itself.

## Cross-phase decisions (locked at roadmap level)

| ID     | Decision                                                                                                                                                                                                                                                                                                   |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **M1** | Phase 3 production `/articles` **does not merge** without full production acceptance + **G2** ([motion-03](./2027-01-01-motion-03-articles-production.plan.md)).                                                                                                                                           |
| **M2** | Phase 2 prototypes live **outside** the Next `app/` tree; import guard prevents `experiments/**` → production ([motion-02](./2027-01-01-motion-02-visual-exploration.plan.md)).                                                                                                                            |
| **M3** | Phase 0 home/Codenames slices require **before/after rendered evidence** (comprehension, not text-only) ([motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md)).                                                                                                                                   |
| **M4** | After **`phase-0-adr` merges**, [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md) `phase-1-ecosystem-brief` may run in parallel with remaining Phase 0 slices (docs-only). **Phase 2** remains blocked until **both** Phase 0 and Phase 1 exit criteria are met.                             |
| **M5** | [motion-04](./2027-01-01-motion-04-verification-hardening.plan.md) may use a **documented skip** without weakening Phase 3 acceptance or blocking roadmap `plan-closure`.                                                                                                                                  |
| **M6** | **Component-first, engine-second** per [ADR §1a](../../docs/decisions/asset-driven-motion-design.md): Phase 1 investigates component collections and assets **before** engines; Phase 2 adapts **identified working examples**—not greenfield choreography. Adoption metrics are supporting evidence only. |

Unresolved until **G1/G2** (document in child plans when decided): band navigation model; chosen motion stack; illustration sources.

## Programme-level closure criteria

Roadmap `plan-closure` runs only when:

1. Child plans **00–05** each merged **`plan-closure`** (archived with `# Shipped`; cross-references updated per child closure slices). **Phase 4** may close via **documented skip** without an infrastructure PR.
2. **G2** satisfied for `/articles`.
3. Phase 5 assessment merged ( **G3** may still be open in separate PRs).
4. No duplicate orchestration authority in active `.cursor/plans/`.
5. Durable decision records remain under `docs/decisions/` (not only in archived plans).

## Execution rules

1. **One active production phase** — at most one child plan owns new **production** PRs at a time. **`phase-1-ecosystem-brief`** (docs-only) may overlap remaining Phase 0 slices **after `phase-0-adr` merges** ([M4](#cross-phase-decisions-locked-at-roadmap-level)). Phase 2 does not start until Phase 0 **and** Phase 1 exit criteria are met.
2. **Roadmap stays concise** — slices, files, and verification live in child plans.
3. **Progressive elaboration** — Phases 3–5 remain provisional until upstream gates pass; do not over-specify in roadmap.
4. **Default Open PR only** — per [planning-standards.md](../standards/planning-standards.md).
5. **Topology** — fresh branch from `origin/main`; PR base `main`; merge-safe slices.

## What we are working on now

|             |                                                                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Now**     | [motion-00](./2027-01-01-motion-00-scroll-retirement.plan.md) **`phase-0-adr`** and remaining Phase 0 implementation slices                           |
| **Next**    | After `phase-0-adr` merge: optional [motion-01](./2027-01-01-motion-01-ecosystem-discovery.plan.md) docs-only overlap; home/Codenames/remove-gsap PRs |
| **Blocked** | Phase 2 until **Phase 0 and Phase 1** exit; Phases 3–5 per gates                                                                                      |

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

**Acceptance:** Plan validation passes (see [Plan validation](#plan-validation)); no production code changes.

---

## Slice — plan-closure

**Recommended authority:** Open PR only

**Rationale:**

- Parent roadmap closes when child phases complete per programme criteria.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Move roadmap to `.cursor/plans/archive/2027-01-01-asset-driven-motion-roadmap.plan.md` with `# Shipped`.

**Reference hygiene:** After child archives, update any remaining active links across repo docs (README, AGENTS.md, decisions) from `.cursor/plans/2027-01-01-motion-*.plan.md` and parent roadmap path to **archive** paths. Durable decisions stay in `docs/decisions/` and experiment docs—not only in archived plans.

**Acceptance:** Child plans 00–05 archived (Phase 4 may use documented skip per [motion-04](./2027-01-01-motion-04-verification-hardening.plan.md)); G2 satisfied; cross-references point at archive paths; `docs/decisions/` preserved.

---

## Plan validation

**Authoritative checks** (same as CI **Validate plans** on pull requests):

1. From a [cursor-team-marketplace](https://github.com/multipliers-dev/cursor-team-marketplace) checkout:

```bash
npm run validate:plans -- --repo-root /absolute/path/to/portfolio
```

2. On PRs: GitHub Actions [`.github/workflows/validate-plans.yml`](../../.github/workflows/validate-plans.yml) (reusable workflow `plan-validator` **0.1.0**, `allow_empty: true`).

Local agents: use (1) before plan PRs; confirm CI green on the branch. Do not use unresolved `npm exec … @<pin>` placeholders.

---

## Agent prompts (copy/paste for Cursor)

### plan-review

```text
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Execute only plan-review. Do not start Phase 0 or any implementation slice.

Authority: Plan-only PR — commit planning artefacts only; do not implement. Stop after opening the plan-only PR.

Topology: start from latest origin/main; branch represents only planning files; PR base must be main.

Deliverables: add/update .cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md and child plans 2027-01-01-motion-00-scroll-retirement.plan.md through 2027-01-01-motion-05-adoption-assessment.plan.md; remove superseded monolithic plan if present; mark plan-review completed in roadmap frontmatter in the same PR.

Verification: npm run validate:plans -- --repo-root "$(pwd)" from cursor-team-marketplace checkout (see roadmap Plan validation); confirm Validate plans CI on PR; no production code changes.
```

### plan-closure

```text
@.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md

Execute only roadmap plan-closure after child plans 00–05 have merged plan-closure (archived) and G2 is satisfied.

Authority: Open PR only — docs-only; do not merge.

Topology: start from latest origin/main; branch represents only this slice; PR base must be main.

Prerequisites: motion-00…05 plan-closure merged; phase-3 production shipped with G2 recorded.

Deliverables: # Shipped on roadmap; move to .cursor/plans/archive/2027-01-01-asset-driven-motion-roadmap.plan.md; mark plan-closure completed; update references.

Verification: npm run validate:plans -- --repo-root "$(pwd)" from cursor-team-marketplace; no active child plan duplicates orchestration authority.
```
