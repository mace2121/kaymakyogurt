import { NextResponse } from "next/server";

import {
  attachCartToCustomer,
  getCustomerAuthCookieConfig,
  registerCustomer,
} from "@/lib/medusa/customer-auth";

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | {
        firstName?: string;
        lastName?: string;
        phone?: string;
        email?: string;
        password?: string;
        cartId?: string;
      }
    | null;

  const firstName = payload?.firstName?.trim();
  const lastName = payload?.lastName?.trim();
  const email = payload?.email?.trim().toLowerCase();
  const password = payload?.password?.trim();
  const phone = payload?.phone?.trim();

  if (!firstName || !lastName || !email || !password) {
    return NextResponse.json(
      {
        ok: false,
        message: "Lütfen zorunlu alanları doldurun.",
      },
      { status: 400 },
    );
  }

  const response = await registerCustomer({
    firstName,
    lastName,
    phone,
    email,
    password,
  });
  const token = response.data?.token;

  if (!response.ok || !token) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Kayıt oluşturulamadı. Lütfen tekrar deneyin.",
      },
      { status: response.status || 400 },
    );
  }

  if (payload?.cartId?.trim()) {
    await attachCartToCustomer(token, payload.cartId.trim());
  }

  const nextResponse = NextResponse.json({
    ok: true,
  });

  nextResponse.cookies.set(getCustomerAuthCookieConfig(token));

  return nextResponse;
}
