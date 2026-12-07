import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import ts from "typescript";

import { isPathUnderRoot } from "./path-containment";

export type ModuleReader = (absolutePath: string) => string | undefined;

function defaultReadFile(absolutePath: string): string | undefined {
  if (!existsSync(absolutePath)) {
    return undefined;
  }
  return readFileSync(absolutePath, "utf8");
}

export function loadCompilerOptions(
  repoRoot: string,
  readFile: ModuleReader = defaultReadFile,
): ts.CompilerOptions {
  const configPath = join(repoRoot, "tsconfig.json");
  const configText = readFile(configPath);
  if (!configText) {
    return {};
  }
  const configFile = ts.parseConfigFileTextToJson(configPath, configText);
  if (configFile.error) {
    return {};
  }
  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    {
      fileExists: (path) => readFile(path) !== undefined,
      readFile: (path) => readFile(path) ?? "",
      readDirectory: () => [],
      useCaseSensitiveFileNames: true,
    },
    repoRoot,
  );
  return parsed.options;
}

export function resolveModuleSpecifier(args: {
  specifier: string;
  containingFile: string;
  repoRoot: string;
  readFile?: ModuleReader;
}): string | null {
  const readFile = args.readFile ?? defaultReadFile;
  const options = loadCompilerOptions(args.repoRoot, readFile);
  const host: ts.ModuleResolutionHost = {
    fileExists: (path) => readFile(path) !== undefined,
    readFile: (path) => readFile(path),
  };

  const result = ts.resolveModuleName(
    args.specifier,
    args.containingFile,
    options,
    host,
  );

  const resolvedFileName = result.resolvedModule?.resolvedFileName;
  if (resolvedFileName) {
    return resolve(resolvedFileName);
  }

  if (args.specifier.startsWith("@/")) {
    const candidate = resolve(args.repoRoot, args.specifier.slice(2));
    if (!isPathUnderRoot(args.repoRoot, candidate)) {
      return null;
    }
    return candidate;
  }

  if (args.specifier.startsWith(".")) {
    const candidate = resolve(dirname(args.containingFile), args.specifier);
    if (!isPathUnderRoot(args.repoRoot, candidate)) {
      return null;
    }
    return candidate;
  }

  return null;
}
