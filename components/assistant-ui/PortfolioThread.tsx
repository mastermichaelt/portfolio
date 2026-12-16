"use client";

import { useId } from "react";

import {
  AuiIf,
  ComposerPrimitive,
  ThreadPrimitive,
  useAui,
} from "@assistant-ui/react";

import type { EvaluationDisclosureConfig } from "@/lib/assistant/evaluation/disclosure-copy";

import { AssistantSuggestedQuestions } from "@/components/assistant/AssistantSuggestedQuestions";

import { PortfolioAssistantMessage } from "./PortfolioAssistantMessage";
import { PortfolioComposerFooter } from "./PortfolioComposerFooter";
import { PortfolioComposerSend } from "./PortfolioComposerSend";
import { PortfolioUserMessage } from "./PortfolioUserMessage";

const messageComponents = {
  UserMessage: PortfolioUserMessage,
  AssistantMessage: PortfolioAssistantMessage,
} as const;

export function PortfolioThread({
  evaluationDisclosure,
}: {
  evaluationDisclosure: EvaluationDisclosureConfig;
}) {
  const aui = useAui();
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;

  return (
    <ThreadPrimitive.Root className="assistant-aui-thread">
      <ThreadPrimitive.Empty>
        <header className="assistant-intro">
          <p className="eyebrow">Assistant · grounded answers</p>
          <h1>Ask about Michael&apos;s published work.</h1>
          <p className="lead measure">
            Questions run against the same indexed portfolio corpus used for
            retrieval experiments — answers show claim-level attribution and
            citations when evidence supports them.
          </p>
        </header>
        <AssistantSuggestedQuestions
          disabled={false}
          onSelect={(value) => {
            aui.thread.composer().setText(value);
            aui.thread.composer().send();
          }}
        />
      </ThreadPrimitive.Empty>

      <ThreadPrimitive.Viewport className="assistant-transcript assistant-aui-viewport">
        <ThreadPrimitive.Messages components={messageComponents} />
      </ThreadPrimitive.Viewport>

      <AuiIf condition={(state) => !state.thread.isEmpty}>
        <div className="assistant-transcript-actions">
          <button
            type="button"
            className="btn btn-ghost assistant-clear"
            onClick={() => {
              aui.thread.reset();
            }}
          >
            Clear conversation
          </button>
        </div>
      </AuiIf>

      <ThreadPrimitive.ViewportFooter className="assistant-composer-wrap assistant-aui-composer-footer">
        <ComposerPrimitive.Root className="assistant-form assistant-composer">
          <label className="assistant-form-label" htmlFor={fieldId}>
            Your question
          </label>
          <p id={hintId} className="assistant-form-hint">
            Answers use published portfolio evidence where possible. Personal
            details stay conservative when evidence is thin. Press Enter to
            send; Shift+Enter for a new line.
          </p>
          <ComposerPrimitive.Input
            id={fieldId}
            aria-describedby={hintId}
            className="assistant-input"
            rows={3}
            placeholder="Ask about projects, articles, or how Michael builds with agents…"
          />
          <div className="assistant-form-actions">
            <AuiIf condition={(state) => state.thread.isRunning}>
              <ComposerPrimitive.Cancel className="btn btn-ghost assistant-cancel">
                Cancel
              </ComposerPrimitive.Cancel>
            </AuiIf>
            <PortfolioComposerSend />
          </div>
        </ComposerPrimitive.Root>
        <PortfolioComposerFooter evaluationDisclosure={evaluationDisclosure} />
      </ThreadPrimitive.ViewportFooter>
    </ThreadPrimitive.Root>
  );
}
