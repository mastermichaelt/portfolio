import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";

import ts from "typescript";

import type { Tier1ForbiddenEdge } from "./types";
import { sortTier1Edges, tier1EdgeKey } from "./edge-key";
import { stripTier1EdgeMetadata } from "./strip-edge";

const PRODUCTION_ROOTS = ["app", "lib"] as const;

const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".js",
  ".jsx",
  ".mjs",
]);

type PathAlias = { pattern: string; targets: string[] };

function loadPathAliases(repoRoot: string): PathAlias[] {
  const configPath = join(repoRoot, "tsconfig.json");
  const raw = JSON.parse(readFileSync(configPath, "utf8")) as {
    compilerOptions?: { paths?: Record<string, string[]> };
  };
  const paths = raw.compilerOptions?.paths ?? {};
  const aliases: PathAlias[] = [];
  for (const [pattern, targets] of Object.entries(paths)) {
    aliases.push({ pattern, targets });
  }
  return aliases;
}

function matchPathAlias(
  specifier: string,
  aliases: PathAlias[],
  repoRoot: string,
): string | null {
  for (const alias of aliases) {
    const suffix = alias.pattern.endsWith("/*")
      ? alias.pattern.slice(0, -2)
      : null;
    if (suffix && specifier.startsWith(`${suffix}/`)) {
      const remainder = specifier.slice(suffix.length + 1);
      const targetBase = alias.targets[0]?.replace(/\/\*$/, "");
      if (!targetBase) {
        continue;
      }
      return resolve(repoRoot, targetBase, remainder);
    }
    if (alias.pattern === specifier && alias.targets[0]) {
      return resolve(repoRoot, alias.targets[0].replace(/\/\*$/, ""));
    }
  }
  return null;
}

function resolveSpecifierToAbsolute(
  specifier: string,
  importerPath: string,
  repoRoot: string,
  aliases: PathAlias[],
): string | null {
  if (specifier.startsWith(".")) {
    return resolve(dirname(importerPath), specifier);
  }
  if (specifier.startsWith("@/")) {
    return resolve(repoRoot, specifier.slice(2));
  }
  const aliasResolved = matchPathAlias(specifier, aliases, repoRoot);
  if (aliasResolved) {
    return aliasResolved;
  }
  return null;
}

function normalizeRepoPath(repoRoot: string, absolutePath: string): string {
  const relativePath = relative(repoRoot, absolutePath).replaceAll("\\", "/");
  return relativePath.startsWith("./") ? relativePath.slice(2) : relativePath;
}

function resolvesUnderScripts(repoRoot: string, absolutePath: string): boolean {
  const normalized = normalizeRepoPath(repoRoot, absolutePath);
  return (
    normalized === "scripts" ||
    normalized.startsWith("scripts/") ||
    normalized.includes("/scripts/")
  );
}

function collectProductionSourceFiles(repoRoot: string): string[] {
  const files: string[] = [];
  for (const root of PRODUCTION_ROOTS) {
    const absoluteRoot = join(repoRoot, root);
    if (!existsSync(absoluteRoot)) {
      continue;
    }
    walk(absoluteRoot);
  }
  return files;

  function walk(dir: string): void {
    for (const entry of readdirSync(dir)) {
      const absolutePath = join(dir, entry);
      const stats = statSync(absolutePath);
      if (stats.isDirectory()) {
        if (entry === "node_modules" || entry === ".next") {
          continue;
        }
        walk(absolutePath);
        continue;
      }
      if (SOURCE_EXTENSIONS.has(extname(entry))) {
        files.push(absolutePath);
      }
    }
  }
}

function moduleSpecifiersFromSource(
  sourceFile: ts.SourceFile,
): Array<{ specifier: string; isTypeOnly: boolean }> {
  const specifiers: Array<{ specifier: string; isTypeOnly: boolean }> = [];

  function visit(node: ts.Node): void {
    if (
      ts.isImportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifiers.push({
        specifier: node.moduleSpecifier.text,
        isTypeOnly: Boolean(node.importClause?.isTypeOnly),
      });
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifiers.push({
        specifier: node.moduleSpecifier.text,
        isTypeOnly: false,
      });
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      specifiers.push({
        specifier: node.arguments[0].text,
        isTypeOnly: false,
      });
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return specifiers;
}

function parseTypeScriptSource(
  filePath: string,
  content: string,
): ts.SourceFile | null {
  const scriptKind = filePath.endsWith(".tsx")
    ? ts.ScriptKind.TSX
    : filePath.endsWith(".jsx")
      ? ts.ScriptKind.JSX
      : ts.ScriptKind.TS;
  return ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  );
}

export function computeForbiddenTier1Edges(
  repoRoot: string,
): Tier1ForbiddenEdge[] {
  const aliases = loadPathAliases(repoRoot);
  const edges: Tier1ForbiddenEdge[] = [];

  for (const filePath of collectProductionSourceFiles(repoRoot)) {
    const content = readFileSync(filePath, "utf8");
    let sourceFile: ts.SourceFile | null = null;

    if (/\.(tsx?|mts)$/.test(filePath)) {
      sourceFile = parseTypeScriptSource(filePath, content);
    } else if (/\.(jsx?|mjs)$/.test(filePath)) {
      try {
        sourceFile = parseTypeScriptSource(filePath, content);
      } catch {
        sourceFile = null;
      }
    }

    if (!sourceFile) {
      continue;
    }

    const consumer = normalizeRepoPath(repoRoot, filePath);
    for (const { specifier } of moduleSpecifiersFromSource(sourceFile)) {
      const absolute = resolveSpecifierToAbsolute(
        specifier,
        filePath,
        repoRoot,
        aliases,
      );
      if (!absolute || !resolvesUnderScripts(repoRoot, absolute)) {
        continue;
      }
      const resolved = normalizeRepoPath(repoRoot, absolute);
      edges.push({
        consumer,
        specifier,
        resolved,
        owningSlice: "unassigned",
        kind: "shared-implementation",
      });
    }
  }

  const deduped = new Map<string, Tier1ForbiddenEdge>();
  for (const edge of edges) {
    const key = tier1EdgeKey({
      ...stripTier1EdgeMetadata(edge),
      owningSlice: "",
      kind: "shared-implementation",
    });
    if (!deduped.has(key)) {
      deduped.set(key, edge);
    }
  }

  return sortTier1Edges([...deduped.values()]);
}
