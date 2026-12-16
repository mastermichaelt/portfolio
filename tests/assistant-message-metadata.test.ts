import { describe, expect, it } from "vitest";

import {
  PORTFOLIO_GROUNDED_METADATA_KEY,
  readPortfolioGroundedMetadata,
} from "@/lib/assistant/ui/message-metadata";

const validGrounded = {
  answer: {
    claims: [
      {
        text: "Grounded claim.",
        attribution: "evidence_supported",
      },
    ],
    answer_text: "Grounded claim.",
    citations: [],
    support_level: "full",
    abstained: false,
  },
};

describe("readPortfolioGroundedMetadata", () => {
  it("returns null when custom metadata is missing", () => {
    expect(readPortfolioGroundedMetadata(undefined)).toBeNull();
    expect(readPortfolioGroundedMetadata({})).toBeNull();
  });

  it("parses valid portfolioGrounded metadata", () => {
    const result = readPortfolioGroundedMetadata({
      [PORTFOLIO_GROUNDED_METADATA_KEY]: validGrounded,
    });
    expect(result?.answer.answer_text).toBe("Grounded claim.");
    expect(result?.answer.claims).toHaveLength(1);
  });

  it("rejects malformed claims arrays", () => {
    expect(
      readPortfolioGroundedMetadata({
        [PORTFOLIO_GROUNDED_METADATA_KEY]: {
          answer: {
            ...validGrounded.answer,
            claims: [],
          },
        },
      }),
    ).toBeNull();

    expect(
      readPortfolioGroundedMetadata({
        [PORTFOLIO_GROUNDED_METADATA_KEY]: {
          answer: {
            ...validGrounded.answer,
            claims: [{ text: 1, attribution: "evidence_supported" }],
          },
        },
      }),
    ).toBeNull();
  });
});
