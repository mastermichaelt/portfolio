# Portfolio analytics (PostHog)

Fortnightly product reviews for Codenames use the skill in [codenames-ai-guesser](https://github.com/multipliers-dev/codenames-ai-guesser). This doc covers **portfolio** instrumentation and the [Product Health dashboard `1976872`](https://us.posthog.com/project/423501/dashboard/1976872).

## Instrumentation

| Event           | When                     | Notes                                                                                                       |
| --------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `$pageview`     | PostHog init             | `analytics_environment` super property from [`lib/analyticsEnvironment.ts`](../lib/analyticsEnvironment.ts) |
| `site_landing`  | First init per page load | Optional `utm_*` from query string ([`lib/posthog.ts`](../lib/posthog.ts))                                  |
| `outbound_link` | External link click      | Via `ExternalLink`                                                                                          |

Project token: `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` (shared project `423501` with Codenames). Unset = no tracking in local/CI.

## Host isolation in project `423501`

Portfolio production host: **`michaeltruong.ai`** (`lib/site.ts`). Codenames acquisition tiles on dashboard `1601255` filter to Codenames hosts only (verified 2026-12-17 — see [codenames runbook](https://github.com/multipliers-dev/codenames-ai-guesser/blob/main/docs/analytics-workflow.md#live-verification-record--codenames-acquisition-host-scope-2026-12-17)).

New portfolio acquisition insights must use:

- `analytics_environment` **exact** `production` (existing Product Health tiles use this; no OR-missing branch)
- `$host` **exact** `michaeltruong.ai`
- `utm_source` **exact** `devto` on `site_landing` acquisition metrics

## Product Health `1976872` — existing tiles (do not change)

| Insight                   | id         | short_id   |
| ------------------------- | ---------- | ---------- |
| Pageviews over time       | `10889400` | `TFG1qxPk` |
| Top pages                 | `10889401` | `6HOohbhC` |
| Unique visitors           | `10889402` | `mi5ZMXAu` |
| Top outbound destinations | `10889403` | `7OqwyYks` |
| Outbound clicks over time | `10889404` | `euBmsoBu` |

Global filter on these tiles: `analytics_environment = production`, last 30 days.

## Acquisition section (DEV.to) — live on `1976872`

The four insights mirror Codenames dashboard `1601255` dev.to structure with portfolio host + production-exact filters and are attached to dashboard **`1976872`** only.

| Tile                                  | Query type | Series / steps                                               | Breakdown      | Math               |
| ------------------------------------- | ---------- | ------------------------------------------------------------ | -------------- | ------------------ |
| dev.to landing visitors               | Trends     | `site_landing` + `utm_source = devto`                        | —              | Unique users (DAU) |
| dev.to landings by link placement     | Trends     | same event filter                                            | `utm_content`  | Total count        |
| dev.to landings by article            | Trends     | same event filter                                            | `utm_campaign` | Unique users (DAU) |
| dev.to → outbound click (directional) | Funnel     | `site_landing` (with `utm_source = devto`) → `outbound_link` | —              | Default funnel     |

**Global properties (AND)** on each insight query:

1. `analytics_environment` exact `production`
2. `$host` exact `michaeltruong.ai`

**Funnel:** the global `$host` and `analytics_environment` filters apply to **both** steps. `utm_source = devto` applies only to `site_landing`; the ordered 14-day conversion window matches the Codenames funnel. This is directional attribution, not proof that a particular landing caused an outbound click.

**Date range:** last 30 days (match existing Product Health tiles).

### Verification (read-only)

After creating or updating insights (PostHog MCP `insight-create` / `insight-update`, or connector with write tools):

1. `execute-sql` — `system.insights` saved `query` contains `michaeltruong.ai` and `production` for each new id; dashboard `1976872` still lists exactly five legacy insight ids above plus four new ones.
2. `insight-query` per new `short_id` — runs without error (counts may be **0** until portfolio production serves `site_landing` with dev.to UTMs).

### Live verification record — `posthog-dashboard-acquisition` (2026-12-17)

| Tile                                  | id         | short_id   |
| ------------------------------------- | ---------- | ---------- |
| dev.to landing visitors               | `15612709` | `nprWQGYj` |
| dev.to landings by link placement     | `15612719` | `QQQRtwio` |
| dev.to landings by article            | `15612720` | `DvaHO6FI` |
| dev.to → outbound click (directional) | `15612721` | `iudn6icS` |

- **Mutation:** four insights created via the PostHog connector (ChatGPT), attached only to dashboard `1976872`.
- **Saved queries:** `execute-sql` on `system.insights` returned all four saved IDs with the portfolio host, production, and DEV source present; `insight-get` confirmed exact predicates, breakdowns, math, and funnel steps.
- **Dashboard:** `dashboard-get` returned the five original insights plus four new ones, with original query definitions, layouts, and dashboard-wide filters unchanged.
- **Execution:** `insight-query` succeeded for all four short IDs. Unique landing visitors = 0; breakdowns and funnel returned no rows at verification. A positive production click-through remains to be observed.

## Deployment gate

Ship portfolio `site_landing` to production only after Codenames acquisition host isolation on `1601255` is verified (complete as of 2026-12-17).
