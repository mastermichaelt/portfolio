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
      "lib/assistant/env/load-env.ts",
      "lib/assistant/env/database-url.ts",
    ],
    rules: {
      // generation-services ports still on @ts-nocheck except structural/schema/validate modules.
      "@typescript-eslint/ban-ts-comment": "off",
    },
  },
  {
    files: [
      "lib/assistant/generation/structural-schema.ts",
      "lib/assistant/generation/response-schema.ts",
      "lib/assistant/generation/validate-response.ts",
      "lib/assistant/generation/validation-issues.ts",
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
