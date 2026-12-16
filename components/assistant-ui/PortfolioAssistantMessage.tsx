"use client";

import { useEffect, useRef } from "react";

import { AuiIf, MessagePrimitive, useAuiState } from "@assistant-ui/react";

import { abstentionMessage } from "@/lib/assistant/ui/attribution-copy";
import { readPortfolioGroundedMetadata } from "@/lib/assistant/ui/message-metadata";

import { AssistantMessageBody } from "@/components/assistant/AssistantMessageBody";
import { AssistantUsageFooter } from "@/components/assistant/AssistantUsageFooter";

function extractAssistantMessageText(
  content: readonly { type: string; text?: string }[] | undefined,
): string {
  if (!content) {
    return "";
  }
  return content
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

function PortfolioAssistantMessageSuccess({
  payload,
}: {
  payload: NonNullable<ReturnType<typeof readPortfolioGroundedMetadata>>;
}) {
  const focusRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useAuiState(
    (state) =>
      state.message.isLast && state.message.status?.type === "complete",
  );

  useEffect(() => {
    if (shouldFocus) {
      focusRef.current?.focus();
    }
  }, [shouldFocus]);

  const { answer, usage } = payload;

  return (
    <div
      ref={focusRef}
      tabIndex={-1}
      className="assistant-answer-focus"
      aria-live="polite"
    >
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
    </div>
  );
}

function PortfolioAssistantMessageComplete() {
  const payload = useAuiState((state) =>
    readPortfolioGroundedMetadata(state.message.metadata?.custom),
  );
  const fallbackText = useAuiState((state) =>
    extractAssistantMessageText(state.message.content),
  );

  if (payload) {
    return <PortfolioAssistantMessageSuccess payload={payload} />;
  }

  if (fallbackText) {
    return (
      <div
        className="assistant-callout assistant-callout--abstain"
        role="status"
      >
        <p className="assistant-callout-title">Limited attribution</p>
        <p>
          Citation details could not be loaded for this answer. The response
          text is shown below — try again if something looks wrong.
        </p>
        <p>{fallbackText}</p>
      </div>
    );
  }

  return (
    <div className="assistant-callout assistant-callout--error" role="alert">
      <p className="assistant-callout-title">Something went wrong</p>
      <p>The assistant response could not be displayed. Please try again.</p>
    </div>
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

  // role="alert" matches assistant-ui native error surfacing; no extra focus move.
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
        <PortfolioAssistantMessageComplete />
      </AuiIf>
    </MessagePrimitive.Root>
  );
}
