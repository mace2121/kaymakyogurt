import { NextResponse } from "next/server";

import {
  getCustomerAuthToken,
  updateAuthenticatedCustomerOrderPaymentSummary,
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
        orderId?: string;
        providerLabel?: string;
        maskedCardNumber?: string;
        cardHolderName?: string;
        cardAssociation?: string;
      }
    | null;

  if (!payload?.orderId?.trim()) {
    return NextResponse.json(
      {
        ok: false,
        message: "Sipariş bulunamadı.",
      },
      { status: 400 },
    );
  }

  const response = await updateAuthenticatedCustomerOrderPaymentSummary(token, payload.orderId.trim(), {
    providerLabel: payload.providerLabel?.trim(),
    maskedCardNumber: payload.maskedCardNumber?.trim(),
    cardHolderName: payload.cardHolderName?.trim(),
    cardAssociation: payload.cardAssociation?.trim(),
  });

  if (!response.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Ödeme özeti kaydedilemedi.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
  });
}
