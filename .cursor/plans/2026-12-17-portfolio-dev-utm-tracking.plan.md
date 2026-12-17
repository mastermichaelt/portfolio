---
name: Portfolio DEV UTM tracking
overview: Hub UTM + site_landing + DEV re-sync (done/in PR); Codenames host-scope prerequisite; portfolio Product Health acquisition tiles on 1976872.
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
    status: pending
  - id: posthog-dashboard-acquisition
    content: "portfolio: DEV.to acquisition on Product Health 1976872 + docs; MCP verification"
    status: pending
  - id: plan-closure
    content: "Docs-only archive after dashboard + host-scope slices"
    status: pending
isProject: false
---

# Portfolio DEV.to outbound link tracking (active)

Full plan: Cursor `portfolio_dev_utm_tracking_529aad90.plan.md` (includes **Shared project 423501 — host isolation audit**).

**Do not change:** hub UTM injection, `site_landing` capture semantics, or DEV reconciliation.

## Deployment gate

Do **not** ship portfolio [#190](https://github.com/mastermichaelt/portfolio/pull/190) to production until **`codenames-acquisition-host-scope`** completes or PostHog MCP proves `1601255` acquisition insights already filter to Codenames hosts.

## Slice order

1. **`codenames-acquisition-host-scope`** (`codenames-ai-guesser`) — verify/fix Codenames acquisition host filters + weekly-review docs; `insight-update` only if needed.
2. **`posthog-dashboard-acquisition`** (`portfolio`) — add acquisition section to [`1976872`](https://us.posthog.com/project/423501/dashboard/1976872) with `analytics_environment = production` (exact) + `$host` = `michaeltruong.ai`; preserve existing five tiles.

Locked filters and E2E acceptance: see main plan § host isolation audit + end-to-end table.

## Agent prompts

### `codenames-acquisition-host-scope`

Implement **codenames-acquisition-host-scope** from the main portfolio DEV UTM plan. Authority: **Open PR only**.

### `posthog-dashboard-acquisition`

Implement after host-scope slice and portfolio prod deploy. Authority: **Open PR only**.

### `plan-closure`

After both pending slices. Authority: **Open PR only**.
