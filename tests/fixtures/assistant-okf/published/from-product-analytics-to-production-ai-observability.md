---
title: From product analytics to production AI observability
tags:
  - ai
  - analytics
  - typescript
notion_page: https://app.notion.com/p/43d6cffaff9c81d8a996eebf8c45c2d4
format: dev.to
project: Codenames AI
devto_article_id: 5354944
devto_api_url: https://dev.to/michaeltruong/from-product-analytics-to-production-ai-observability-4d4
last_devto_sync: 2026-12-24T12:22:00.000Z
devto_draft_url: https://dev.to/michaeltruong/from-product-analytics-to-production-ai-observability-1fh6-temp-slug-3234908?preview=c255a75ed9e94fbda150bc2ed00d6a5338304539ccda1e0fad16ea652adb43042471691a1f6816199cf84ae0e994a9c08ff843458d3a3f2d378e7797
---

# From product analytics to production AI observability

I maintain [Codenames AI](https://codenames-ai.com/), a small web game where an AI plays Codenames with you. Behind each clue is a series of model calls and validation steps that run before the response reaches the player.

While building and operating Codenames AI, I've been keeping an eye on job postings for AI engineering roles. I kept seeing requirements around production observability and evaluations, alongside technologies like OpenTelemetry and Langfuse.

But Codenames AI already had an established analytics setup. I wanted to understand what was missing.

## What we could already see

**Product analytics (PostHog).** The browser and server send gameplay and funnel events. Product Health and Diagnostics answer whether people are playing, how often clues fail validation, and how acquisition channels behave. I have written before about learning to mistrust a reassuring KPI until you know [which sessions counted](https://dev.to/michaeltruong/active-players-looked-real-until-we-asked-which-sessions-counted-11em).

**Pipeline KPIs (`ai_pipeline_outcome`).** Every clue and guess request emits a server event recording duration, token usage, validation failures and pipeline metadata. I use these metrics in regular pipeline health reviews. Some of these measurements are also surfaced in the game's interface for players curious about how efficiently the AI uses tokens.

**Contract enforcement (Vitest).** Clue and guess responses pass deterministic validators before players see them. Merge still depends on those tests passing. I have written about [why valid JSON was not enough](https://dev.to/michaeltruong/schema-first-prompt-second-valid-json-wasnt-enough-3nhm) on this game.

**What was still missing**

- Following a single request from the browser through the API, pipeline stages, and model calls.
- Comparing browser and API request durations for the same clue.
- Inspecting token usage and other details of individual model calls.
- Keeping a history of offline contract evaluation runs.

Job posts made it sound like I lacked observability entirely. I lacked **layers**, not metrics.

I initially wondered whether I needed a different observability stack. But the existing analytics were already answering important questions about player behaviour and pipeline health. What I needed was to extend those capabilities, not replace them.

## What the retrofit changed

We introduced [OpenTelemetry](https://opentelemetry.io/) to instrument the application, sending traces to PostHog for application monitoring and [Langfuse](https://langfuse.com/) for investigating individual AI model calls, without replacing event analytics or existing automated validation. Both platforms support the OpenTelemetry Protocol (**OTLP**), so we did not need separate instrumentation for each.

```mermaid
flowchart LR
  subgraph retained [Retained]
    Events[posthog-js / posthog-node events]
    Outcome[ai_pipeline_outcome]
    Validators[Automated validators]
  end
  subgraph introduced [Introduced via OpenTelemetry]
    APISpans[API pipeline and HTTP spans]
    Browser[Browser spans on clue/guess fetch]
  end
  Events --> PHevents[PostHog events]
  Outcome --> PHevents
  APISpans -->|full export| PHtrace[PostHog application traces]
  APISpans -->|filtered export| LFtrace[Langfuse AI traces]
  Browser --> PHtrace
  Validators --> CI[CI merge gate]
  Validators -.->|contract experiment reporting| LFeval[Langfuse experiments]
```

## What traces made possible

Consider a request for a clue in Codenames AI’s **Solo vs JUDGE** mode, where one model call generates several possible clues and another evaluates them to select the best one.

With tracing in place, we could follow a single production request from the browser through the API and into the individual model calls.

| Operation                    | Duration |
| ---------------------------- | -------- |
| Browser request              | 4.57 s   |
| API request                  | 4.38 s   |
| ↳ Generate possible clues    | 2.38 s   |
| ↳ Evaluate and select a clue | 2.00 s   |

Almost all of the API processing time was spent waiting for two sequential OpenAI requests. The browser request took about 190 ms longer than the API request, reflecting additional time that could include network transit, browser side processing and response handling. **The time spent processing a request on the server is only part of the time experienced by the client.**

Our existing pipeline metrics could tell us how long the pipeline took. Application tracing revealed where that time was spent, and distributed tracing connected those measurements to the browser request.

## What made adding tracing difficult

Getting traces into PostHog and Langfuse turned out to be relatively straightforward. The harder part was adding instrumentation to a running application without disrupting the game.

Three areas needed particular attention:

- **Startup order.** OpenTelemetry needed to initialise before the application components it was monitoring. This required changes to how the API started.
- **Failure isolation.** Problems with observability should not prevent players from using the game. We made it possible to disable different parts of the instrumentation independently.
- **Testing.** Verifying that the game still worked was not the same as verifying that tracing worked. We needed separate checks to confirm that traces reached their destinations and that browser and API requests were linked correctly in production. We also needed to prevent local tests from sending telemetry to production.

## From isolated experiments to ongoing evaluation

Tracing gave me a better understanding of how the game behaves in production. But I also wanted to improve how I evaluate changes to its AI behaviour.

Evaluations were not new to Codenames AI. I had already been running experiments when changing models, comparing response times and checking whether new models still followed the game’s response contracts. I wrote about some of those challenges in [Model experiments became an architectural stress test](https://dev.to/michaeltruong/model-experiments-became-an-architectural-stress-test-3gc0).

A recent model upgrade produced noticeably faster responses, but the results of those investigations still lived in individual experiment reports rather than a shared evaluation history.

Langfuse extended that practice rather than replacing it:

- **Model call investigation:** inspect individual model calls in production, including response times and token usage.
- **Experiment reporting:** build a history of contract evaluation results using the same existing validation checks.

Automated contract tests still gate what ships; Langfuse experiment reporting adds a durable history on top of those checks.

## Heading into the holiday break

With the additional observability in place, I’ll have better visibility into how the game is performing over the holiday break as I wind down active development on my projects.

Heading into the new year, this work gives me a stronger foundation for building and operating AI products, with greater flexibility in how I evaluate their behaviour, establish performance targets and introduce alerts.

**Takeaway:** Adding observability to an AI product doesn’t have to mean replacing the analytics, validation and experimentation practices that already work. Think in layers: retain what answers your existing questions, and extend your capabilities where those signals stop short.
