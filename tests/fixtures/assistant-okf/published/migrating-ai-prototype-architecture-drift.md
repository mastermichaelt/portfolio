---
title: Migrating an AI prototype without letting the architecture drift
tags:
  - ai
  - programming
  - typescript
  - webdev
notion_page: https://app.notion.com/p/4316cffaff9c81e9bceafcb00ea827e8
format: dev.to
project: AI Learning
devto_article_id: 5288632
devto_api_url: https://dev.to/michaeltruong/migrating-an-ai-prototype-without-letting-the-architecture-drift-3apo
last_devto_sync: 2026-12-17T04:14:53.090Z
devto_draft_url: https://dev.to/michaeltruong/migrating-an-ai-prototype-without-letting-the-architecture-drift-59mc-temp-slug-3503352?preview=d8b4b89eb7b0e5ade401233d5fe6f8c27f6677ef8113657c3195b345d3defefbbbab06edad15c56730bdd0971f1102931f46ab70af69e5a56e428d8c
---

# Migrating an AI prototype without letting the architecture drift

<!--
Reader-facing: experimental JS tooling → app infrastructure outside strict TS; merge-base baseline + shrink-only dependency enforcement; typing debt surfaced on port; generation under lib/assistant/generation/.
Editorial evidence (not for publication): API→scripts from f4c4713; tier-1 baseline 17 edges (#159); port #160; ~150 strict errors / 19 modules on first strict pass (#161); #162 typing; empty baseline #165; #188/#189 UX; verifier lib/application-layering/; friction study 2026-12-17 (functional iteration pre-migration, remediation concentrated Dec 7–9, no pre-migration layering review threads — ratios not for publication).
-->

When I first started building an assistant for my [portfolio site](https://michaeltruong.ai/), I focused on validating retrieval separately from the conversational experience. I wrote about that [retrieval groundwork](https://dev.to/michaeltruong/the-retrieval-pipeline-worked-the-product-question-remained-80c) previously. Much of the experimentation lived in JavaScript scripts, which made sense while I was still exploring how retrieval and generation should work.

As the assistant developed into a conversational product, the application began relying on that experimental code. Although the application itself used strict TypeScript, the generation logic it depended on remained in JavaScript scripts, outside the same type checking boundary.

I wanted to bring generation under the same engineering standards as the rest of the application before continuing with the conversational experience.

## Changing the dependency direction

**Before migration**

```text
+---------------------------+
| Strict TypeScript         |
|                           |
| Application code          |
| (app/, lib/)              |
+-------------+-------------+
              |
              v
+---------------------------+
| JavaScript (scripts/)     |
|                           |
| Generation logic          |
|         ^                 |
|         |                 |
| CLI entry points          |
+---------------------------+
```

**After migration**

```text
+---------------------------+
| Strict TypeScript         |
|                           |
| Application code          |
| (app/, lib/)              |
|         |                 |
|         v                 |
| Generation logic          |
| (lib/)                    |
+-------------+-------------+
              ^
              |
+-------------+-------------+
| JavaScript (scripts/)     |
|                           |
| CLI entry points          |
+---------------------------+
```

_Arrows represent code dependencies._

I approached the migration incrementally, which meant some existing violations would remain as the code moved. Written standards already described the intended dependency direction, but nothing automatically prevented agents from introducing new violations while clearing the old ones.

## Turning the boundary into a check

I added two automated checks with different jobs. The first prevents `app/` and `lib/` from importing code from `scripts/`. The second prevents new files from appearing in the legacy generation script tree, but does not prevent existing files from growing.

The dependency check needed to distinguish existing violations from new ones so it could be enforced before the migration was complete.

CI therefore keeps a committed list of forbidden imports that are already present. That list is the baseline. It is not a permanent exception policy: it is a snapshot of debt at a point in time, meant to shrink as imports are removed.

Suppose the baseline allows `lib/foo.ts` to import `scripts/legacy.mjs`. During the migration, an agent could remove that dependency but introduce another from `lib/bar.ts` to `scripts/other.mjs`. If the baseline were updated to reflect the new set of violations, a check that trusted only the branch's baseline would still pass. The violation count might stay the same while the architecture drifted.

Instead of trusting the baseline on the current branch, the verifier reads the baseline from its last common commit with `main` (the merge base). Every forbidden import must already exist in that earlier baseline, so removing an existing violation does not allow a new one to take its place. When a violation is removed, its entry must also be removed from the branch's baseline.

## What strict TypeScript exposed

With dependency enforcement in place, I moved generation orchestration into `lib/assistant/generation/`, leaving the command line entry points as thin wrappers.

Bringing the generation implementation under strict TypeScript checking exposed roughly 150 typing errors across 19 modules. These included implicit `any` types, database pool types, and retrieval result shapes that had previously gone unchecked. I addressed these errors separately from the initial port, which focused on preserving existing behaviour.

By the end of the migration, the dependency baseline was empty.

## Preparing for the next architectural change

With the migration complete, I've returned to developing the conversational experience, introducing a new runtime and reworking the assistant interface. Throughout those changes, the dependency baseline has remained empty.

As the assistant evolves, I expect its architecture to change again. When a dependency boundary needs to change, I can revisit the rule itself. Until then, executable checks enforce that boundary without relying solely on agents interpreting written architectural standards.

**Takeaway:** As experimental code evolves into application infrastructure, the engineering constraints that govern it need to evolve too. Making those constraints executable allows teams to enforce their intended architecture even while the implementation is still catching up.
