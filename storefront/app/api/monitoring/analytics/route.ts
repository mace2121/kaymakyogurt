import { NextResponse } from "next/server";

import type { MonitoringAnalyticsPayload } from "@/lib/monitoring";

const MONITORING_ANALYTICS_WEBHOOK_URL =
  process.env.MONITORING_ANALYTICS_WEBHOOK_URL;

function isValidPayload(payload: Partial<MonitoringAnalyticsPayload>) {
  return payload.event === "page_view" && Boolean(payload.pathname?.trim());
}

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | Partial<MonitoringAnalyticsPayload>
    | null;

  if (!payload || !isValidPayload(payload)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const normalizedPayload = {
    event: payload.event,
    pathname: payload.pathname!.trim(),
    search: payload.search ?? "",
    title: payload.title ?? "",
    referrer: payload.referrer ?? "",
    timestamp: new Date().toISOString(),
    userAgent: request.headers.get("user-agent") ?? "",
  };

  console.info("[storefront-monitoring:analytics]", normalizedPayload);

  if (MONITORING_ANALYTICS_WEBHOOK_URL) {
    try {
      await fetch(MONITORING_ANALYTICS_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(normalizedPayload),
      });
    } catch {
      // swallow analytics forwarding failures
    }
  }

  return NextResponse.json({ ok: true });
}
