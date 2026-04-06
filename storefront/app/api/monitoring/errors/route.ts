import { NextResponse } from "next/server";

import type { MonitoringErrorPayload } from "@/lib/monitoring";

const MONITORING_ERROR_WEBHOOK_URL = process.env.MONITORING_ERROR_WEBHOOK_URL;

function isValidPayload(payload: Partial<MonitoringErrorPayload>) {
  return Boolean(payload.source && payload.message?.trim());
}

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | Partial<MonitoringErrorPayload>
    | null;

  if (!payload || !isValidPayload(payload)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const normalizedPayload = {
    source: payload.source,
    message: payload.message!.trim(),
    stack: payload.stack,
    digest: payload.digest,
    pathname: payload.pathname,
    metadata: payload.metadata,
    timestamp: new Date().toISOString(),
    userAgent: request.headers.get("user-agent") ?? "",
  };

  console.error("[storefront-monitoring:error]", normalizedPayload);

  if (MONITORING_ERROR_WEBHOOK_URL) {
    try {
      await fetch(MONITORING_ERROR_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(normalizedPayload),
      });
    } catch {
      // swallow monitoring forwarding failures
    }
  }

  return NextResponse.json({ ok: true });
}
