import { NextResponse } from "next/server";

import { getMedusaBackendUrl } from "@/lib/medusa/client";
import { getCustomerAuthToken } from "@/lib/medusa/customer-auth";
import type { StorefrontProductReviewPayload } from "@/lib/medusa/types";

const MEDUSA_PRODUCT_REVIEWS_PATH =
  process.env.MEDUSA_PRODUCT_REVIEWS_PATH ?? "/store/storefront/product-reviews";

const MEDUSA_PUBLISHABLE_KEY =
  process.env.MEDUSA_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as StorefrontProductReviewPayload | null;
  const token = await getCustomerAuthToken();

  if (!payload?.productSlug || typeof payload.rating !== "number" || !payload.body?.trim()) {
    return NextResponse.json(
      {
        message: "Yorum gönderimi için gerekli alanlar eksik.",
      },
      { status: 400 },
    );
  }

  const backendUrl = getMedusaBackendUrl();

  if (!backendUrl) {
    return NextResponse.json(
      {
        mode: "setup",
        message: "Yorum sistemi Medusa tarafında açıldığında gönderim aktif olacak.",
      },
      { status: 501 },
    );
  }

  try {
    const response = await fetch(new URL(MEDUSA_PRODUCT_REVIEWS_PATH, backendUrl), {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(MEDUSA_PUBLISHABLE_KEY
        ? {
            "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
          }
        : {}),
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        data ?? {
          message: "Yorum Medusa tarafına iletilirken bir hata oluştu.",
        },
        { status: response.status },
      );
    }

    return NextResponse.json(
      data ?? {
        message: "Yorumun alındı. Onay sonrasında yayınlanacak.",
      },
    );
  } catch {
    return NextResponse.json(
      {
        message: "Yorum servisine şu an ulaşılamıyor. Lütfen tekrar dene.",
      },
      { status: 502 },
    );
  }
}
