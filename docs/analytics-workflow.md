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

## Acquisition section (DEV.to) — create on `1976872`

Mirror Codenames dashboard `1601255` dev.to structure with portfolio host + production-exact filters. Attach new insights to dashboard **`1976872`** only (no new dashboard).

| Tile                                  | Query type | Series / steps                                               | Breakdown      | Math               |
| ------------------------------------- | ---------- | ------------------------------------------------------------ | -------------- | ------------------ |
| dev.to landing visitors               | Trends     | `site_landing` + `utm_source = devto`                        | —              | Unique users (DAU) |
| dev.to landings by link placement     | Trends     | same event filter                                            | `utm_content`  | Total count        |
| dev.to landings by article            | Trends     | same event filter                                            | `utm_campaign` | Unique users (DAU) |
| dev.to → outbound click (directional) | Funnel     | `site_landing` (with `utm_source = devto`) → `outbound_link` | —              | Default funnel     |

**Global properties (AND)** on each insight query:

1. `analytics_environment` exact `production`
2. `$host` exact `michaeltruong.ai`

**Funnel:** apply the same `$host` and `analytics_environment` filters to **both** steps (on funnel-level properties and/or each step as needed so preview excludes Codenames traffic).

**Date range:** last 30 days (match existing Product Health tiles).

### Verification (read-only)

After creating or updating insights (PostHog MCP `insight-create` / `insight-update`, or connector with write tools):

1. `execute-sql` — `system.insights` saved `query` contains `michaeltruong.ai` and `production` for each new id; dashboard `1976872` still lists exactly five legacy insight ids above plus four new ones.
2. `insight-query` per new `short_id` — runs without error (counts may be **0** until portfolio production serves `site_landing` with dev.to UTMs).

Record insight ids and short ids in this table when live:

| Tile                                  | id        | short_id  |
| ------------------------------------- | --------- | --------- |
| dev.to landing visitors               | _pending_ | _pending_ |
| dev.to landings by link placement     | _pending_ | _pending_ |
| dev.to landings by article            | _pending_ | _pending_ |
| dev.to → outbound click (directional) | _pending_ | _pending_ |

## Deployment gate

Ship portfolio `site_landing` to production only after Codenames acquisition host isolation on `1601255` is verified (complete as of 2026-12-17).
