import { NextResponse } from "next/server";

import {
  attachCartToCustomer,
  getCustomerAuthCookieConfig,
  loginCustomer,
} from "@/lib/medusa/customer-auth";

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | {
        email?: string;
        password?: string;
        cartId?: string;
      }
    | null;

  const email = payload?.email?.trim().toLowerCase();
  const password = payload?.password?.trim();

  if (!email || !password) {
    return NextResponse.json(
      {
        ok: false,
        message: "E-posta ve şifre zorunludur.",
      },
      { status: 400 },
    );
  }

  const response = await loginCustomer(email, password);
  const token = response.data?.token;

  if (!response.ok || !token) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Giriş yapılamadı. Bilgilerini kontrol et.",
      },
      { status: response.status || 401 },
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
