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
     │ APPLICATION SERVICES │  lib/** (TypeScript preferred)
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

| Topic                                     | Rule                                                                                                                                                                                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default home for runtime product behavior | `lib/**` (typechecked, covered by `npm run typecheck` / `npm test`)                                                                                                                          |
| `app/**`                                  | Thin adapters; delegate to `lib/**`                                                                                                                                                          |
| `scripts/**`                              | Entry points and ops; call into `lib/**` instead of owning product orchestration consumed by the app                                                                                         |
| Shell (`sh`, `execSync` to npm)           | Allowed at **CLI/ops boundaries** (e.g. ingest invoking `okf:build`, Husky, cloud bootstrap) — not a substitute for `lib/` logic                                                             |
| JavaScript `.mjs` under `scripts/`        | Allowed where **plain Node** without `@/` path aliases is intentional (see [tests/assistant-db-cli.test.ts](../../tests/assistant-db-cli.test.ts)); not the default for new product features |
| Tests                                     | Prefer `lib/**` for production-path coverage; import `scripts/**` only for CLI contracts, OKF tooling, and guardrail negative tests                                                          |

## Enforcement (proactive)

Enforcement ships **before** further migration bodies — not after the next inversion lands.

### Tier 1 — Repository-wide

| Item             | Detail                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Scope**        | `app/**` and `lib/**` must not import `@/scripts/**`                                                                                                               |
| **Mechanism**    | ESLint `import/no-restricted-paths` **or** `scripts/verify-application-layering.mjs` (Phase 2 `module-boundaries` slice)                                           |
| **CI**           | Wired through `npm test` / existing CI test job                                                                                                                    |
| **Migration**    | Machine-readable **baseline** of existing import edges; CI fails on **new** edges; each migration PR **shrinks** the baseline; **unauthorized expansion** fails CI |
| **Steady state** | After Phase 2 `architecture-verification`: **empty** baseline — permanent deny, no standing exceptions                                                             |

**Out of tier 1 scope:** banning all `.mjs` under `scripts/` or all shell usage.

### Tier 2 — Assistant domain (supplement)

| Item            | Detail                                                                                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scope**       | No **new** orchestration under `scripts/assistant/generation/**` after `module-boundaries` merges (deletes and time-boxed re-export shims only during migration) |
| **Mechanism**   | Same verifier or companion generation-tree inventory                                                                                                             |
| **npm scripts** | No new `assistant:*` scripts that embed orchestration; thin wrappers over `lib/assistant/**`                                                                     |

### Legitimate exceptions (not product inversions)

- **`tests/**` → `scripts/**`** — CLI contracts, OKF producers, guardrail negative tests (tier 1 ignores `tests/**`).
- **`scripts/**` → `lib/**`** — operational entry points.
- **Plain-Node** `scripts/assistant/db/*.mjs` without `@/` imports — unchanged contract.
- **Shell / subprocess** at CLI boundaries — not expressible as static imports.

## Negative verification

Guardrails must be **self-testing**. Phase 2 `module-boundaries` adds a suite (e.g. `tests/application-layering-guard.test.ts`) that demonstrates prohibited imports, unauthorized baseline expansion, and new generation paths are **rejected**, while plain-Node DB CLIs and legitimate `tests/**` imports still pass. See Phase 2 plan § Drift prevention.

## Agent pointer

When adding portfolio **product** behavior: implement under `lib/**`; wire `app/api` or `scripts/` as thin adapters. Do not add `app/` or `lib/` imports of `@/scripts/**` for product paths. Full assistant rules: Phase 2 plan and [AGENTS.md](../../AGENTS.md) (updated in `module-boundaries` implementation PR).
