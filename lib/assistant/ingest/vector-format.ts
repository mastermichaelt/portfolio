/**
 * Format a float vector for pgvector text input (`[1,2,3]`).
 */
export function formatVectorLiteral(values: number[]): string {
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error("formatVectorLiteral expects a non-empty number array");
  }
  return `[${values.join(",")}]`;
}
