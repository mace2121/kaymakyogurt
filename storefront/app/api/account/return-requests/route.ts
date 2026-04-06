import { NextResponse } from "next/server";

import {
  createAuthenticatedCustomerReturnRequest,
  getCustomerAuthToken,
} from "@/lib/medusa/customer-auth";

export async function POST(request: Request) {
  const token = await getCustomerAuthToken();

  if (!token) {
    return NextResponse.json(
      {
        ok: false,
        message: "Oturum bulunamadı.",
      },
      { status: 401 },
    );
  }

  const payload = (await request.json().catch(() => null)) as
    | {
        type?: string;
        subject?: string;
        message?: string;
        orderId?: string;
      }
    | null;

  if (!payload?.type?.trim() || !payload?.subject?.trim() || !payload?.message?.trim()) {
    return NextResponse.json(
      {
        ok: false,
        message: "Talep için gerekli alanları doldurun.",
      },
      { status: 400 },
    );
  }

  const response = await createAuthenticatedCustomerReturnRequest(token, {
    type: payload.type.trim(),
    subject: payload.subject.trim(),
    message: payload.message.trim(),
    orderId: payload.orderId?.trim() || undefined,
  });

  if (!response.ok || !response.request) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Talep kaydedilemedi.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    request: response.request,
    message: response.message ?? "Talebiniz alındı.",
  });
}
