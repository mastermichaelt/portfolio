import { ASSISTANT_PUBLIC_DISABLED_MESSAGE } from "@/lib/assistant/api/config";

export function AssistantMaintenanceView() {
  return (
    <div className="assistant-conversation assistant-conversation--maintenance fade-in">
      <div className="assistant-maintenance">
        <h1 className="assistant-welcome-heading">Temporarily unavailable</h1>
        <p className="assistant-welcome-lead">
          {ASSISTANT_PUBLIC_DISABLED_MESSAGE}
        </p>
      </div>
    </div>
  );
}
