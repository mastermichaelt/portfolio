"use client";

import { useAuiState } from "@assistant-ui/react";

import { AssistantSuggestedQuestions } from "@/components/assistant/AssistantSuggestedQuestions";

export function PortfolioSuggestedQuestions({
  onSelect,
}: {
  onSelect: (question: string) => void;
}) {
  const inFlight = useAuiState((state) => state.thread.isRunning);

  return (
    <AssistantSuggestedQuestions disabled={inFlight} onSelect={onSelect} />
  );
}
