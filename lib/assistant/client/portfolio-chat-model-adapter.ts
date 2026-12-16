import type {
  ChatModelAdapter,
  ChatModelRunOptions,
} from "@assistant-ui/react";

type RunThreadMessage = ChatModelRunOptions["messages"][number];

import type { AssistantGenerateResult } from "@/lib/assistant/client/post-generate";
import { postAssistantGenerate } from "@/lib/assistant/client/post-generate";
import { PORTFOLIO_GROUNDED_METADATA_KEY } from "@/lib/assistant/ui/message-metadata";

export type PortfolioPostGenerate = (
  question: string,
  signal: AbortSignal,
) => Promise<AssistantGenerateResult>;

function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
}

/** Latest user turn text only — prior thread messages are not sent to generate. */
export function extractLatestUserQuestionText(
  messages: readonly RunThreadMessage[],
): string | null {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message?.role !== "user") {
      continue;
    }
    const text = message.content
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("\n")
      .trim();
    if (text) {
      return text;
    }
  }
  return null;
}

export function createPortfolioChatModelAdapter(
  postGenerate: PortfolioPostGenerate = postAssistantGenerate,
): ChatModelAdapter {
  return {
    async run(options: ChatModelRunOptions) {
      throwIfAborted(options.abortSignal);

      const question = extractLatestUserQuestionText(options.messages);
      if (!question) {
        throw new Error("No user question to send.");
      }

      const result = await postGenerate(question, options.abortSignal);
      throwIfAborted(options.abortSignal);

      if (!result.ok) {
        if (result.code === "aborted") {
          throw new DOMException("Aborted", "AbortError");
        }
        throw new Error(result.message);
      }

      return {
        content: [{ type: "text", text: result.answer.answer_text }],
        metadata: {
          custom: {
            [PORTFOLIO_GROUNDED_METADATA_KEY]: {
              answer: result.answer,
              usage: result.usage,
            },
          },
        },
      };
    },
  };
}

export const portfolioChatModelAdapter = createPortfolioChatModelAdapter();
