import { articles, codenamesTaggedArticleCount } from "@/content/articles";
import type { ProjectCase } from "@/domain/project-case";

/**
 * Co-primary case studies for the Projects 1C experience. Copy is final,
 * transcribed verbatim from the design handoff detail references and the
 * evidence inventory. Figures keep value + name + scope together; a figure
 * whose scope will not fit is not shown. `CaseFigure.source` is a review aid,
 * never rendered.
 *
 * Field-report artifact rows resolve their title and URL from
 * `content/articles.ts` by `relatedProjectSlug`, so those links stay
 * single-source and drift is impossible.
 */

const articleBySlug = new Map(
  articles.map((article) => [article.slug, article]),
);

function article(slug: string) {
  const found = articleBySlug.get(slug);
  if (!found) {
    throw new Error(`Project case references unknown article slug: ${slug}`);
  }
  return found;
}

/** A resolved field-report artifact row naming the block it documents. */
function fieldReport(slug: string, documents: string) {
  const source = article(slug);
  return {
    id: `report-${slug}`,
    label: source.title,
    description: [{ text: documents }],
    href: source.url,
  };
}

const experimentMeasurement: ProjectCase = {
  slug: "experiment-measurement",
  name: "Experiment measurement",
  channelLabel: "CH 02",
  metaLines: ["Atlassian", "2020 – 2025", "Growth"],
  title:
    "Nobody could defend the number until the system behind it was repaired.",
  lead: "Growth teams needed to know whether a shipped change worked. Answering that crossed acquisition onboarding, attribution, event pipelines and launch operations, and no one of them owned the answer. Five blocks: put the product on the platform, find where the meaning changed, repair it without discarding the run, then ship on it — and refuse a reported number until attribution is checkable.",
  aside: {
    label: "Role spine",
    lines: [
      "Senior Software Engineer, Growth · 2024–2025",
      "Engineering Manager, Growth · 2020–2024",
      "Senior Software Engineer, Growth · 2019–2020",
    ],
    note: "The management period is experiment operations for teams running cross-product experimentation; the Atlassians in Mentoring platform was built concurrently.",
  },
  blocks: [
    {
      id: "b04",
      ordinal: "01",
      category: "Onboarding",
      navLabel: "Acquisition onboarding",
      heading:
        "An acquired product had to join the experimentation platform before it could be measured at all.",
      body: [
        "I led cross-functional work to onboard Atlassian’s largest acquisition onto experimentation and growth infrastructure — the prerequisite for any of the measurement work above applying to it.",
      ],
      contract:
        "a product is not part of the growth system until its events and attribution are on experimentation infrastructure.",
      figures: [
        {
          value: "10×",
          name: "exceeded associated business OKR targets",
          scope: "Acquisition onboarding scope · associated business OKR",
          source: {
            inventory: "resumes/facts/loom-acquisition.yml",
            factId: "okr-attainment",
          },
        },
      ],
    },
    {
      id: "b01",
      ordinal: "02",
      category: "Attribution",
      navLabel: "Attribution audit",
      heading:
        "Cross Flow reported an uplift the prior approach could not defend.",
      body: [
        "A funnel observability audit established where the prior approach over-attributed credit. The attribution formula authored from that audit was subsequently adopted for Growth Experiment Impact Estimation, so the correction outlived the experiment that prompted it.",
      ],
      contract:
        "an uplift is reportable once its attribution is reproducible by formula, not by the dashboard that happened to render it.",
      figures: [
        {
          value: ">10%",
          name: "prior-approach over-attribution exposed",
          scope:
            "Cross Flow funnel audit · formula subsequently adopted for Growth Experiment Impact Estimation",
          onIndex: true,
          source: {
            inventory: "resumes/facts/cross-flow-experiment-measurement.yml",
            factId: "attribution-uplift",
            metricId: "attribution-uplift",
          },
        },
      ],
    },
    {
      id: "b02",
      ordinal: "03",
      category: "Reliability",
      navLabel: "Window reliability",
      heading:
        "The same in-flight experiment said different things in different windows.",
      body: [
        "Analysis across StatSig attribution windows showed the reported uplift of experiments already running moving over a wide band. The range itself was the finding: no single window could be quoted as the result.",
      ],
      contract:
        "a result carries the window it was measured in, or it is not a result.",
      figures: [
        {
          value: "9%–41%",
          name: "uplift variance across StatSig attribution windows",
          scope: "In-flight experiments · Statsig · the range is the finding",
          onIndex: true,
          source: {
            inventory: "resumes/facts/statsig-reliability.yml",
            factId: "attribution-window-variance",
            metricId: "attribution-window-variance",
          },
        },
      ],
    },
    {
      id: "b03",
      ordinal: "04",
      category: "Pipeline",
      navLabel: "Event pipeline",
      heading:
        "The Loom event pipeline stopped attributing while experiments were still running.",
      body: [
        "Embedded event-pipeline work salvaged attribution mid-flight: lost Cross-flow experiment data was recovered, roughly half of paid-user events that would otherwise have been excluded were preserved, and experiments that had been blocked could continue.",
      ],
      contract:
        "statistical validity is preserved by repairing the pipeline, not by restarting the experiment.",
      figures: [
        {
          value: "20%",
          name: "lost Cross-flow experiment data recovered",
          scope: "Loom event pipeline · in-flight experiments",
          source: {
            inventory: "resumes/facts/loom-event-pipeline.yml",
            factId: "data-recovered",
          },
        },
        {
          value: "~50%",
          name: "paid-user events preserved",
          scope: "Loom event pipeline · attribution salvage",
          source: {
            inventory: "resumes/facts/loom-event-pipeline.yml",
            factId: "paid-user-events-preserved",
          },
        },
        {
          value: "5",
          name: "in-flight experiments unblocked",
          scope: "Loom event pipeline · experiments already running",
          source: {
            inventory: "resumes/facts/loom-event-pipeline.yml",
            factId: "experiments-unblocked",
          },
        },
      ],
    },
    {
      id: "b05",
      ordinal: "05",
      category: "Launch",
      navLabel: "Admin Hub experiments",
      heading:
        "Three Cross Flow experiments shipped in Admin Hub without an incident or a restart.",
      body: [
        "Admin Hub experimentation covered global Loom requests, run as three Cross Flow experiments launched with zero incidents and zero restarts — the operational half of the same discipline.",
      ],
      contract:
        "an experiment that has to be restarted has already lost its result.",
      figures: [
        {
          value: "35%",
          name: "D1D6AI increase",
          scope:
            "Admin Hub experimentation · three Cross Flow experiments · zero-incident, zero-restart launch",
          source: {
            inventory: "resumes/facts/admin-hub-experimentation.yml",
            factId: "d1d6ai-increase",
          },
        },
      ],
    },
  ],
  elsewhere: [
    { label: "Codenames AI →", href: "/projects/codenames-ai" },
    { label: "Field reports →", href: "/articles" },
    { label: "Ecosystem →", href: "/ecosystem" },
  ],
  artifacts: {
    label: "Artifacts and related writing",
    rows: [
      {
        id: "homepage-ch02",
        label: "Homepage channel CH 02",
        description: [
          {
            text: "The same contract and qualified figure, stated as part of the home-page argument.",
          },
        ],
        href: "/",
      },
      {
        id: "no-public-artifact",
        label: "No public case-study artifact",
        labelMuted: true,
        description: [
          {
            text: "This work sits inside a private platform. Figures above cite the career inventory rather than a public URL.",
          },
        ],
        affordance: "Private",
      },
      {
        id: "adjacent-report",
        label: "No field report is tagged to this work",
        labelMuted: true,
        description: [
          {
            text: "The nearest published reasoning applies the same discipline — what the metric is allowed to count — on my own telemetry: ",
          },
          {
            text: `${article("active-players-which-sessions-counted").title} →`,
            href: article("active-players-which-sessions-counted").url,
          },
        ],
        affordance: "Adjacent",
      },
    ],
    closing: [
      { text: "Same method, live product — " },
      { text: "Codenames AI →", href: "/projects/codenames-ai" },
      { text: "  ·  All field reports — " },
      { text: "articles →", href: "/articles" },
    ],
  },
};

const codenamesAi: ProjectCase = {
  slug: "codenames-ai",
  name: "Codenames AI",
  channelLabel: "CH 01",
  metaLines: ["Independent", "2026 – present", "Live product"],
  title:
    "A live game people play, where the AI’s move is legal before a player ever sees it.",
  lead: "A production AI-assisted Codenames experience with structured LLM outputs, deterministic validation, model evaluation and product analytics. Four blocks of evidence, each one an instance of the same move: name the uncertainty, build the check, write down the contract.",
  aside: {
    label: "Scope",
    lines: [
      "React / TypeScript frontend",
      "Node.js / Express API",
      "OpenAI integrations",
      "Deterministic validation",
      "Analytics instrumentation",
      "CI/CD, multi-environment deploy",
    ],
    note: "Built and operated end to end across Vercel, Render and Cloudflare.",
  },
  blocks: [
    {
      id: "b01",
      ordinal: "01",
      category: "Validation",
      navLabel: "Legal-move validation",
      heading:
        "A model proposes a clue, and nothing in the reply guarantees it is legal on this board.",
      body: [
        "Well-formed JSON can still propose an illegal move, echo a clue back as a guess, or violate board membership. Schema-first structured outputs (Zod) plus board-aware domain validators separate the two questions, so failure is caught and recoverable rather than exposed to a player.",
      ],
      contract: "valid JSON is not a legal move — the validator decides.",
      note: {
        label: "Guardrails",
        lines: [
          "Structured output schema",
          "Board-membership validation",
          "Clue / guess separation",
          "Recoverable failure path",
        ],
        closing:
          "No figure is claimed for this block. The evidence is the validation contract and the published report on it.",
      },
    },
    {
      id: "b04",
      ordinal: "02",
      category: "Representation",
      navLabel: "Language word sets",
      heading:
        "Supporting a second language meant the board’s words were doing two jobs at once.",
      body: [
        "Supporting Chinese gameplay — not translated interface chrome — needed language-specific playable word sets while the game’s concepts and validation semantics stayed stable, which is a model and runtime localisation problem rather than a UI one. A language does not inherit a translated vocabulary; it has its own playable word set. Separating stable concept identity from language-specific playable representations made the runtime relationship explicit: a word set and a language resolve to a playable pool. The classic set is authored as one concept list with an English and a Simplified Chinese projection; the extended set is authored per language, with independent pools. No exact cross-language mapping is required for the model to stay coherent.",
        "The rest followed from that one requirement: language-specific word sets, deterministic validation of each pool, gameplay integration, provenance and docs, telemetry, and the cleanup of the earlier representation assumptions. The reject classes did not change — structure, cardinality, membership and survivors still decide legality for every language; a language enters through declared similarity and projection policy, not a second validation path.",
      ],
      contract:
        "a language is supported when its own playable word set is written down and validated — not when its interface is translated.",
      figures: [
        {
          value: "350",
          name: "concepts in the classic word set",
          scope:
            "Classic set · word set × language → playable pool · one playable token per concept in English and in Simplified Chinese; the extended set is authored per language with independent pools, so equal pool sizes are a property of the classic set rather than a cross-language invariant",
          onIndex: true,
          source: {
            inventory: "resumes/facts/codenames-ai-e2e.yml",
            factId: "canonical-concept-count",
          },
        },
      ],
    },
    {
      id: "b02",
      ordinal: "03",
      category: "Migrations",
      navLabel: "Model migrations",
      heading: "A model swap is an experiment, not an upgrade.",
      body: [
        "Model migrations across generations are treated as controlled experiments: live-product telemetry and contract checks surface compatibility failures before they become silent gameplay regressions. Evaluation is built into product behavior rather than left as an offline afterthought.",
      ],
      contract:
        "a migration ships when the contracts still hold under live traffic, not when the model is newer.",
      note: {
        label: "Complementary jobs",
        lines: [
          "Migration robustness — contract checks across model generations",
          "Live telemetry — model experiments observed in the running product",
        ],
        closing: "The two are not collapsed into one claim.",
      },
    },
    {
      id: "b03",
      ordinal: "04",
      category: "Telemetry",
      navLabel: "Telemetry quality",
      heading:
        "The activity number was only meaningful once the sessions behind it were defined.",
      body: [
        "Product analytics instrumentation makes the questions answerable: which sessions count, what a model experiment did to behavior, and where discovery comes from.",
      ],
      contract:
        "a metric is publishable at the floor its definition can defend.",
      figures: [
        {
          // Publish 250+ rounded conservative milestone only — never the exact rolling MAU snapshot (283).
          value: "250+",
          name: "monthly active players",
          scope: "Codenames AI · live product telemetry",
          onIndex: true,
          source: {
            inventory: "resumes/facts/codenames-ai-telemetry.yml",
            factId: "telemetry-model-experiments",
          },
        },
        {
          value: "#1",
          name: "average position, branded search",
          scope: "Branded Google Search average position (last 28 days)",
          source: {
            inventory: "resumes/facts/codenames-ai-telemetry.yml",
            factId: "branded-search-position",
          },
        },
      ],
    },
  ],
  elsewhere: [
    {
      label: "Experiment measurement →",
      href: "/projects/experiment-measurement",
    },
    { label: "Field reports →", href: "/articles" },
    { label: "Ecosystem →", href: "/ecosystem" },
  ],
  artifacts: {
    label: "Live product and block-mapped field reports",
    rows: [
      {
        id: "live-product",
        label: "Live product — codenames-ai.com",
        description: [
          {
            text: "Solo runs both AI roles: an AI Spymaster proposes the clue, AI operatives call the board. Two Player keeps the spymaster human.",
          },
        ],
        href: "https://codenames-ai.com/",
      },
      fieldReport(
        "schema-first-valid-json-wasnt-enough",
        "Field report — the validation contract in block 01.",
      ),
      fieldReport(
        "model-experiments-architectural-stress-test",
        "Field report — the migration discipline in block 02.",
      ),
      fieldReport(
        "active-players-which-sessions-counted",
        "Field report — the telemetry question in block 03.",
      ),
    ],
    closing: [
      {
        text: `The three reports above map to blocks 01–03; ${codenamesTaggedArticleCount} DEV posts are tagged to this project on `,
      },
      { text: "Articles →", href: "/articles" },
      {
        text: ". Figures above are qualified engineering telemetry, not unaudited growth KPIs — the durable outcome is a production system with explicit validation contracts and publishable engineering lessons.  ·  Same method at Atlassian scale — ",
      },
      {
        text: "experiment measurement →",
        href: "/projects/experiment-measurement",
      },
    ],
  },
};

/**
 * Case array order; the projects index (content/projects-index.ts) owns display
 * order independently.
 */
export const projectCases: ProjectCase[] = [experimentMeasurement, codenamesAi];
