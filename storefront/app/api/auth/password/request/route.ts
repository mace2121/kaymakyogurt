import { NextResponse } from "next/server";

import { requestCustomerPasswordReset } from "@/lib/medusa/customer-auth";

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as
    | {
        email?: string;
      }
    | null;

  const email = payload?.email?.trim().toLowerCase();

  if (!email) {
    return NextResponse.json(
      {
        ok: false,
        message: "E-posta zorunludur.",
      },
      { status: 400 },
    );
  }

  const response = await requestCustomerPasswordReset(email);

  if (!response.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Şifre sıfırlama bağlantısı oluşturulamadı.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    previewUrl: response.data?.previewUrl,
    message: "E-posta kayıtlıysa sıfırlama akışı başlatıldı.",
  });
}
