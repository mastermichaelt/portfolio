"use client";

import { ComposerPrimitive, useAuiState } from "@assistant-ui/react";

export function PortfolioComposerSend() {
  const running = useAuiState((state) => state.thread.isRunning);

  return (
    <ComposerPrimitive.Send className="btn btn-primary assistant-submit">
      {running ? "Thinking…" : "Send"}
    </ComposerPrimitive.Send>
  );
}
