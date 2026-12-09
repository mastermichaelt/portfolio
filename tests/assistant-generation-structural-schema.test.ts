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

function expectStructuralParity(raw: unknown) {
  const reference = parseReference(raw);
  const current = parseCurrent(raw);
  expect(current.ok).toBe(reference.ok);
  if (!reference.ok) {
    expect(current.ok).toBe(false);
    if (!current.ok) {
      expect(current.errors).toEqual(reference.errors);
    }
    return;
  }
  expect(current.ok).toBe(true);
  if (!current.ok) {
    return;
  }
  expect(current.value).toEqual(reference.value);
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

describe("structural schema characterization (reference parity)", () => {
  it("matches reference on a valid model", () => {
    expectStructuralParity(validModel);
  });

  it("matches reference on invalid JSON and non-object roots", () => {
    expectStructuralParity("{not-json");
    expectStructuralParity(null);
    expectStructuralParity([]);
    expectStructuralParity("string-root");
  });

  it("matches reference on malformed claims boundaries", () => {
    expectStructuralParity({ ...validModel, claims: undefined });
    expectStructuralParity({ ...validModel, claims: null });
    expectStructuralParity({ ...validModel, claims: "not-array" });
    expectStructuralParity({ ...validModel, claims: [] });
    expectStructuralParity({
      ...validModel,
      claims: [null, { text: "x", attribution: "uncertain" }],
    });
    expectStructuralParity({
      claims: [{ text: "   \n", attribution: "uncertain" }],
      support_level: "full",
      abstained: false,
    });
  });

  it("matches reference on invalid enums and abstention semantics", () => {
    expectStructuralParity({
      claims: [{ text: "x", attribution: "not_real" }],
      support_level: "maybe",
      abstained: false,
    });
    expectStructuralParity({
      claims: [{ text: "Cannot.", attribution: "uncertain" }],
      support_level: "none",
      abstained: true,
    });
    expectStructuralParity({
      claims: [{ text: "Cannot.", attribution: "uncertain" }],
      support_level: "none",
      abstained: true,
      abstention_reason: "not_real",
    });
    expectStructuralParity({
      ...validModel,
      abstained: false,
      abstention_reason: "other",
    });
    expectStructuralParity({
      claims: [{ text: "Cannot.", attribution: "uncertain" }],
      support_level: "none",
      abstained: true,
      abstention_reason: "unsupported_personal_claim",
    });
  });

  it("matches reference on citation shape errors and multiples", () => {
    expectStructuralParity({
      claims: [
        {
          text: "x",
          attribution: "evidence_supported",
          citations: "not-array",
        },
      ],
      support_level: "partial",
      abstained: false,
    });
    expectStructuralParity({
      claims: [
        {
          text: "x",
          attribution: "evidence_supported",
          citations: [null],
        },
      ],
      support_level: "partial",
      abstained: false,
    });
    expectStructuralParity({
      claims: [
        {
          text: "x",
          attribution: "evidence_supported",
          citations: [{ evidence_id: "", unit_id: "" }],
        },
      ],
      support_level: "partial",
      abstained: false,
    });
    expectStructuralParity({
      claims: [{ text: "a", attribution: "uncertain" }],
      support_level: "nope",
      abstained: "no",
      abstention_reason: "other",
    });
  });

  it("preserves unknown fields on claims and citations like the reference", () => {
    const raw = {
      claims: [
        {
          text: "Keep extras.",
          attribution: "general_knowledge",
          extra_claim: 1,
          citations: [
            {
              evidence_id: "E1",
              unit_id: "u1",
              extra_citation: true,
            },
          ],
        },
      ],
      support_level: "full",
      abstained: false,
      extra_model: "ignored-on-success",
    };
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

  it("preserves recovery taxonomy for structural errors", () => {
    const result = parseCurrent({
      claims: [],
      support_level: "full",
      abstained: false,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(inferValidationStage(result.errors)).toBe("schema_parse");
      expect(stableValidationIssueCodes(result.errors)).toEqual(["schema"]);
      for (const error of result.errors) {
        expect(categorizeValidationError(error)).toBe("schema");
      }
    }
  });

  it("detects non-array claims without native Zod-only messages", () => {
    const raw = { ...validModel, claims: null };
    const current = parseCurrent(raw);
    expect(current.ok).toBe(false);
    if (!current.ok) {
      expect(current.errors[0]).toBe("claims must be a non-empty array");
      expect(current.errors.join(" ")).not.toMatch(/Invalid input/i);
    }
  });
});
