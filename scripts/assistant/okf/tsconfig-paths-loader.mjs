import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(
  fileURLToPath(new URL(".", import.meta.url)),
  "../../..",
);

const EXTENSIONS = [
  "",
  ".ts",
  ".tsx",
  ".mts",
  ".mjs",
  ".js",
  "/index.ts",
  "/index.js",
];

function resolveExistingFile(basePath) {
  for (const extension of EXTENSIONS) {
    const candidate = `${basePath}${extension}`;
    if (fs.existsSync(candidate)) {
      return pathToFileURL(candidate).href;
    }
  }
  return null;
}

/** Resolve `@/` and extensionless relative imports for assistant CLIs under plain Node. */
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const relativePath = specifier.slice(2);
    const href = resolveExistingFile(path.join(repoRoot, relativePath));
    if (href) {
      return nextResolve(href, context);
    }
  }

  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    context.parentURL
  ) {
    const parentPath = fileURLToPath(context.parentURL);
    if (parentPath.startsWith(repoRoot)) {
      const href = resolveExistingFile(
        path.resolve(path.dirname(parentPath), specifier),
      );
      if (href) {
        return nextResolve(href, context);
      }
    }
  }

  return nextResolve(specifier, context);
}
