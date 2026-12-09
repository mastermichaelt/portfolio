# Application layering

Repository-wide conventions for **where product logic lives** versus **operational entry points**. Assistant work is the first enforced domain; the same inversion class is blocked **proactively** for any future feature.

Related: [planning-standards.md](./planning-standards.md) (PR authority only — not file layout). Assistant Phase 2 evidence: [archive/2026-10-30-assistant-02-typescript-consolidation.plan.md](../plans/archive/2026-10-30-assistant-02-typescript-consolidation.plan.md).

## Dependency direction

```text
             ENTRY POINTS
      ┌──────────┬───────────┐
      │ HTTP API │ CLI / Job │
      │ app/**   │ scripts/**│
      └────┬─────┴─────┬─────┘
           │           │
           ▼           ▼
     ┌─────────────────────┐
     │ APPLICATION SERVICES │  lib/** (TypeScript default)
     └──────────┬──────────┘
                │
                ▼
     ┌─────────────────────┐
     │ DOMAIN / CONTENT    │  domain/**, content/**, db/**
     └─────────────────────┘
```

- **`lib/**`** owns runtime **product** behavior: orchestration, validation, provider calls, shared types.
- **`app/**`** is routing, UI composition, and thin HTTP adapters — not orchestration libraries for other layers.
- **`scripts/**`** holds **entry points** (argv, env, exit codes), ops glue, corpus pipelines, and hook shell — not modules imported by `app/` or `lib/` for product paths.
- **`scripts/**` → `lib/**`** is the correct direction for operational CLIs.

## Principles

| Topic                                     | Rule                                                                                                                                                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Default home for runtime product behavior | **`lib/**` in TypeScript** — typechecked via `npm run typecheck`, covered by `npm test`. Exceptions (plain-Node CLIs, intentional `.mjs` contracts) need **documented justification** in plan or operational docs. |
| `app/**`                                  | Thin adapters; delegate to `lib/**`                                                                                                                                                                                |
| `scripts/**`                              | Entry points and ops; call into `lib/**` instead of owning product orchestration consumed by the app                                                                                                               |
| Shell (`sh`, `execSync` to npm)           | Allowed at **CLI/ops boundaries** (e.g. ingest invoking `okf:build`, Husky, cloud bootstrap) — not a substitute for `lib/` logic                                                                                   |
| JavaScript `.mjs` under `scripts/`        | Allowed where **plain Node** without `@/` path aliases is intentional (see [tests/assistant-db-cli.test.ts](../../tests/assistant-db-cli.test.ts)); not the default for new **product** code in `lib/` or `app/`   |
| Tests                                     | Prefer `lib/**` for production-path coverage; import `scripts/**` only for CLI contracts, OKF tooling, and guardrail negative tests                                                                                |
| Verifier implementation                   | Prefer **TypeScript** (or ESLint rules) under the same typecheck/test discipline. A standalone `.mjs` scan script is an **implementation option**, not a requirement.                                              |

## Enforcement (proactive)

Enforcement ships **before** further migration bodies — not after the next inversion lands.

### Tier 1 — Repository-wide

| Item             | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scope**        | `app/**` and `lib/**` must not import modules that **resolve under `scripts/**`** (product inversion). The verifier walks **statically resolvable** dependency forms in production sources: `import` / `export … from` (including `import type`), `import()` with a string literal, and `import = require("…")`. Resolved paths must stay inside the repo; specifiers that name `scripts/` but escape containment still count as forbidden edges. **Out of scope (documented):** non-literal dynamic `import(expr)`, `createRequire`, `import.meta.resolve`, and runtime-only loading |
| **Mechanism**    | Prefer **ESLint** `import/no-restricted-paths` (with resolver-aware paths) **or** a small verifier that resolves specifiers to repo paths (TypeScript AST or equivalent). Example filename `scripts/verify-application-layering.mjs` is illustrative only — choose tooling that meets scope + baseline rules below                                                                                                                                                                                                                                                                    |
| **CI**           | **Inventory** (baseline ↔ computed, allowlist ↔ disk) via `npm test`. **Git-trusted** merge-base non-expansion + branch freshness via `npm run verify:application-layering` in the CI test job (and `application-layering-ci-enforcement` when `CI=true`)                                                                                                                                                                                                                                                                                                                             |
| **Migration**    | Machine-readable **baseline** of existing forbidden edges on `main`; CI enforces **trusted non-expansion** and **exact correspondence** with computed edges; each migration PR **shrinks** the baseline when imports are removed; see **Trusted baseline** below                                                                                                                                                                                                                                                                                                                      |
| **Steady state** | After Phase 2 `architecture-verification`: **empty** baseline — permanent deny, no standing exceptions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

#### Trusted baseline (not self-authorising)

The baseline file in a PR is **not** the source of truth by itself. During the migration window (non-empty baseline), CI applies **both** checks:

1. **Trusted non-expansion** — load the baseline at **merge-base with `main`**. **Fail** if the computed forbidden edge set is **not a subset** of that trusted baseline (any **new** edge vs integration branch), or if the PR adds baseline rows that were not on merge-base without an explicit reviewed exception (expected: **none** during Phase 2).
2. **Exact correspondence** — **Fail** if the baseline file in the PR **does not exactly equal** the computed forbidden edge set (same elements, canonical ordering). Stale allowlist rows (import removed, baseline not trimmed) and baseline rows without a matching import both fail.

**Shrink-only updates:** When a migration PR removes forbidden imports, it must remove the same edges from the baseline file in **the same PR** so correspondence stays exact. After **architecture-verification**, the baseline is **empty** and check (2) reduces to “computed set is empty.”

**Negative verification (required in Phase 2 `module-boundaries`):**

| Case                           | Expect                                                                                                                                                                                                                                                                 |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Unauthorized expansion**     | Computed edge not on merge-base baseline → **reject**                                                                                                                                                                                                                  |
| **Stale baseline entry**       | Import removed but baseline still lists the edge → **reject** (correspondence fails)                                                                                                                                                                                   |
| **Reintroduced dependency**    | Import restored to a consumer while baseline was shrunk in a prior merge — computed edge present; must **not** pass by widening baseline alone without fixing imports; merge-base baseline must still catch net-new edges relative to integration branch per check (1) |
| **Baseline widened in branch** | Extra row in branch baseline without merge-base authorization → **reject**                                                                                                                                                                                             |

**Out of tier 1 scope:** banning all `.mjs` under `scripts/` or all shell usage.

### Tier 2 — Assistant domain (supplement)

| Item            | Detail                                                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scope**       | No **new files** under `scripts/assistant/generation/**` after `module-boundaries` merges (deletes and time-boxed re-export shims only during migration) |
| **Mechanism**   | Generation-tree path inventory / allowlist (companion to tier 1)                                                                                         |
| **npm scripts** | No new `assistant:*` scripts that embed orchestration; thin wrappers over `lib/assistant/**`                                                             |

**Limitation (accepted):** A file-tree freeze does **not** stop orchestration from growing inside **existing** legacy files. Until those files are migrated or deleted, **agent instructions**, migration review, and “no new logic in scripts generation” discipline still matter. Do **not** add heavy static analysis for this temporary gap.

### Legitimate exceptions (not product inversions)

- **`tests/**` → `scripts/**`** — CLI contracts, OKF producers, guardrail negative tests (tier 1 ignores `tests/**`).
- **`scripts/**` → `lib/**`** — operational entry points.
- **Plain-Node** `scripts/assistant/db/*.mjs` without `@/` imports — unchanged contract.
- **Shell / subprocess** at CLI boundaries — not expressible as static imports.

## Negative verification

Guardrails must be **self-testing**. Phase 2 `module-boundaries` adds a suite (e.g. `tests/application-layering-guard.test.ts`) covering the negative cases in **Trusted baseline** above, plus new generation **files**, while plain-Node DB CLIs and legitimate `tests/**` imports still pass. See Phase 2 plan § Drift prevention.

## Agent pointer

When adding portfolio **product** behavior: implement under `lib/**` (TypeScript default); wire `app/api` or `scripts/` as thin adapters. Do not add `app/` or `lib/` imports that resolve to `scripts/**` for product paths (tier-1 baseline is empty — permanent deny). Full assistant rules: [AGENTS.md](../../AGENTS.md) and shipped Phase 2 evidence in [architecture-direction.md](../../docs/assistant/architecture-direction.md).
