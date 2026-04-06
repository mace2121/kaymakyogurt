export type MonitoringErrorPayload = {
  source: "runtime" | "route" | "global";
  message: string;
  stack?: string;
  digest?: string;
  pathname?: string;
  metadata?: Record<string, unknown>;
};

export type MonitoringAnalyticsPayload = {
  event: "page_view";
  pathname: string;
  search?: string;
  title?: string;
  referrer?: string;
};

async function postJson(path: string, payload: unknown) {
  try {
    await fetch(path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Monitoring should never block the user flow.
  }
}

export function isInternalAnalyticsEnabled() {
  return process.env.NEXT_PUBLIC_ENABLE_INTERNAL_ANALYTICS === "true";
}

export function getGoogleAnalyticsId() {
  return process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
}

export async function reportClientError(payload: MonitoringErrorPayload) {
  return postJson("/api/monitoring/errors", payload);
}

export async function reportPageView(payload: MonitoringAnalyticsPayload) {
  return postJson("/api/monitoring/analytics", payload);
}
