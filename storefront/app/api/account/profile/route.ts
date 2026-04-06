import { NextResponse } from "next/server";

import {
  getCustomerAuthToken,
  updateAuthenticatedCustomerProfile,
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
        firstName?: string;
        lastName?: string;
        phone?: string;
        companyName?: string;
      }
    | null;

  const response = await updateAuthenticatedCustomerProfile(token, {
    firstName: payload?.firstName?.trim(),
    lastName: payload?.lastName?.trim(),
    phone: payload?.phone?.trim(),
    companyName: payload?.companyName?.trim(),
  });

  if (!response.ok || !response.customer) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Profil bilgileri güncellenemedi.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    customer: response.customer,
  });
}
