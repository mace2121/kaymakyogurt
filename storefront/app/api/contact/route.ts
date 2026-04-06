import { NextResponse } from "next/server";

import type { StorefrontContactRequestPayload } from "@/lib/medusa/types";

const MEDUSA_BACKEND_URL =
  process.env.MEDUSA_BACKEND_URL ?? process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
const MEDUSA_PUBLISHABLE_KEY =
  process.env.MEDUSA_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;
const MEDUSA_CONTACT_REQUESTS_PATH =
  process.env.MEDUSA_CONTACT_REQUESTS_PATH ?? "/store/contact-requests";

function isValidPayload(payload: Partial<StorefrontContactRequestPayload>) {
  return Boolean(
    payload.name?.trim() &&
      payload.phone?.trim() &&
      payload.email?.trim() &&
      payload.subject?.trim() &&
      payload.message?.trim(),
  );
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Partial<StorefrontContactRequestPayload>;

  if (!isValidPayload(payload)) {
    return NextResponse.json(
      {
        ok: false,
        message: "Lütfen zorunlu alanları doldurun.",
      },
      { status: 400 },
    );
  }

  if (!MEDUSA_BACKEND_URL) {
    return NextResponse.json({
      ok: true,
      mode: "setup",
    });
  }

  const normalizedPayload: StorefrontContactRequestPayload = {
    name: payload.name!.trim(),
    phone: payload.phone!.trim(),
    email: payload.email!.trim(),
    subject: payload.subject!.trim(),
    orderNumber: payload.orderNumber?.trim(),
    message: payload.message!.trim(),
    source: "storefront-contact-page",
  };

  const requestUrl = new URL(MEDUSA_CONTACT_REQUESTS_PATH, MEDUSA_BACKEND_URL).toString();
  const response = await fetch(requestUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(MEDUSA_PUBLISHABLE_KEY
        ? {
            "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
          }
        : {}),
    },
    body: JSON.stringify({
      ...normalizedPayload,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: "Mesaj gönderilemedi. Lütfen tekrar deneyin.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    mode: "medusa",
  });
}
