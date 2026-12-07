import type { Tier1ForbiddenEdge } from "./types";

export type Tier1EdgeIdentity = Pick<
  Tier1ForbiddenEdge,
  "consumer" | "specifier" | "resolved"
>;

export function tier1EdgeKey(edge: Tier1EdgeIdentity): string {
  return `${edge.consumer}\0${edge.specifier}\0${edge.resolved}`;
}

export function sortTier1Edges(
  edges: Tier1ForbiddenEdge[],
): Tier1ForbiddenEdge[] {
  return [...edges].sort((left, right) =>
    tier1EdgeKey(left).localeCompare(tier1EdgeKey(right)),
  );
}

export function tier1EdgeIdentitiesEqual(
  left: Tier1EdgeIdentity[],
  right: Tier1EdgeIdentity[],
): boolean {
  if (left.length !== right.length) {
    return false;
  }
  const a = [...left].sort((x, y) =>
    tier1EdgeKey(x).localeCompare(tier1EdgeKey(y)),
  );
  const b = [...right].sort((x, y) =>
    tier1EdgeKey(x).localeCompare(tier1EdgeKey(y)),
  );
  return a.every(
    (edge, index) => tier1EdgeKey(edge) === tier1EdgeKey(b[index]!),
  );
}
