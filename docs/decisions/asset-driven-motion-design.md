# ADR — Asset-driven motion design

**Status:** Accepted (2027-01-01)  
**Programme:** [Asset-driven motion roadmap](../../.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md)  
**Phase 0 plan:** [motion-00 scroll retirement](../../.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md)

## Context

The portfolio experimented with scroll-linked storytelling in three layers:

1. **scroll-craft** — vendored engine spike ([archived baseline](../experiments/archive/scroll-craft-baseline.md)).
2. **GSAP ScrollTrigger** — pin/scrub Codenames case study and homepage method reveal (production on `main` at ADR authorship).
3. **Homepage cinematic concepts** — paused R3F + ScrollTrigger direction ([archived concepts](../experiments/homepage-cinematic-concepts.md), [archived plan](../../.cursor/plans/archive/2026-10-15-homepage-cinematic-redesign.plan.md)).

Those approaches prioritized scroll progress as the primary navigation and comprehension model. Maintenance cost, accessibility edge cases, mobile pin discipline, and weak comprehension return relative to engineering effort led to retiring **bespoke scroll choreography as the default architecture**.

The scroll-craft retrospective also surfaced an **abstraction-level mistake**: animation infrastructure was selected first and visual quality was pursued through bespoke choreography, instead of starting from compelling visual treatments.

The portfolio is evolving toward **asset-driven motion**: curated visual assets, reusable motion primitives, and **explicit user-driven navigation**, with AI used for composition, integration, adaptation, and verification—not as a substitute for legible substance.

Reference quality bar (not a spec): [dev-2026-yearbook](https://github.com/levelksk/dev-2026-yearbook) — provenance-first art, coherent metaphor, explicit paths, simple technology, strong human review.

## Decision

### 1. Adopt asset-driven motion as the design direction

Production experiences should present **substance first**; motion supports relationships, emphasis, or navigation—it does not gate reading.

Phases 1–2 remain **independent evaluation stages** for ecosystems and visual direction. **Do not** prematurely standardize React Bits, Motion, Lottie, Rive, or another stack in this ADR.

### 1a. Component-first, engine-second

Durable evaluation and delivery principles (detail in [motion-01 § investigation order](../../.cursor/plans/2027-01-01-motion-01-ecosystem-discovery.plan.md#component-first-investigation-order) and [motion-02 § exploration methodology](../../.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md#exploration-methodology-component-first)):

- **Prefer visually validated reusable components and curated assets** over bespoke animation infrastructure.
- **Select the visual experience before selecting** its underlying animation engine.
- **Use AI primarily** for adaptation, composition, integration, and verification of **proven** visual implementations—not for inventing entire motion systems from scratch.
- **Validate aesthetic quality** (rendered browser evidence) before investing in production-grade engineering.
- **Bespoke implementation** requires **demonstrated unmet needs** after evaluating existing components—not as the default starting point.

This ADR does **not** mandate a specific component collection or runtime. Execution detail lives in [motion-01](../../.cursor/plans/2027-01-01-motion-01-ecosystem-discovery.plan.md#component-first-investigation-order) (discovery order) and [motion-02](../../.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md#exploration-methodology-component-first) (prototype methodology); roadmap **[M6](../../.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md#cross-phase-decisions-locked-at-roadmap-level)**.

### 2. Retire scroll choreography as architectural default

**Rejected as default pattern (not a permanent animation ban):**

- scroll-craft engine, `data-sc-*` devices, vendored scroll-craft assets.
- ScrollTrigger **pin / scrub / scroll-hijack** storytelling as the primary information architecture for homepage or case studies.
- Active agent or product guidance that treats long pinned acts or scroll-scrubbed beats as the recommended portfolio pattern.

**Phase 0** removes current production consumers (`MethodReveal`, Codenames choreography) and drops `gsap` / `@gsap/react` when nothing imports them ([motion-00 slices](../../.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md)).

### 3. GSAP is not permanently prohibited

GSAP may return only after **deliberate evaluation**:

- Phase 1 ecosystem evidence and licence/governance review ([motion-01](../../.cursor/plans/2027-01-01-motion-01-ecosystem-discovery.plan.md)).
- Phase 2 isolated prototypes and **G1** direction record ([motion-02](../../.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md)).
- Production promotion only through Phase 3 governance and **G2** ([motion-03](../../.cursor/plans/2027-01-01-motion-03-articles-production.plan.md)).

Prefer **vetted third-party primitives** with clear provenance over bespoke site-wide choreography modules.

### 4. Preserve enduring engineering constraints

These survive runtime retirement and apply to any future client motion:

| Constraint                                                           | Authority                                                                                                                |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| WCAG 2.2 AA, keyboard, focus, semantic HTML                          | [`docs/design-system.md`](../design-system.md), axe e2e                                                                  |
| `prefers-reduced-motion` hard floor                                  | [`app/styles/base.css`](../../app/styles/base.css), [`tests/reduced-motion.test.ts`](../../tests/reduced-motion.test.ts) |
| SSR-resolved document as degradation floor                           | [`docs/decisions/client-motion-enhancement.md`](./client-motion-enhancement.md)                                          |
| `domain/`, `repositories/`, `content/` unaware of animation runtimes | [`AGENTS.md`](../../AGENTS.md) layering                                                                                  |
| TEAM Portability on `/articles`, canonical article inventory         | [`tests/article-lines.test.ts`](../../tests/article-lines.test.ts)                                                       |
| No parallel article inventories or repository-layer violations       | Roadmap + application layering standards                                                                                 |

### 5. Documentation and agent guidance hierarchy

| Layer                                                            | Role                                                 |
| ---------------------------------------------------------------- | ---------------------------------------------------- |
| **This ADR**                                                     | Durable direction and retirement rationale           |
| [`client-motion-enhancement.md`](./client-motion-enhancement.md) | Runtime-agnostic enhancement rules                   |
| [`docs/design-system.md`](../design-system.md)                   | Visual and accessibility contract                    |
| [`AGENTS.md`](../../AGENTS.md)                                   | Operational agent instructions (must align with ADR) |
| Archived experiments and plans                                   | Historical provenance only—clearly superseded        |

## Consequences

### Positive

- Clear north star for Phases 1–5 without picking a replacement library in advance.
- Reduced risk of repeating scroll-craft / cinematic-home scroll-hijack a11y gaps.
- Durable principles extracted from retired spikes remain enforceable.

### Negative / trade-offs

- Short-term loss of scroll “spectacle” on homepage and Codenames until asset-driven replacements ship.
- Phase 0 implementation PRs must supply before/after rendered evidence ([roadmap M3](../../.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md#cross-phase-decisions-locked-at-roadmap-level)).

### Follow-up (Phase 0 implementation slices—not this ADR PR)

See [motion-00 scrollcraft disposition inventory](../../.cursor/plans/2027-01-01-motion-00-scroll-retirement.plan.md#scrollcraft-and-choreography-inventory-phase-0-adr-audit).

## Superseded guidance

| Document                                                                                                          | Disposition                                                                      |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `AGENTS.md` former “Scroll runtime (GSAP ScrollTrigger)” section                                                  | Replaced by asset-driven motion section                                          |
| Active use of [homepage cinematic concepts](../experiments/homepage-cinematic-concepts.md) as implementation spec | **Retired** — historical research                                                |
| [scroll-craft baseline](../experiments/archive/scroll-craft-baseline.md) as methodology authority                 | **Archived** — engine history; principles live in `client-motion-enhancement.md` |
| Roadmap language implying GSAP as permanent single scroll runtime                                                 | Updated to match this ADR                                                        |

## Related

- [Client motion enhancement](./client-motion-enhancement.md)
- [Homepage cinematic concepts (historical)](../experiments/homepage-cinematic-concepts.md)
- [scroll-craft integration baseline (archived)](../experiments/archive/scroll-craft-baseline.md)
