---
name: Portfolio DEV UTM tracking
overview: Hub UTM, portfolio site_landing, DEV re-sync, Codenames host isolation, and portfolio Product Health acquisition tiles shipped; archived 2026-12-17.
todos:
  - id: hub-trackable-host
    content: "editorial-workflow: Portfolio trackable host (#48)"
    status: completed
  - id: portfolio-site-landing
    content: "portfolio: site_landing (#190)"
    status: completed
  - id: dev-resync
    content: "Operator DEV --confirm for two portfolio-link articles"
    status: completed
  - id: codenames-acquisition-host-scope
    content: "codenames-ai-guesser: verify/fix 1601255 + weekly review host isolation before portfolio prod deploy"
    status: completed
  - id: posthog-dashboard-acquisition
    content: "portfolio: DEV.to acquisition on Product Health 1976872 + docs; MCP verification"
    status: completed
  - id: plan-closure
    content: "Docs-only archive after dashboard + host-scope slices"
    status: completed
isProject: false
---

# Shipped

**Archived 2026-12-17.** All implementation slices are merged and all plan todos are completed.

- [Editorial Workflow #48](https://github.com/multipliers-dev/editorial-workflow/pull/48): registered the portfolio host for DEV.to UTM injection; re-synced the migration draft (5288632) and published networking-card article (5171339).
- [Portfolio #190](https://github.com/mastermichaelt/portfolio/pull/190): added once-per-load `site_landing` with optional query-string UTMs; Vercel deployment succeeded.
- [Codenames #683](https://github.com/multipliers-dev/codenames-ai-guesser/pull/683) and [Portfolio #192](https://github.com/mastermichaelt/portfolio/pull/192): isolated Codenames acquisition by host in dashboard `1601255` and the fortnightly review workflow; plan gate cleared. Portfolio #191 was closed as superseded, without merging.
- [Portfolio #193](https://github.com/mastermichaelt/portfolio/pull/193): added four portfolio acquisition insights to dashboard `1976872`; all five legacy tiles and dashboard-wide filters unchanged; saved predicates and query execution verified. CI and plan validation passed.

**Remaining observation (not a blocking execution slice):** Positive DEV.to attribution requires a reader landing on the production portfolio with `utm_source=devto` and, for the directional funnel, clicking an outbound link. The four queries executed successfully but had no qualifying traffic at verification. No positive end-to-end attribution is claimed.

Operational reference: [Portfolio analytics workflow](../../../docs/analytics-workflow.md) and [Product Health dashboard](https://us.posthog.com/project/423501/dashboard/1976872).

# Portfolio DEV.to outbound link tracking

Hub UTM injection, portfolio `site_landing`, and DEV re-sync are complete ([editorial-workflow#48](https://github.com/multipliers-dev/editorial-workflow/pull/48), [portfolio#190](https://github.com/mastermichaelt/portfolio/pull/190)). PostHog host isolation is complete, and portfolio acquisition tiles are live on [Product Health `1976872`](https://us.posthog.com/project/423501/dashboard/1976872). The acquisition slice merged in [portfolio#193](https://github.com/mastermichaelt/portfolio/pull/193). This plan is historical.

**Do not change:** hub UTM injection, `site_landing` capture semantics, or DEV reconciliation.

## Recommended execution authority

| Slice                            | Recommended authority | Agent instruction                        |
| -------------------------------- | --------------------- | ---------------------------------------- |
| codenames-acquisition-host-scope | Open PR only          | Do not merge. Stop after opening the PR. |
| posthog-dashboard-acquisition    | Open PR only          | Do not merge. Stop after opening the PR. |
| plan-closure                     | Open PR only          | Do not merge. Stop after opening the PR. |

Repo default: **Open PR only** ([planning-standards.md](../../standards/planning-standards.md#repo-default-when-no-plan-slice-applies)).

## Deployment gate

Portfolio [#190](https://github.com/mastermichaelt/portfolio/pull/190) `site_landing` may ship to production after **`codenames-acquisition-host-scope`** completes. **Cleared 2026-12-17** — live verification below.

### Live verification — `codenames-acquisition-host-scope` (2026-12-17)

| Check       | Result                                                                                                                                                                                                                                                                                          |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mutation    | Four insights on dashboard [`1601255`](https://us.posthog.com/project/423501/dashboard/1601255) updated via PostHog connector (ChatGPT); tile ids unchanged (`9718853`, `9718857`, `9718858`, `9718859`)                                                                                        |
| Saved query | Each includes `$host` ∈ `codenames-ai.com`, `www.codenames-ai.com`; `utm_source=devto` and production OR-missing preserved                                                                                                                                                                      |
| Execution   | PostHog MCP read-back: `insight-query` on `3aiYUCxZ` → **7** aggregated unique landers (matches pre-update while portfolio host absent from live traffic)                                                                                                                                       |
| Docs        | [codenames-ai-guesser `docs/analytics-workflow.md`](https://github.com/multipliers-dev/codenames-ai-guesser/blob/main/docs/analytics-workflow.md) live verification record; weekly-review Acquisition host scope in [PR #683](https://github.com/multipliers-dev/codenames-ai-guesser/pull/683) |

## Shared PostHog project 423501 — host isolation

Both products emit `site_landing` into project `423501`. Acquisition reporting must isolate by `$host` in addition to existing metric definitions.

| Surface                                                                  | Environment convention                                         | Host predicate                                                                      |
| ------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Codenames acquisition (`1601255`) + weekly review `site_landing` queries | `analytics_environment = production` OR missing (+ date floor) | `$host` ∈ `codenames-ai.com`, `www.codenames-ai.com` when MCP shows filters missing |
| Portfolio Product Health `1976872` (existing tiles)                      | `production` exact                                             | unchanged                                                                           |
| Portfolio **new** acquisition insights                                   | `production` exact                                             | `$host` = `michaeltruong.ai`                                                        |

**Minimum corrective changes:** `insight-update` only on existing Codenames acquisition insights if MCP confirms missing host filters; align Codenames weekly-review docs. No new events, dashboards, or infrastructure.

---

## Slice — codenames-acquisition-host-scope

**Recommended authority:** Open PR only

**Rationale:**

- Portfolio production `site_landing` will mix hosts in shared project `423501` without Codenames host filters on acquisition tiles and weekly-review queries.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Prove or restore Codenames-only `site_landing` acquisition reporting before portfolio production traffic shares the project.

**Acceptance:**

- PostHog MCP `dashboard-get` / `insight-query` on `1601255` acquisition section confirms host isolation (or `insight-update` applied only to those insights).
- Weekly-review Acquisition docs match live predicates including `$host` when required.
- Mark `codenames-acquisition-host-scope` `completed` in plan frontmatter in the same PR as doc changes.

---

## Slice — posthog-dashboard-acquisition

**Recommended authority:** Open PR only

**Rationale:**

- Operators need DEV.to acquisition on the existing Product Health dashboard without changing instrumentation or Codenames dashboards.

**Agent instruction:** Do not merge. Stop after opening the PR.

**Goal:** Add a DEV.to acquisition section to `1976872` mirroring Codenames acquisition structure with portfolio host + production-exact filters; funnel `site_landing` → `outbound_link` with host on both steps.

**Acceptance:**

- Existing five Product Health tiles unchanged; new insights use `utm_source=devto`, `analytics_environment=production` (exact), `$host=michaeltruong.ai`.
- `insight-query` spot-check per tile; docs in `README.md` / `docs/architecture/overview.md`.
- Prerequisites: `codenames-acquisition-host-scope` complete; portfolio #190 deployed; DEV re-sync done.
- Mark `posthog-dashboard-acquisition` `completed` in plan frontmatter in the same PR as docs.

### Live verification — `posthog-dashboard-acquisition` (2026-12-17)

- Created exactly four insights on dashboard `1976872` via the PostHog connector; IDs and short IDs recorded in [the analytics runbook](../../../docs/analytics-workflow.md#live-verification-record--posthog-dashboard-acquisition-2026-12-17).
- `execute-sql` on `system.insights` and `insight-get` confirm the saved host, environment, and UTM predicates. The funnel uses global host and production filters on both steps and an ordered 14-day conversion window.
- `dashboard-get` confirms nine tiles total; all five original query definitions and layouts and the dashboard-wide filters are unchanged.
- `insight-query` succeeded on all four new short IDs. No qualifying DEV landing traffic was present at verification; this is query/configuration verification, not a positive production click-through test.

---

## Plan closure (docs-only PR)

**Recommended authority:** Open PR only

**Rationale:**

- Archive active plan after follow-up slices; keep `.cursor/plans/` for in-progress work only.

**Agent instruction:** Do not merge. Stop after opening the PR.

After `codenames-acquisition-host-scope` and `posthog-dashboard-acquisition` merge:

1. Verify implementation todos `completed`.
2. Add `# Shipped` closure note covering host-scope + dashboard slices.
3. Move this file to `.cursor/plans/archive/2026-12-17-portfolio-dev-utm-tracking.plan.md`.
4. Mark `plan-closure` `completed`; update hub archive follow-up if needed.

---

## Agent prompts (copy/paste for Cursor)

### codenames-acquisition-host-scope

```text
@.cursor/plans/archive/2026-12-17-portfolio-dev-utm-tracking.plan.md

Implement slice codenames-acquisition-host-scope only. Do not start posthog-dashboard-acquisition, plan-closure, or portfolio dashboard work. Do not archive the plan.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main in multipliers-dev/codenames-ai-guesser; branch represents only this slice; PR base must be main.

Deliverables: PostHog MCP verification on dashboard 1601255 acquisition insights; insight-update only if host filters missing; align analytics-weekly-review Acquisition docs; mark codenames-acquisition-host-scope completed in portfolio plan frontmatter (commit plan update via portfolio PR or coordinate with operator).

Verification: insight-query shows Codenames host isolation; npm test as needed for any doc-driven tests; no new events or dashboards.
```

### posthog-dashboard-acquisition

```text
@.cursor/plans/archive/2026-12-17-portfolio-dev-utm-tracking.plan.md

Implement slice posthog-dashboard-acquisition only. Do not start plan-closure. Prerequisites: codenames-acquisition-host-scope complete; portfolio #190 deployed; DEV re-sync done.

Authority: Open PR only — implement and open the PR; do not merge.

Topology: start from latest origin/main in mastermichaelt/portfolio; branch represents only this slice; PR base must be main.

Deliverables: PostHog MCP insight-create on dashboard 1976872 (acquisition section, production-exact + michaeltruong.ai host); docs in README and docs/architecture/overview.md; mark posthog-dashboard-acquisition completed in this plan frontmatter.

Verification: insight-query per new tile; existing five tiles unchanged; npm test and typecheck for doc-only PR.
```

### plan-closure

```text
@.cursor/plans/archive/2026-12-17-portfolio-dev-utm-tracking.plan.md

Implement plan-closure only after codenames-acquisition-host-scope and posthog-dashboard-acquisition are merged.

Authority: Open PR only — open the docs-only closure PR; do not merge.

Topology: docs-only from latest origin/main; PR base must be main.

Deliverables: # Shipped note; move plan to .cursor/plans/archive/; mark plan-closure completed; optional hub archive table update.

Verification: npm run validate:plans or CI validate plans green; active .cursor/plans/ contains no duplicate slug.
```
