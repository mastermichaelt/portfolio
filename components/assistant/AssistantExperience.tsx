"use client";

import { AssistantRuntimeProvider, useLocalRuntime } from "@assistant-ui/react";

import { portfolioChatModelAdapter } from "@/lib/assistant/client/portfolio-chat-model-adapter";
import type { EvaluationDisclosureConfig } from "@/lib/assistant/evaluation/disclosure-copy";

import { PortfolioThread } from "@/components/assistant-ui/PortfolioThread";

export function AssistantExperience({
  evaluationDisclosure,
}: {
  evaluationDisclosure: EvaluationDisclosureConfig;
}) {
  const runtime = useLocalRuntime(portfolioChatModelAdapter);

  return (
    <div className="assistant-conversation fade-in">
      <AssistantRuntimeProvider runtime={runtime}>
        <PortfolioThread evaluationDisclosure={evaluationDisclosure} />
      </AssistantRuntimeProvider>
    </div>
  );
}
