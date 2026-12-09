import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: [
      "lib/assistant/generation/**/*.ts",
      "lib/assistant/providers/**/*.ts",
      "lib/assistant/ingest/**/*.ts",
      "lib/assistant/retrieval/**/*.ts",
      "lib/assistant/env/load-env.ts",
      "lib/assistant/env/database-url.ts",
    ],
    rules: {
      "@typescript-eslint/ban-ts-comment": "error",
    },
  },
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
    // Upstream Impeccable skill payload (vendor; not project source)
    ".cursor/skills/impeccable/**",
  ]),
]);

export default eslintConfig;
