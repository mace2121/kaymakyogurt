import { NextResponse } from "next/server";

import { attachCartToCustomer, getCustomerAuthToken } from "@/lib/medusa/customer-auth";

export async function POST(request: Request) {
  const token = await getCustomerAuthToken();

  if (!token) {
    return NextResponse.json({
      ok: false,
      mode: "guest",
    });
  }

  const payload = (await request.json().catch(() => null)) as
    | {
        cartId?: string;
      }
    | null;

  const cartId = payload?.cartId?.trim();

  if (!cartId) {
    return NextResponse.json(
      {
        ok: false,
        message: "Cart id gerekli.",
      },
      { status: 400 },
    );
  }

  const response = await attachCartToCustomer(token, cartId);

  if (!response.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Sepet hesaba bağlanamadı.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
  });
}
