import type { Article } from "@/domain/article";

/**
 * Curated DEV.to inventory synced from sibling hub
 * `editorial-workflow/docs/dev.to/published/` (portfolio lists the full curated corpus).
 * Titles/URLs from frontmatter; summaries compressed from openings — no invented claims.
 * `featured` marks a small curated subset (three reports today) used where
 * project-tied highlights matter; it is independent of homepage routing copy.
 * Project pages filter the full inventory via `relatedProjectSlug`.
 *
 * Lifecycle stages (`line`) follow TEAM then Portability in render order (see
 * `content/article-lines.ts`). Assign each report to the stage whose
 * **primary engineering question** the post answers, not title keywords.
 * Each stage has exactly one `lineLead`, and only leads carry an `argument`.
 * Line leads match the five DEV profile pinned posts (one per lifecycle stage);
 * the lead is the category "Start here" on `/articles`.
 *
 * `argument` provenance: each line lead `argument` is one sentence compressed
 * from that post's published **Takeaway:** (or opening thesis where noted),
 * with no claim strengthened. The sibling hub `editorial-workflow/docs/dev.to/published/` remains
 * master.
 */
export const articles: Article[] = [
  // Taste (5)
  {
    slug: "persist-game-state-not-ephemeral-ui-intent",
    title: "The board came back. The highlights lied.",
    summary:
      "Reloading a Codenames AI tab restored the board while UI highlights no longer matched persisted game state.",
    year: 2026,
    tags: ["ai", "webdev", "typescript"],
    url: "https://dev.to/michaeltruong/the-board-came-back-the-highlights-lied-18bo",
    relatedProjectSlug: "codenames-ai",
    line: "taste",
    lineLead: true,
    argument:
      "Coming back should restore what the product treats as current truth, not whatever was on screen.",
  },
  {
    slug: "ai-workflows-need-a-requirements-qa-stage",
    title: "The pipeline was green. The product was underspecified",
    summary:
      "Green CI on a resume pipeline did not mean the output was ready to send.",
    year: 2026,
    tags: ["ai", "agents", "workflow"],
    url: "https://dev.to/michaeltruong/the-pipeline-was-green-the-product-was-underspecified-1fnj",
    line: "taste",
  },
  {
    slug: "ai-changed-the-build-vs-buy-threshold",
    title: "AI changed the build-vs-buy threshold",
    summary:
      "Building a resume platform under recruiter deadline pressure changed the build-vs-buy calculus.",
    year: 2026,
    tags: ["ai", "automation", "workflow"],
    url: "https://dev.to/michaeltruong/build-looked-absurd-under-a-recruiter-deadline-1145",
    line: "taste",
  },
  {
    slug: "ai-made-translation-cheap-localization-still-needed-human-judgment",
    title:
      "AI made translation cheap. The hard part was knowing what architecture to keep.",
    summary:
      "AI made producing translations cheap; it did not tell me what deserved to become permanent product structure.",
    year: 2026,
    tags: ["ai", "webdev", "programming"],
    url: "https://dev.to/michaeltruong/ai-made-translation-cheap-the-hard-part-was-knowing-what-architecture-to-keep-4hp3",
    relatedProjectSlug: "codenames-ai",
    line: "taste",
  },
  {
    slug: "the-retrieval-pipeline-worked-the-product-question-remained",
    title: "The retrieval pipeline worked. The product question remained.",
    summary:
      "Retrieval fixtures passed while the settings that served real visitor questions still needed judgment.",
    year: 2026,
    tags: ["ai", "agents", "webdev"],
    url: "https://dev.to/michaeltruong/the-retrieval-pipeline-worked-the-product-question-remained-80c",
    line: "taste",
  },
  {
    slug: "why-i-built-my-own-networking-card",
    title: "Why I built my own networking card",
    summary:
      "At a meetup I was underprepared to share contact details; I built a personal Home Screen networking card instead of relying on a saved QR image.",
    year: 2026,
    tags: ["ai", "webdev", "programming"],
    url: "https://dev.to/michaeltruong/why-i-built-my-own-networking-card-3jja",
    line: "taste",
  },
  // Evals & Verification (4)
  {
    slug: "ai-reviewer-kinds-of-reasoning",
    title: "I fixed my AI reviewer. Then I kept solving the wrong problem",
    summary:
      "Once analysis came before scoring, further reviewer gains came from separating kinds of reasoning rather than expanding the rubric.",
    year: 2026,
    tags: ["ai", "workflow", "agents"],
    url: "https://dev.to/michaeltruong/i-fixed-my-ai-reviewer-then-i-kept-solving-the-wrong-problem-58am",
    relatedProjectSlug: "editorial-workflow",
    featured: true,
    line: "evals",
    lineLead: true,
    argument: "Passing the check is not the same as getting the draft right.",
  },
  {
    slug: "reviewers-analysis-before-scoring",
    title: "The AI reviewer scored 23/25 and missed the point",
    summary:
      "An editorial AI reviewer that scored first produced QA feedback when the draft needed editorial judgment.",
    year: 2026,
    tags: ["ai", "workflow"],
    url: "https://dev.to/michaeltruong/the-ai-reviewer-scored-2325-and-missed-the-point-51mh",
    relatedProjectSlug: "editorial-workflow",
    line: "evals",
  },
  {
    slug: "schema-first-valid-json-wasnt-enough",
    title: "Schema first, prompt second: valid JSON wasn't enough",
    summary:
      "Structured outputs and Zod catch shape errors, but legal moves on the board still need domain validation beyond valid JSON.",
    year: 2026,
    tags: ["ai", "typescript", "validation"],
    url: "https://dev.to/michaeltruong/schema-first-prompt-second-valid-json-wasnt-enough-3nhm",
    relatedProjectSlug: "codenames-ai",
    line: "evals",
  },
  {
    slug: "one-example-beats-style-guide",
    title: "One good example beat every AI writing rule I wrote",
    summary:
      "Teaching an editorial pipeline a writing voice worked better from one strong example than from an expanding list of style rules.",
    year: 2026,
    tags: ["ai", "writing"],
    url: "https://dev.to/michaeltruong/one-good-example-beat-every-ai-writing-rule-i-wrote-7oo",
    relatedProjectSlug: "editorial-workflow",
    line: "evals",
  },
  // Authority (6)
  {
    slug: "agent-plans-authority-handoffs",
    title: "The agent plan had every step except where to stop",
    summary:
      "Plans that span several pull requests need explicit authority handoffs and stop lines, not only implementation checklists.",
    year: 2026,
    tags: ["ai", "automation", "governance"],
    url: "https://dev.to/michaeltruong/the-agent-plan-had-every-step-except-where-to-stop-357h",
    relatedProjectSlug: "renovate-governance",
    featured: true,
    line: "authority",
  },
  {
    slug: "evidence-driven-dependency-upgrades",
    title: "Upgrades don't have to be a blind trust exercise",
    summary:
      "A Renovate ladder built on evidence packets keeps dependency upgrades moving without treating green CI as a blank check.",
    year: 2026,
    tags: ["ai", "dependencies", "governance"],
    url: "https://dev.to/michaeltruong/upgrades-dont-have-to-be-a-blind-trust-exercise-13mj",
    relatedProjectSlug: "renovate-governance",
    line: "authority",
  },
  {
    slug: "hook-availability-was-split-from-product-enforcement-after-silent-skip",
    title: "Git said the commit succeeded. My hooks never ran.",
    summary:
      "Git reported a successful commit while Husky never ran, so a configured hook path did not prove anything would run there.",
    year: 2026,
    tags: ["ai", "agents", "workflow", "governance"],
    url: "https://dev.to/michaeltruong/git-said-the-commit-succeeded-my-hooks-never-ran-49e2",
    line: "authority",
  },
  {
    slug: "migrating-ai-prototype-architecture-drift",
    title: "Migrating an AI prototype without letting the architecture drift",
    summary:
      "Strict TypeScript application code still depended on JavaScript generation scripts until executable dependency checks could enforce boundaries while legacy violations were cleared.",
    year: 2026,
    tags: ["ai", "programming", "typescript", "webdev"],
    url: "https://dev.to/michaeltruong/migrating-an-ai-prototype-without-letting-the-architecture-drift-3apo",
    line: "authority",
  },
  {
    slug: "experiment-repos-need-first-class-retirement-semantics",
    title:
      "Throwaway experiments are easy to start. Retiring one safely is not",
    summary:
      "Closing a throwaway experiment repo for an agent workflow surfaced missing retirement semantics.",
    year: 2026,
    tags: ["ai", "agents", "workflow"],
    url: "https://dev.to/michaeltruong/throwaway-experiments-are-easy-to-start-retiring-one-safely-is-not-2afe",
    line: "authority",
  },
  {
    slug: "the-agent-host-didnt-have-the-lifecycle-boundaries-i-assumed",
    title: "The agent host didn't have the lifecycle boundaries I assumed",
    summary:
      "Integrating Savepoints exposed lifecycle boundaries the agent host did not actually provide.",
    year: 2026,
    tags: ["ai", "agents", "workflow"],
    url: "https://dev.to/michaeltruong/the-agent-host-didnt-have-the-lifecycle-boundaries-i-assumed-5akh",
    line: "authority",
    lineLead: true,
    argument: "You still have to define where agent work stops.",
  },
  // Measurement (4)
  {
    slug: "active-players-which-sessions-counted",
    title: "Active players looked real until we asked which sessions counted",
    summary:
      "The Active players tile looked convincing until we asked which sessions belonged in the metric.",
    year: 2026,
    tags: ["ai", "analytics"],
    url: "https://dev.to/michaeltruong/active-players-looked-real-until-we-asked-which-sessions-counted-11em",
    relatedProjectSlug: "codenames-ai",
    featured: true,
    line: "measurement",
    lineLead: true,
    argument: "A metric is only useful when you know what it counts.",
  },
  {
    slug: "records-first-chart-second-the-sankey-disagreed",
    title: "I visualised my job search. The data model started breaking.",
    summary:
      "Irregular hiring histories meant I had to fix the records before a Sankey could show what actually happened.",
    year: 2026,
    tags: ["ai", "programming", "analytics"],
    url: "https://dev.to/michaeltruong/records-first-chart-second-the-sankey-disagreed-3841",
    line: "measurement",
  },
  {
    slug: "model-experiments-architectural-stress-test",
    title: "Model experiments became an architectural stress test",
    summary:
      "A production model swap surfaced contract and validation failures that looked like quality regressions but were architectural gaps.",
    year: 2026,
    tags: ["ai", "testing", "architecture"],
    url: "https://dev.to/michaeltruong/model-experiments-became-an-architectural-stress-test-3gc0",
    relatedProjectSlug: "codenames-ai",
    line: "measurement",
  },
  {
    slug: "from-product-analytics-to-production-ai-observability",
    title: "From product analytics to production AI observability",
    summary:
      "PostHog and pipeline KPIs already answered product questions; OpenTelemetry and Langfuse added trace layers without replacing them.",
    year: 2026,
    tags: ["ai", "analytics", "typescript"],
    url: "https://dev.to/michaeltruong/from-product-analytics-to-production-ai-observability-4d4",
    relatedProjectSlug: "codenames-ai",
    line: "measurement",
  },
  // Portability (6)
  {
    slug: "agent-portability-does-not-require-centralizing-methodology-behind-mcp",
    title: "I was solving agent portability at the wrong boundary",
    summary:
      "Copying one repo's agent setup into a new project worked until each product needed its own boundaries.",
    year: 2026,
    tags: ["ai", "agents", "workflow", "cursor"],
    url: "https://dev.to/michaeltruong/i-was-solving-agent-portability-at-the-wrong-boundary-1406",
    line: "portability",
    lineLead: true,
    argument:
      "Copying agent setup is easy; keeping it aligned across projects is not.",
  },
  {
    slug: "cloud-agent-felt-like-hiring",
    title: "I expected pair programming with a Cloud Agent. I got a new hire.",
    summary:
      "A first Cursor Cloud Agent run felt less like remote pair programming and more like briefing a new hire in a clean environment.",
    year: 2026,
    tags: ["ai", "agents", "workflow"],
    url: "https://dev.to/michaeltruong/the-first-cloud-agent-felt-less-like-pair-programming-and-more-like-hiring-an-engineer-18j4",
    line: "portability",
  },
  {
    slug: "cloud-agent-build-and-agent-session-are-separate-lifecycles",
    title: "A working build isn't a working agent",
    summary:
      "Why a successful environment build doesn't guarantee that a coding agent is using the environment you prepared.",
    year: 2026,
    tags: ["ai", "agents", "workflow"],
    url: "https://dev.to/michaeltruong/a-working-build-isnt-a-working-agent-3e66",
    relatedProjectSlug: "codenames-ai",
    line: "portability",
  },
  {
    slug: "skills-should-own-capabilities-not-individual-actions",
    title: "One skill per action looked like the safe boundary",
    summary:
      "An editorial pipeline in Cursor showed that one skill per action was the wrong capability boundary.",
    year: 2026,
    tags: ["ai", "agents", "workflow"],
    url: "https://dev.to/michaeltruong/one-skill-per-action-looked-like-the-safe-boundary-13pj",
    relatedProjectSlug: "editorial-workflow",
    line: "portability",
  },
  {
    slug: "we-made-agent-session-logging-independent-of-individual-repositories",
    title:
      "We made agent session logging independent of individual repositories",
    summary:
      "Moving session logging out of each repository and into shared skills let the methodology evolve without changing those repositories.",
    year: 2026,
    tags: ["ai", "agents", "workflow"],
    url: "https://dev.to/michaeltruong/we-made-agent-session-logging-independent-of-individual-repositories-3mbc",
    line: "portability",
  },
  {
    slug: "we-made-our-agent-plans-portable-then-we-had-to-make-them-verifiable",
    title:
      "We made our agent plans portable. Then we had to make them verifiable.",
    summary:
      "Sharing planning methodology across six repos did not keep plans structurally consistent until deterministic validation ran in CI.",
    year: 2026,
    tags: ["ai", "workflow", "governance"],
    url: "https://dev.to/michaeltruong/we-made-our-agent-plans-portable-then-we-had-to-make-them-verifiable-3ead",
    line: "portability",
  },
];

/**
 * Umbrella retrospective on `/articles` (not a field-report inventory row).
 * Canonical copy lives in editorial-workflow
 * `docs/dev.to/published/six-months-of-rebuilding-how-i-work-as-an-engineer-with-ai.md`.
 */
export const articlesPageFeaturedRetrospective = {
  railLabel: "Start here · Six-month retrospective",
  title: "TEAM Portability: Six Months of Rebuilding How I Work with AI",
  description:
    "How 22 field reports became a framework for engineering with AI, and what six months of experimentation changed about the way I work.",
  ctaLabel: "Read retrospective",
  url: "https://dev.to/michaeltruong/team-portability-six-months-of-rebuilding-how-i-work-with-ai-eo1",
} as const;

/** Curated DEV inventory count (same list as `/articles`). */
export const publishedArticleCount = articles.length;

/** Field reports tagged to Codenames AI (`relatedProjectSlug`). */
export const codenamesTaggedArticleCount = articles.filter(
  (article) => article.relatedProjectSlug === "codenames-ai",
).length;
