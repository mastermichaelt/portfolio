# Client motion enhancement (runtime-agnostic)

**Status:** Active engineering guidance  
**Authority:** Implements enduring constraints from [asset-driven-motion-design.md](./asset-driven-motion-design.md)  
**Supersedes:** Using [scroll-craft baseline](../experiments/archive/scroll-craft-baseline.md) as live methodology

Use this document when adding **optional** client-side motion on production routes. It does **not** prescribe a library, scroll-linked storytelling, or pin/scrub choreography.

Programme evaluation is **component-first, engine-second** ([asset-driven motion ADR](./asset-driven-motion-design.md) §1a): prefer proven visual components and assets before bespoke infrastructure.

## Layering

- **Server-resolved markup** in `app/` carries copy, hierarchy, and evidence structure.
- **Client modules** in `components/` may enhance presentation; they must not be the only place critical content exists.
- **`domain/`, `repositories/`, `content/`, `lib/`** remain unaware of animation runtimes.

## Progressive enhancement contract

1. **No-JS floor:** Load-bearing text and figures are visible in the initial HTML/CSS floor. Do not hide substantive content in CSS alone waiting for JavaScript.
2. **Arm on mount:** If enhancement applies visibility or motion, apply the “armed” state at runtime so a blocked or failing runtime leaves the SSR floor readable (same discipline as the retired scroll spikes, without mandating GSAP).
3. **Reduced motion:** Respect the portfolio hard floor in `app/styles/base.css` and gate optional motion behind `prefers-reduced-motion: no-preference` when enhancement would otherwise run.
4. **Keyboard:** Any region that is visually hidden before enhancement must have a `:focus-within` settle so tab order never lands on unreadable content. When inline styles from a runtime override CSS, use documented `!important` escapes in scoped stylesheets.
5. **Print:** Provide `@media print` settles for armed/hidden regions so exports and print preview remain legible.

## Scroll and navigation

- **No scroll hijacking** or pin-scrub storytelling as the default information architecture.
- **Mobile:** Prefer native document flow; avoid multi-minute pinned viewports on phones.
- **User-driven navigation:** Favor explicit controls, links, and visible structure over scroll position as the only timeline.

## Scope and lifecycle

- **Scope containment:** One enhancement module per surface; no global document attributes or site-wide side effects.
- **Cleanup:** Revert tweens, observers, and media-query branches on unmount so client navigations do not leak detached DOM or duplicate triggers.
- **Cross-route isolation:** Experiments and prototypes stay outside production import graphs ([motion-02 prototype isolation](../../.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md)).

## Performance and verification

- Lazy-load heavy renderers (WebGL, Lottie, etc.) when adopted; cap `dpr` on mobile where relevant.
- **Accessibility:** Maintain axe gate coverage; violations are fixed, not suppressed ([design-system § Automated axe gate](../design-system.md)).
- **Evidence hierarchy:** Case studies and articles preserve qualified figures, scopes, and field-report structure—motion must not collapse or obscure them.

## What not to copy from retired spikes

Do **not** treat these as recommended patterns:

- scroll-craft `data-sc-*` devices, vendored engine mounts, or `html.sc-ready` gating.
- ScrollTrigger pin/scrub case-study beats as the default Codenames or homepage IA.
- Homepage cinematic scroll acts ([archived concepts](../experiments/homepage-cinematic-concepts.md)) as an implementation spec.

Historical detail remains in [archived scroll-craft baseline](../experiments/archive/scroll-craft-baseline.md) for provenance only.

## Adoption path

New motion runtimes or registries enter production through the asset-driven motion programme:

1. **Phase 1** — ecosystem evaluation ([motion-01](../../.cursor/plans/2027-01-01-motion-01-ecosystem-discovery.plan.md))
2. **Phase 2** — isolated prototypes and **G1** direction record ([motion-02](../../.cursor/plans/2027-01-01-motion-02-visual-exploration.plan.md))
3. **Phase 3** — production integration and **G2** merge gate ([motion-03](../../.cursor/plans/2027-01-01-motion-03-articles-production.plan.md))
4. **Phase 5** — broader adoption **assessment** that precedes **G3** and informs whether to promote primitives ([motion-05](../../.cursor/plans/2027-01-01-motion-05-adoption-assessment.plan.md))

**G3** is not executed inside Phase 5. Promotion of named primitives into [`docs/design-system.md`](../design-system.md) and [`AGENTS.md`](../../AGENTS.md) occurs only through **separately authorised follow-on PR(s)** after the assessment, per [roadmap human gates](../../.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md#human-approval-gates).

See [roadmap](../../.cursor/plans/2027-01-01-asset-driven-motion-roadmap.plan.md) for phase order and gates.
