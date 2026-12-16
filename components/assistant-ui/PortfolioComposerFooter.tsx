"use client";

import Link from "next/link";
import { useId } from "react";

import type { EvaluationDisclosureConfig } from "@/lib/assistant/evaluation/disclosure-copy";
import { resolveEvaluationDisclosurePresentation } from "@/lib/assistant/evaluation/disclosure-copy";

const STATELESS_DISCLAIMER =
  "Each question is answered independently from published sources. Earlier messages in this view are not sent to the model.";
const SUBJECT_HINT =
  "For follow-ups, name the subject in your question (for example the project or topic).";

export function PortfolioComposerFooter({
  evaluationDisclosure,
}: {
  evaluationDisclosure: EvaluationDisclosureConfig;
}) {
  const statelessId = useId();
  const evaluationPresentation =
    resolveEvaluationDisclosurePresentation(evaluationDisclosure);

  return (
    <div id={statelessId} className="assistant-stateless-hints">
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
      <p>{SUBJECT_HINT}</p>
    </div>
  );
}
