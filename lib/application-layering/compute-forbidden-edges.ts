import { execSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, relative, resolve } from "node:path";

import ts from "typescript";

import { sortTier1Edges, tier1EdgeKey } from "./edge-key";
import { gitListPaths, gitShowBlob } from "./git";
import {
  isPathUnderRoot,
  isPathUnderScripts,
  specifierTargetsScriptsLayer,
} from "./path-containment";
import { resolveModuleSpecifier, type ModuleReader } from "./resolve-module";
import type { Tier1ForbiddenEdge } from "./types";

const PRODUCTION_ROOTS = ["app", "lib"] as const;

const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".js",
  ".jsx",
  ".mjs",
]);

function normalizeRepoPath(repoRoot: string, absolutePath: string): string {
  const relativePath = relative(repoRoot, absolutePath).replaceAll("\\", "/");
  return relativePath.startsWith("./") ? relativePath.slice(2) : relativePath;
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

function moduleSpecifiersFromSource(sourceFile: ts.SourceFile): string[] {
  const specifiers: string[] = [];

  function visit(node: ts.Node): void {
    if (
      ts.isImportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifiers.push(node.moduleSpecifier.text);
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifiers.push(node.moduleSpecifier.text);
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      specifiers.push(node.arguments[0].text);
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      node.moduleReference &&
      ts.isExternalModuleReference(node.moduleReference) &&
      node.moduleReference.expression &&
      ts.isStringLiteral(node.moduleReference.expression)
    ) {
      specifiers.push(node.moduleReference.expression.text);
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return specifiers;
}

function parseSourceFile(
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

function computeFromSources(args: {
  repoRoot: string;
  sources: Array<{ consumer: string; content: string }>;
  readFile: ModuleReader;
}): Tier1ForbiddenEdge[] {
  const edges: Tier1ForbiddenEdge[] = [];

  for (const source of args.sources) {
    const absolutePath = resolve(args.repoRoot, source.consumer);
    const sourceFile = parseSourceFile(absolutePath, source.content);
    if (!sourceFile) {
      continue;
    }

    for (const specifier of moduleSpecifiersFromSource(sourceFile)) {
      const resolvedAbsolute = resolveModuleSpecifier({
        specifier,
        containingFile: absolutePath,
        repoRoot: args.repoRoot,
        readFile: args.readFile,
      });

      const resolvedUnderScripts =
        resolvedAbsolute !== null &&
        isPathUnderRoot(args.repoRoot, resolvedAbsolute) &&
        isPathUnderScripts(args.repoRoot, resolvedAbsolute);

      const unresolvedScriptsSpecifier =
        !resolvedUnderScripts && specifierTargetsScriptsLayer(specifier);

      if (!resolvedUnderScripts && !unresolvedScriptsSpecifier) {
        continue;
      }

      edges.push({
        consumer: source.consumer,
        specifier,
        resolved: resolvedAbsolute
          ? normalizeRepoPath(args.repoRoot, resolvedAbsolute)
          : specifier,
        owningSlice: "unassigned",
        kind: "shared-implementation",
      });
    }
  }

  const deduped = new Map<string, Tier1ForbiddenEdge>();
  for (const edge of edges) {
    const key = tier1EdgeKey(edge);
    if (!deduped.has(key)) {
      deduped.set(key, edge);
    }
  }

  return sortTier1Edges([...deduped.values()]);
}

export function computeForbiddenTier1Edges(
  repoRoot: string,
): Tier1ForbiddenEdge[] {
  const readFile = (absolutePath: string) => {
    if (!existsSync(absolutePath)) {
      return undefined;
    }
    return readFileSync(absolutePath, "utf8");
  };

  const sources = collectProductionSourceFiles(repoRoot).map(
    (absolutePath) => ({
      consumer: normalizeRepoPath(repoRoot, absolutePath),
      content: readFile(absolutePath) ?? "",
    }),
  );

  return computeFromSources({ repoRoot, sources, readFile });
}

export function computeForbiddenTier1EdgesAtGitRef(
  repoRoot: string,
  gitRef: string,
): Tier1ForbiddenEdge[] | null {
  const tempRoot = mkdtempSync(join(tmpdir(), "layering-merge-base-"));
  try {
    const pathSpecs: string[] = [];
    for (const root of PRODUCTION_ROOTS) {
      const listed = gitListPaths(repoRoot, gitRef, root);
      if (listed === null) {
        return null;
      }
      if (listed.length > 0) {
        pathSpecs.push(root);
      }
    }
    const scriptsListed = gitListPaths(repoRoot, gitRef, "scripts");
    if (scriptsListed === null) {
      return null;
    }
    if (scriptsListed.length > 0) {
      pathSpecs.push("scripts");
    }
    if (pathSpecs.length === 0) {
      return [];
    }

    execSync(
      `git archive "${gitRef}" -- ${pathSpecs.join(" ")} | tar -x -C "${tempRoot}"`,
      {
        cwd: repoRoot,
        shell: "/bin/bash",
        stdio: "pipe",
      },
    );

    const tsconfig = gitShowBlob(repoRoot, gitRef, "tsconfig.json");
    if (!tsconfig) {
      return null;
    }
    writeFileSync(join(tempRoot, "tsconfig.json"), tsconfig);
    return computeForbiddenTier1Edges(tempRoot);
  } catch {
    return null;
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}
