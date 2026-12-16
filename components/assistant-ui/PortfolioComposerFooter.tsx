"use client";

import Link from "next/link";

import type { EvaluationDisclosureConfig } from "@/lib/assistant/evaluation/disclosure-copy";
import { resolveEvaluationDisclosurePresentation } from "@/lib/assistant/evaluation/disclosure-copy";

const STATELESS_DISCLAIMER =
  "Each question is answered on its own — earlier messages here are not sent to the model. Name the topic in follow-ups.";

export function PortfolioComposerFooter({
  id,
  evaluationDisclosure,
}: {
  id: string;
  evaluationDisclosure: EvaluationDisclosureConfig;
}) {
  const evaluationPresentation =
    resolveEvaluationDisclosurePresentation(evaluationDisclosure);

  return (
    <div id={id} className="assistant-disclosures">
      <p>{STATELESS_DISCLAIMER}</p>
      {evaluationPresentation.kind === "link" ? (
        <p>
          {evaluationPresentation.lead}
          <Link href={evaluationPresentation.linkHref}>
            {evaluationPresentation.linkLabel}
          </Link>
          {evaluationPresentation.trail}
        </p>
      ) : (
        <p>{evaluationPresentation.text}</p>
      )}
    </div>
  );
}
