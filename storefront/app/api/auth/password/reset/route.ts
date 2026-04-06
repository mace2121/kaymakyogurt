import { NextResponse } from "next/server";

import { resetCustomerPassword } from "@/lib/medusa/customer-auth";

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | {
        token?: string;
        password?: string;
      }
    | null;

  const token = payload?.token?.trim();
  const password = payload?.password?.trim();

  if (!token || !password) {
    return NextResponse.json(
      {
        ok: false,
        message: "Token ve yeni sifre zorunludur.",
      },
      { status: 400 },
    );
  }

  const response = await resetCustomerPassword(token, password);

  if (!response.ok || !response.data?.success) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Şifre güncellenemedi. Bağlantı geçersiz olabilir.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Şifre güncellendi. Giriş yapabilirsin.",
  });
}
