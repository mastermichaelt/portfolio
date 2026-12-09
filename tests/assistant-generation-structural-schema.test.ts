import { describe, expect, it } from "vitest";

import {
  buildPublicGenerationResponse,
  parseAssistantModelGenerationResponse,
} from "@/lib/assistant/generation/response-schema";
import { parseStructuralAssistantModelGenerationResponse } from "@/lib/assistant/generation/structural-schema";
import {
  stableValidationIssueCodes,
  categorizeValidationError,
  inferValidationStage,
} from "@/lib/assistant/generation/validation-issues";
import { referenceParseAssistantModelGenerationResponse } from "./fixtures/assistant-generation/legacy-structural-parse-reference";

function parseCurrent(raw: unknown) {
  return parseStructuralAssistantModelGenerationResponse(raw);
}

function parseReference(raw: unknown) {
  return referenceParseAssistantModelGenerationResponse(raw);
}

function expectSuccessShapeStrict(
  current: {
    claims: unknown;
    support_level: string;
    abstained: boolean;
    abstention_reason?: string;
  },
  reference: {
    claims: unknown;
    support_level: string;
    abstained: boolean;
    abstention_reason?: string;
  },
) {
  expect(current.claims).toEqual(reference.claims);
  expect(current.support_level).toBe(reference.support_level);
  expect(current.abstained).toBe(reference.abstained);
  expect(
    Object.prototype.hasOwnProperty.call(current, "abstention_reason"),
  ).toBe(Object.prototype.hasOwnProperty.call(reference, "abstention_reason"));
  expect(current.abstention_reason).toBe(reference.abstention_reason);
}

function expectStructuralParity(raw: unknown) {
  const reference = parseReference(raw);
  const current = parseCurrent(raw);
  expect(current.ok).toBe(reference.ok);
  if (!reference.ok) {
    expect(current.ok).toBe(false);
    if (!current.ok) {
      expect(current.errors).toEqual(reference.errors);
      expect(inferValidationStage(current.errors)).toBe(
        inferValidationStage(reference.errors),
      );
      expect(stableValidationIssueCodes(current.errors)).toEqual(
        stableValidationIssueCodes(reference.errors),
      );
    }
    return;
  }
  expect(current.ok).toBe(true);
  if (!current.ok) {
    return;
  }
  expectSuccessShapeStrict(current.value, reference.value);
}

const validModel = {
  claims: [
    {
      text: "Grounded answer.",
      attribution: "evidence_supported",
      citations: [{ evidence_id: "E1", unit_id: "unit/a#intro" }],
    },
  ],
  support_level: "partial",
  abstained: false,
};

const PARITY_FIXTURES: Array<{ name: string; raw: unknown }> = [
  { name: "valid baseline", raw: validModel },
  { name: "invalid JSON", raw: "{not-json" },
  { name: "null root", raw: null },
  { name: "array root", raw: [] },
  { name: "missing claims", raw: { ...validModel, claims: undefined } },
  { name: "null claims", raw: { ...validModel, claims: null } },
  { name: "empty claims", raw: { ...validModel, claims: [] } },
  {
    name: "null claim entry",
    raw: {
      ...validModel,
      claims: [null, { text: "x", attribution: "uncertain" }],
    },
  },
  {
    name: "whitespace-only text",
    raw: {
      claims: [{ text: "   \n", attribution: "uncertain" }],
      support_level: "full",
      abstained: false,
    },
  },
  {
    name: "invalid attribution and support",
    raw: {
      claims: [{ text: "x", attribution: "not_real" }],
      support_level: "maybe",
      abstained: false,
    },
  },
  {
    name: "abstained true missing reason",
    raw: {
      claims: [{ text: "Cannot.", attribution: "uncertain" }],
      support_level: "none",
      abstained: true,
    },
  },
  {
    name: "abstained true invalid reason",
    raw: {
      claims: [{ text: "Cannot.", attribution: "uncertain" }],
      support_level: "none",
      abstained: true,
      abstention_reason: "not_real",
    },
  },
  {
    name: "abstained false stray reason",
    raw: { ...validModel, abstained: false, abstention_reason: "other" },
  },
  {
    name: "abstained false null reason",
    raw: {
      claims: [{ text: "x", attribution: "uncertain" }],
      support_level: "full",
      abstained: false,
      abstention_reason: null,
    },
  },
  {
    name: "abstained false invalid reason",
    raw: {
      claims: [{ text: "x", attribution: "uncertain" }],
      support_level: "full",
      abstained: false,
      abstention_reason: "not_real",
    },
  },
  {
    name: "invalid abstained with reason",
    raw: {
      claims: [{ text: "a", attribution: "uncertain" }],
      support_level: "nope",
      abstained: "no",
      abstention_reason: "other",
    },
  },
  {
    name: "citations not array",
    raw: {
      claims: [
        {
          text: "x",
          attribution: "evidence_supported",
          citations: "not-array",
        },
      ],
      support_level: "partial",
      abstained: false,
    },
  },
  {
    name: "valid abstention",
    raw: {
      claims: [{ text: "Cannot.", attribution: "uncertain" }],
      support_level: "none",
      abstained: true,
      abstention_reason: "unsupported_personal_claim",
    },
  },
  {
    name: "unknown claim and citation keys",
    raw: {
      claims: [
        {
          text: "Keep extras.",
          attribution: "general_knowledge",
          extra_claim: 1,
          citations: [
            { evidence_id: "E1", unit_id: "u1", extra_citation: true },
          ],
        },
      ],
      support_level: "full",
      abstained: false,
      extra_model: "ignored",
    },
  },
];

describe("structural schema characterization (reference parity)", () => {
  it.each(PARITY_FIXTURES)("parity: $name", ({ raw }) => {
    expectStructuralParity(raw);
  });

  it("matches reference when whitespace-only text pairs with invalid attribution", () => {
    expectStructuralParity({
      claims: [{ text: "   ", attribution: "bad" }],
      support_level: "full",
      abstained: false,
    });
  });

  it("matches reference when empty claim text pairs with malformed citations", () => {
    expectStructuralParity({
      claims: [
        {
          text: "",
          attribution: "evidence_supported",
          citations: [{ evidence_id: "", unit_id: 1 }],
        },
      ],
      support_level: "partial",
      abstained: false,
    });
  });

  it("matches reference when empty evidence_id pairs with non-string unit_id", () => {
    expectStructuralParity({
      claims: [
        {
          text: "x",
          attribution: "evidence_supported",
          citations: [{ evidence_id: "", unit_id: 1 }],
        },
      ],
      support_level: "partial",
      abstained: false,
    });
  });

  it("matches reference when non-string evidence_id pairs with empty unit_id", () => {
    expectStructuralParity({
      claims: [
        {
          text: "x",
          attribution: "evidence_supported",
          citations: [{ evidence_id: 1, unit_id: "" }],
        },
      ],
      support_level: "partial",
      abstained: false,
    });
  });

  it("matches reference when abstained true with missing reason and malformed claims", () => {
    expectStructuralParity({
      claims: [{ text: "   ", attribution: "bad" }],
      support_level: "maybe",
      abstained: true,
    });
  });

  it("matches reference when abstained false with reason and invalid support level", () => {
    expectStructuralParity({
      claims: [{ text: "x", attribution: "uncertain" }],
      support_level: "maybe",
      abstained: false,
      abstention_reason: "other",
    });
  });

  it("preserves unknown fields on claims and citations like the reference", () => {
    const raw = PARITY_FIXTURES.find(
      (f) => f.name === "unknown claim and citation keys",
    )?.raw;
    expectStructuralParity(raw);
    const current = parseCurrent(raw);
    expect(current.ok).toBe(true);
    if (current.ok) {
      const claim = current.value.claims[0] as Record<string, unknown>;
      expect(claim.extra_claim).toBe(1);
      expect(
        (claim.citations as Array<Record<string, unknown>> | undefined)?.[0],
      ).toMatchObject({
        evidence_id: "E1",
        unit_id: "u1",
        extra_citation: true,
      });
      expect("extra_model" in current.value).toBe(false);
    }
  });

  it("preserves claim text whitespace and omits citations when absent", () => {
    const raw = {
      claims: [{ text: "  spaced  ", attribution: "uncertain" }],
      support_level: "partial",
      abstained: false,
    };
    expectStructuralParity(raw);
    const current = parseCurrent(raw);
    if (current.ok) {
      expect(current.value.claims[0]?.text).toBe("  spaced  ");
      expect(current.value.claims[0]).not.toHaveProperty("citations");
      expect(current.value.abstention_reason).toBeUndefined();
      expect(
        Object.prototype.hasOwnProperty.call(
          current.value,
          "abstention_reason",
        ),
      ).toBe(true);
    }
  });

  it("keeps public derivation compatible for successful parses", () => {
    const parsed = parseAssistantModelGenerationResponse(validModel);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      const pub = buildPublicGenerationResponse(parsed.value);
      expect(pub.answer_text).toBe("Grounded answer.");
      expect(pub.citations).toEqual([
        { evidence_id: "E1", unit_id: "unit/a#intro" },
      ]);
    }
  });

  it("detects non-array claims without native Zod-only messages", () => {
    const raw = { ...validModel, claims: null };
    const current = parseCurrent(raw);
    expect(current.ok).toBe(false);
    if (!current.ok) {
      expect(current.errors[0]).toBe("claims must be a non-empty array");
      expect(current.errors.join(" ")).not.toMatch(/Invalid input/i);
      for (const error of current.errors) {
        expect(categorizeValidationError(error)).toBe("schema");
      }
    }
  });
});
