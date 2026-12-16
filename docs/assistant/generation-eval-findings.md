# Assistant generation eval findings

Stub for operator-recorded results from the generation eval harness (`npm run assistant:generation:eval`, `tests/assistant-generation-eval.test.ts`).

Operator smoke (frozen fixtures, no credentials):

```bash
npm run assistant:generation:eval
```

## Deterministic CI

Required checks use **frozen evidence packets** and **mock model JSON** — citation integrity (contract), citation support, attribution accuracy, and abstention scorers. No LLM-as-judge in CI.

## Assembly modes

| Mode           | Role                                                       |
| -------------- | ---------------------------------------------------------- |
| `no_retrieval` | Model-only baseline (empty packet); eval-only              |
| `top_k_only`   | Matched retrieval rows only                                |
| `full_parent`  | Default production assembly (frozen snapshots in fixtures) |

## Operator follow-ups (not blocking CI)

- Live API or eval-harness comparisons across assembly modes on the ingested index
- Semantic spot checks and cost/latency notes before `operational-acceptance`
- Optional LLM-as-judge or human rubric scores — record here when run

## Sign-off

Production operational acceptance and public-ready sign-off are tracked in [Phase 4 production reopening](../../.cursor/plans/2026-10-30-assistant-04-production-reopening.plan.md) (`operational-acceptance` — part 1 pre-reopen readiness, then operator re-enable, then part 2 post-enable verification before slice `completed`). Do not treat this stub as production verification.
