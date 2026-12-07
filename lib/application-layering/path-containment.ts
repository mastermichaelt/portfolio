import { resolve, sep } from "node:path";

export function isPathUnderRoot(root: string, absolutePath: string): boolean {
  const rootResolved = resolve(root);
  const target = resolve(absolutePath);
  return target === rootResolved || target.startsWith(rootResolved + sep);
}

export function isPathUnderScripts(
  repoRoot: string,
  absolutePath: string,
): boolean {
  const scriptsRoot = resolve(repoRoot, "scripts");
  const target = resolve(absolutePath);
  return target === scriptsRoot || target.startsWith(scriptsRoot + sep);
}

/**
 * Static specifier text that plausibly targets scripts/ (tier-1 scope).
 * Used when resolution escapes the repo or fails — still counted as a forbidden edge.
 */
export function specifierTargetsScriptsLayer(specifier: string): boolean {
  const normalized = specifier.replaceAll("\\", "/");
  return (
    normalized.includes("/scripts/") ||
    normalized.startsWith("scripts/") ||
    normalized.startsWith("@/scripts/") ||
    normalized === "scripts"
  );
}
