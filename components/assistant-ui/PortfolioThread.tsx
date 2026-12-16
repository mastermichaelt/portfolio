"use client";

import { useId } from "react";

import {
  AuiIf,
  ComposerPrimitive,
  ThreadPrimitive,
  useAui,
} from "@assistant-ui/react";

import type { EvaluationDisclosureConfig } from "@/lib/assistant/evaluation/disclosure-copy";

import { PortfolioAssistantMessage } from "./PortfolioAssistantMessage";
import { PortfolioSuggestedQuestions } from "./PortfolioSuggestedQuestions";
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
  const footerId = useId();

  return (
    <ThreadPrimitive.Root className="assistant-aui-thread">
      <header className="assistant-toolbar">
        <p className="assistant-toolbar-title">Grounded assistant</p>
        <AuiIf condition={(state) => !state.thread.isEmpty}>
          <button
            type="button"
            className="btn btn-ghost assistant-clear"
            onClick={() => {
              aui.thread.reset();
            }}
          >
            Clear conversation
          </button>
        </AuiIf>
      </header>

      <ThreadPrimitive.Empty>
        <div className="assistant-welcome">
          <h1 className="assistant-welcome-heading">
            Ask about Michael&apos;s published work
          </h1>
          <p className="assistant-welcome-lead">
            Answers cite portfolio evidence when it supports them.
          </p>
        </div>
        <PortfolioSuggestedQuestions
          onSelect={(value) => {
            aui.thread.composer().setText(value);
            aui.thread.composer().send();
          }}
        />
      </ThreadPrimitive.Empty>

      <ThreadPrimitive.Viewport
        className="assistant-aui-viewport"
        aria-label="Conversation"
      >
        <ThreadPrimitive.Messages components={messageComponents} />
      </ThreadPrimitive.Viewport>

      <div className="assistant-composer-dock">
        <ComposerPrimitive.Root className="assistant-composer">
          <label className="sr-only" htmlFor={fieldId}>
            Your question
          </label>
          <div className="assistant-composer-row">
            <ComposerPrimitive.Input
              id={fieldId}
              aria-describedby={footerId}
              className="assistant-composer-input"
              minRows={1}
              maxRows={6}
              autoFocus={false}
              unstable_focusOnRunStart={false}
              unstable_focusOnScrollToBottom={false}
              placeholder="Ask about published work…"
            />
            <div className="assistant-composer-actions">
              <AuiIf condition={(state) => state.thread.isRunning}>
                <ComposerPrimitive.Cancel className="btn btn-ghost assistant-cancel">
                  Cancel
                </ComposerPrimitive.Cancel>
              </AuiIf>
              <AuiIf condition={(state) => !state.thread.isRunning}>
                <PortfolioComposerSend />
              </AuiIf>
            </div>
          </div>
          <PortfolioComposerFooter
            id={footerId}
            evaluationDisclosure={evaluationDisclosure}
          />
        </ComposerPrimitive.Root>
      </div>
    </ThreadPrimitive.Root>
  );
}
