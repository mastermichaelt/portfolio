import posthog from "posthog-js";

import { resolveAnalyticsEnvironment } from "@/lib/analyticsEnvironment";

type CaptureProps = Record<string, string | number | boolean>;

let siteLandingCaptured = false;

function projectToken(): string | undefined {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  return token || undefined;
}

function isAnalyticsConfigured(): boolean {
  return Boolean(projectToken());
}

function trackSiteLanding(): void {
  if (
    !isAnalyticsConfigured() ||
    siteLandingCaptured ||
    typeof window === "undefined"
  ) {
    return;
  }

  siteLandingCaptured = true;
  const params = new URLSearchParams(window.location.search);
  const props: CaptureProps = {};
  const utmSource = params.get("utm_source");
  const utmMedium = params.get("utm_medium");
  const utmCampaign = params.get("utm_campaign");
  const utmContent = params.get("utm_content");
  if (utmSource) props.utm_source = utmSource;
  if (utmMedium) props.utm_medium = utmMedium;
  if (utmCampaign) props.utm_campaign = utmCampaign;
  if (utmContent) props.utm_content = utmContent;
  captureEvent(
    "site_landing",
    Object.keys(props).length > 0 ? props : undefined,
  );
}

/**
 * Initialize PostHog when a public project token is present.
 * No-ops when unset so local/CI stay quiet without secrets.
 */
export function initPosthog(): void {
  const token = projectToken();
  if (!token) return;

  const apiHost =
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com";
  const analyticsEnvironment = resolveAnalyticsEnvironment();

  posthog.init(token, {
    api_host: apiHost,
    defaults: "2026-05-30",
    autocapture: false,
    disable_session_recording: true,
  });
  posthog.register({ analytics_environment: analyticsEnvironment });
  trackSiteLanding();
}

/** Capture a custom event when PostHog is configured; otherwise a safe no-op. */
export function captureEvent(event: string, properties?: CaptureProps): void {
  if (!isAnalyticsConfigured()) return;
  posthog.capture(event, properties);
}
