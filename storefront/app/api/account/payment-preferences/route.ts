import { NextResponse } from "next/server";

import {
  getCustomerAuthToken,
  updateAuthenticatedCustomerPaymentPreferences,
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
        preferredProviderId?: string;
        billingAddressId?: string;
      }
    | null;

  const response = await updateAuthenticatedCustomerPaymentPreferences(token, {
    preferredProviderId: payload?.preferredProviderId?.trim() || undefined,
    billingAddressId: payload?.billingAddressId?.trim() || undefined,
  });

  if (!response.ok || !response.customer) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Ödeme tercihleri güncellenemedi.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    customer: response.customer,
  });
}
