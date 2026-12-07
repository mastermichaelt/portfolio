# Application layering

Repository-wide conventions for **where product logic lives** versus **operational entry points**. Assistant work is the first enforced domain; the same inversion class is blocked **proactively** for any future feature.

Related: [planning-standards.md](./planning-standards.md) (PR authority only — not file layout). Assistant implementation: [2026-10-30-assistant-02-typescript-consolidation.plan.md](../plans/2026-10-30-assistant-02-typescript-consolidation.plan.md).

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

| Item             | Detail                                                                                                                                                                                                                                                                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scope**        | `app/**` and `lib/**` must not import modules that **resolve under `scripts/**`** (product inversion). Detection must be **syntax-independent**: `@/scripts/...`, relative paths (`../scripts/...`, `../../scripts/assistant/...`), re-exports (`export … from '…'`), `import type`, and dynamic `import()` that static analysis can see |
| **Mechanism**    | Prefer **ESLint** `import/no-restricted-paths` (with resolver-aware paths) **or** a small verifier that resolves specifiers to repo paths (TypeScript AST or equivalent). Example filename `scripts/verify-application-layering.mjs` is illustrative only — choose tooling that meets scope + baseline rules below                       |
| **CI**           | Wired through `npm test` / existing CI test job                                                                                                                                                                                                                                                                                          |
| **Migration**    | Machine-readable **baseline** of existing forbidden edges on `main`; CI fails on **new** edges; each migration PR **shrinks** the baseline; see **Trusted baseline** below                                                                                                                                                               |
| **Steady state** | After Phase 2 `architecture-verification`: **empty** baseline — permanent deny, no standing exceptions                                                                                                                                                                                                                                   |

#### Trusted baseline (not self-authorising)

The baseline file in a PR is **not** the source of truth by itself.

- **Compute** the current forbidden edge set from `app/**` and `lib/**` sources (resolved paths under `scripts/**`).
- **Compare** that set to the baseline committed on the **integration branch** (`main` at merge-base for PR CI, or the parent commit for local checks).
- **Fail** if the computed set is not a **subset** of the trusted baseline (any **new** edge), or if the PR changes the baseline file to **add** edges without an explicit, reviewed exception (expected: **none** during Phase 2).
- **Allow** only **shrink-only** baseline updates: removed edges must correspond to real import removals in the same PR.

Negative tests must prove that widening the baseline in a branch **does not** satisfy CI when imports still violate the trusted baseline.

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

Guardrails must be **self-testing**. Phase 2 `module-boundaries` adds a suite (e.g. `tests/application-layering-guard.test.ts`) that demonstrates prohibited imports (including **relative** specifiers where applicable), unauthorized baseline expansion against a **trusted** baseline, and new generation paths are **rejected**, while plain-Node DB CLIs and legitimate `tests/**` imports still pass. See Phase 2 plan § Drift prevention.

## Agent pointer

When adding portfolio **product** behavior: implement under `lib/**` (TypeScript default); wire `app/api` or `scripts/` as thin adapters. Do not add `app/` or `lib/` imports that resolve to `scripts/**` for product paths. Full assistant rules: Phase 2 plan and [AGENTS.md](../../AGENTS.md) (updated in `module-boundaries` implementation PR).
