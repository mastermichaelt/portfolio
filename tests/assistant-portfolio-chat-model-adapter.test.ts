import { describe, expect, it, vi } from "vitest";

import type { ChatModelRunOptions } from "@assistant-ui/react";

import { parseAssistantGenerateSuccessBody } from "@/lib/assistant/client/post-generate";
import type { PortfolioPostGenerate } from "@/lib/assistant/client/portfolio-chat-model-adapter";
import {
  createPortfolioChatModelAdapter,
  extractLatestUserQuestionText,
} from "@/lib/assistant/client/portfolio-chat-model-adapter";

function successBody() {
  const body = parseAssistantGenerateSuccessBody({
    answer: {
      claims: [
        {
          text: "Grounded claim.",
          attribution: "evidence_supported",
        },
      ],
      answer_text: "Grounded claim.",
      citations: [],
      support_level: "full",
      abstained: false,
    },
  });
  if (!body) {
    throw new Error("fixture");
  }
  return body;
}

function userMessage(text: string) {
  return {
    role: "user" as const,
    content: [{ type: "text" as const, text }],
  };
}

function assistantMessage(text: string) {
  return {
    role: "assistant" as const,
    content: [{ type: "text" as const, text }],
    status: { type: "complete" as const, reason: "stop" as const },
  };
}

function runOptions(
  messages: Array<
    ReturnType<typeof userMessage> | ReturnType<typeof assistantMessage>
  >,
  abortController = new AbortController(),
): ChatModelRunOptions {
  const threadMessages = messages as unknown as ChatModelRunOptions["messages"];
  const last = threadMessages.at(-1);
  return {
    messages: threadMessages,
    runConfig: {},
    abortSignal: abortController.signal,
    context: {},
    unstable_getMessage: () => {
      if (!last) {
        throw new Error("no message");
      }
      return last;
    },
  };
}

describe("extractLatestUserQuestionText", () => {
  it("returns only the latest user message when the thread has history", () => {
    const messages = [
      userMessage("First question"),
      assistantMessage("First answer"),
      userMessage("Second question"),
    ] as unknown as ChatModelRunOptions["messages"];

    expect(extractLatestUserQuestionText(messages)).toBe("Second question");
  });
});

describe("createPortfolioChatModelAdapter", () => {
  it("posts only the latest user question when the thread has history", async () => {
    const postGenerate = vi.fn<PortfolioPostGenerate>(async () => ({
      ok: true,
      answer: successBody().answer,
      usage: successBody().usage,
    }));
    const adapter = createPortfolioChatModelAdapter(postGenerate);

    await adapter.run(
      runOptions([
        userMessage("Earlier turn"),
        assistantMessage("Earlier answer"),
        userMessage("Current turn"),
      ]),
    );

    expect(postGenerate).toHaveBeenCalledTimes(1);
    expect(postGenerate).toHaveBeenCalledWith(
      "Current turn",
      expect.any(AbortSignal),
    );
  });

  it("forwards abortSignal to postAssistantGenerate", async () => {
    const controller = new AbortController();
    let capturedSignal: AbortSignal | undefined;
    const postGenerate = vi.fn<PortfolioPostGenerate>(
      async (_question, signal) => {
        capturedSignal = signal;
        controller.abort();
        return {
          ok: false,
          status: 0,
          code: "aborted",
          message: "Request cancelled.",
        };
      },
    );
    const adapter = createPortfolioChatModelAdapter(postGenerate);

    await expect(
      adapter.run(runOptions([userMessage("Hi")], controller)),
    ).rejects.toMatchObject({ name: "AbortError" });

    expect(capturedSignal).toBe(controller.signal);
  });

  it("surfaces generate failures as adapter errors without grounded metadata", async () => {
    const postGenerate = vi.fn<PortfolioPostGenerate>(async () => ({
      ok: false,
      status: 500,
      code: "unknown_error",
      message: "The assistant could not complete your request.",
    }));
    const adapter = createPortfolioChatModelAdapter(postGenerate);

    await expect(adapter.run(runOptions([userMessage("Hi")]))).rejects.toThrow(
      "The assistant could not complete your request.",
    );
  });

  it("does not call postGenerate when the signal is already aborted", async () => {
    const postGenerate = vi.fn<PortfolioPostGenerate>(async () => ({
      ok: true,
      answer: successBody().answer,
    }));
    const controller = new AbortController();
    controller.abort();
    const adapter = createPortfolioChatModelAdapter(postGenerate);

    await expect(
      adapter.run(runOptions([userMessage("Hi")], controller)),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(postGenerate).not.toHaveBeenCalled();
  });

  it("stores grounded answer metadata on success", async () => {
    const body = successBody();
    const postGenerate = vi.fn<PortfolioPostGenerate>(async () => ({
      ok: true,
      answer: body.answer,
      usage: body.usage,
    }));
    const adapter = createPortfolioChatModelAdapter(postGenerate);

    const result = await adapter.run(runOptions([userMessage("Hi")]));
    if (!(result && "content" in result)) {
      throw new Error("expected synchronous adapter result");
    }

    expect(result.content?.[0]).toMatchObject({
      type: "text",
      text: "Grounded claim.",
    });
    expect(result.metadata?.custom).toMatchObject({
      portfolioGrounded: {
        answer: body.answer,
      },
    });
  });
});
