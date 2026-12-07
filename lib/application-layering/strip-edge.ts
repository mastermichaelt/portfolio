import type { Tier1ForbiddenEdge } from "./types";

export type Tier1EdgeIdentity = Pick<
  Tier1ForbiddenEdge,
  "consumer" | "specifier" | "resolved"
>;

export function stripTier1EdgeMetadata(
  edge: Tier1ForbiddenEdge,
): Tier1EdgeIdentity {
  return {
    consumer: edge.consumer,
    specifier: edge.specifier,
    resolved: edge.resolved,
  };
}
