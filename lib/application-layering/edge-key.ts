import type { Tier1ForbiddenEdge } from "./types";

export function tier1EdgeKey(edge: Tier1ForbiddenEdge): string {
  return `${edge.consumer}\0${edge.specifier}\0${edge.resolved}`;
}

export function sortTier1Edges(
  edges: Tier1ForbiddenEdge[],
): Tier1ForbiddenEdge[] {
  return [...edges].sort((left, right) =>
    tier1EdgeKey(left).localeCompare(tier1EdgeKey(right)),
  );
}

export function tier1EdgesEqual(
  left: Tier1ForbiddenEdge[],
  right: Tier1ForbiddenEdge[],
): boolean {
  const a = sortTier1Edges(left);
  const b = sortTier1Edges(right);
  if (a.length !== b.length) {
    return false;
  }
  return a.every(
    (edge, index) => tier1EdgeKey(edge) === tier1EdgeKey(b[index]),
  );
}
