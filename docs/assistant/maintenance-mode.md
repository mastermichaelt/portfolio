# Assistant maintenance mode (Phase 0)

Disable **public** grounded generation on `/assistant` and `POST /api/assistant/generate` without touching Neon retrieval data, evaluation history, or operator scripts.

**Production policy (roadmap O2):** On **production**, keep public assistant **off** (`ASSISTANT_PUBLIC_ENABLED` omitted or `false`) through Phase 4 **`operational-acceptance` part 1** ([pre-reopen readiness](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md#operational-acceptance-record)). Re-enable requires **separate operator approval** and explicit `ASSISTANT_PUBLIC_ENABLED=true` redeploy; the slice marks **`completed` only after part 2** post-enable verification — [production reopening sequence](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md#production-reopening-sequence). Set `true` on local/preview where you exercise the full visitor surface.

## Flag

| Variable                   | Default (unset) | When public is off                                                                                                                                                                                          |
| -------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ASSISTANT_PUBLIC_ENABLED` | **Disabled**    | API **503** `service_unavailable`; `/assistant` maintenance UX (no composer); **Assistant** omitted from primary navigation (desktop + mobile). Direct `/assistant` URLs still resolve to maintenance copy. |

### Parsing (`resolveAssistantPublicEnabled`)

| Value                                               | Public assistant |
| --------------------------------------------------- | ---------------- |
| unset / missing                                     | Off              |
| empty or whitespace-only                            | Off              |
| `true` (case-insensitive, trimmed)                  | **On**           |
| `false`, `0`, `no` (any case)                       | Off              |
| any other non-empty string (e.g. `1`, `yes`, typos) | Off              |

**Fail-closed:** Only explicit `true` enables navigation, `/assistant` composer, and generation. The same resolver runs in site chrome, the assistant page, and the API handler (before pool / body / generation). Operator CLIs (`assistant:ingest`, `assistant:retrieve`, `assistant:generation:eval`, `assistant:db:*`) do **not** read this flag.

## Environment targets

| Environment                     | `ASSISTANT_PUBLIC_ENABLED`                   | Other runtime secrets                                                                                                                                                                               |
| ------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Production**                  | omit or `false` (public off until re-enable) | Existing assistant `DATABASE_URL` / OpenAI vars unchanged while off                                                                                                                                 |
| **Preview** (assistant testing) | `true` (required for nav + composer + API)   | Reuse Production’s `DATABASE_URL`, `OPENAI_API_KEY`, `OPENAI_PROJECT_ID` — [assistant-database.md § Hosted environments](./assistant-database.md#hosted-environments-vercel-preview-and-production) |
| **Local dev**                   | `true` in `.env.local`                       | Same secrets in gitignored `.env.local`                                                                                                                                                             |

Defaults are identical in code across environments; only env configuration differs. Set variables in Vercel per environment; **redeploy Preview after adding backend secrets** (Preview-only `ASSISTANT_PUBLIC_ENABLED=true` is not sufficient for generation). Keep **Vercel Deployment Protection** on Preview.

## What stays available

- `DATABASE_URL` retrieval index and evaluation tables
- `npm run assistant:ingest`, `assistant:retrieve`, `assistant:generation:eval`, `assistant:db:*`, and Vitest suites
- Other site routes

## Operator toggle

### Local

```bash
# Enable full public assistant locally
ASSISTANT_PUBLIC_ENABLED=true
npm run dev
```

```bash
# Disable (or omit the variable — same effect)
ASSISTANT_PUBLIC_ENABLED=false
npm run dev
```

Verify disabled:

```bash
curl -sS -o /dev/null -w "%{http_code}\n" \
  -X POST http://localhost:3000/api/assistant/generate \
  -H "Content-Type: application/json" \
  -d '{"question":"Who is Michael?"}'
# Expect 503

open http://localhost:3000/assistant
# Expect maintenance message, no working composer; no Assistant in nav
```

### Vercel (preview / production)

1. Project → **Settings** → **Environment Variables**
2. **Production:** omit `ASSISTANT_PUBLIC_ENABLED` or set `false`; leave existing database and OpenAI configuration as-is.
3. **Preview:** set `ASSISTANT_PUBLIC_ENABLED=true` **and** the same assistant `DATABASE_URL`, `OPENAI_API_KEY`, and `OPENAI_PROJECT_ID` (if applicable) as Production — shared Neon corpus; see [assistant-database.md](./assistant-database.md#hosted-environments-vercel-preview-and-production).
4. Redeploy Preview (or wait for the next deployment) so functions receive new env values.

**Re-open public generation (production):** After pre-reopen readiness is recorded and the operator explicitly approves, set production `ASSISTANT_PUBLIC_ENABLED=true` and redeploy; complete part 2 post-enable verification before marking `operational-acceptance` complete. Full checklist: [04 production reopening](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md).

## API contract (maintenance active)

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 3600
Content-Type: application/json

{
  "error": {
    "code": "service_unavailable",
    "message": "Public assistant generation is temporarily unavailable. Please check back later."
  }
}
```

## Related docs

- [assistant-database.md](./assistant-database.md) — generation API section
- [architecture-direction.md](./architecture-direction.md) — public access policy
