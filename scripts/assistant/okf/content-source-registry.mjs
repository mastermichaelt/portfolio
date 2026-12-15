/**
 * In-repo content modules indexed by OKF producers.
 * Update `sha256` when a module changes and producer output is refreshed.
 * `tests/okf-content-coverage.test.ts` fails on drift to force paired updates.
 */
export const OKF_CONTENT_SOURCES = [
  {
    path: "content/about.ts",
    producer: "scripts/assistant/okf/about-producer.mjs",
    sha256: "ae53b8b683de6751f112de4edd7ca8a75a7bdc94f6811e3521bfd26df95b065e",
  },
  {
    path: "content/articles.ts",
    producer: "scripts/assistant/okf/portfolio-producer.mjs",
    sha256: "4347141b95f4bdbdbba8451c3706149e0b09f54a11fb35683f6991679f5325a4",
  },
  {
    path: "content/supporting-cases.ts",
    producer: "scripts/assistant/okf/portfolio-producer.mjs",
    sha256: "1d33a60ae04f9069ab66512f88c8f5d109e83ee26759a5cc470d2cc8557758e9",
  },
  {
    path: "content/project-cases.ts",
    producer: "scripts/assistant/okf/project-case-producer.mjs",
    sha256: "390b88f9096c90d13cf3801d6ad1c2faabd73045a34d02f2c4b79d974955b5ea",
  },
  {
    path: "content/ecosystem.ts",
    producer: "scripts/assistant/okf/ecosystem-producer.mjs",
    sha256: "f8c299a2aaffbc0cefbd2e7c3a18d6a681ea9a44bfd943fe462048fd81a01e78",
  },
];
