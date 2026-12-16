"use client";

import { MessagePrimitive } from "@assistant-ui/react";

export function PortfolioUserMessage() {
  return (
    <MessagePrimitive.Root className="assistant-message assistant-message--user">
      <p className="assistant-message-label">You</p>
      <div className="assistant-message-prose assistant-message-prose--user">
        <MessagePrimitive.Parts />
      </div>
    </MessagePrimitive.Root>
  );
}
