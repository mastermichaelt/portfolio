"use client";

import { AuiIf, MessagePrimitive, useAuiState } from "@assistant-ui/react";

import { abstentionMessage } from "@/lib/assistant/ui/attribution-copy";
import { readPortfolioGroundedMetadata } from "@/lib/assistant/ui/message-metadata";

import { AssistantMessageBody } from "@/components/assistant/AssistantMessageBody";
import { AssistantUsageFooter } from "@/components/assistant/AssistantUsageFooter";

function PortfolioAssistantMessageSuccess() {
  const payload = useAuiState((state) =>
    readPortfolioGroundedMetadata(state.message.metadata?.custom),
  );

  if (!payload) {
    return null;
  }

  const { answer, usage } = payload;

  return (
    <>
      {answer.abstained ? (
        <div
          className="assistant-callout assistant-callout--abstain"
          role="status"
        >
          <p className="assistant-callout-title">Limited answer</p>
          <p>{abstentionMessage(answer.abstention_reason)}</p>
        </div>
      ) : null}
      <AssistantMessageBody claims={answer.claims} />
      <AssistantUsageFooter usage={usage} />
    </>
  );
}

function PortfolioAssistantMessageError() {
  const errorMessage = useAuiState((state) => {
    const status = state.message.status;
    if (status?.type !== "incomplete" || status.reason !== "error") {
      return undefined;
    }
    const error = status.error;
    if (typeof error === "string") {
      return error;
    }
    if (
      error &&
      typeof error === "object" &&
      "message" in error &&
      typeof error.message === "string"
    ) {
      return error.message;
    }
    return "Please try again.";
  });

  if (!errorMessage) {
    return null;
  }

  return (
    <div className="assistant-callout assistant-callout--error" role="alert">
      <p className="assistant-callout-title">Something went wrong</p>
      <p>{errorMessage}</p>
    </div>
  );
}

export function PortfolioAssistantMessage() {
  return (
    <MessagePrimitive.Root className="assistant-message assistant-message--assistant">
      <p className="assistant-message-label">Assistant</p>

      <AuiIf condition={(state) => state.message.status?.type === "running"}>
        <p
          className="assistant-message-status"
          aria-live="polite"
          role="status"
        >
          <span className="assistant-spinner" aria-hidden="true" />
          Searching evidence and drafting an answer…
        </p>
      </AuiIf>

      <PortfolioAssistantMessageError />

      <AuiIf condition={(state) => state.message.status?.type === "complete"}>
        <PortfolioAssistantMessageSuccess />
      </AuiIf>
    </MessagePrimitive.Root>
  );
}
