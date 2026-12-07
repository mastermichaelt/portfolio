import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Override default ignores of eslint-config-next.
  {
    files: [
      "lib/assistant/generation/**/*.ts",
      "lib/assistant/providers/**/*.ts",
      "lib/assistant/env/load-env.ts",
      "lib/assistant/env/database-url.ts",
    ],
    rules: {
      // Behavior port from scripts; @ts-nocheck retires in zod-structural typing pass.
      "@typescript-eslint/ban-ts-comment": "off",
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
