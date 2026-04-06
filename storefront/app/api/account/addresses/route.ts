import { NextResponse } from "next/server";

import {
  createAuthenticatedCustomerAddress,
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
        label?: string;
        firstName?: string;
        lastName?: string;
        company?: string;
        phone?: string;
        address1?: string;
        address2?: string;
        city?: string;
        province?: string;
        postalCode?: string;
        countryCode?: string;
        isDefaultShipping?: boolean;
        isDefaultBilling?: boolean;
      }
    | null;

  if (
    !payload?.firstName?.trim() ||
    !payload?.lastName?.trim() ||
    !payload?.address1?.trim() ||
    !payload?.city?.trim()
  ) {
    return NextResponse.json(
      {
        ok: false,
        message: "Adres için gerekli alanları doldurun.",
      },
      { status: 400 },
    );
  }

  const response = await createAuthenticatedCustomerAddress(token, {
    label: payload.label?.trim(),
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    company: payload.company?.trim(),
    phone: payload.phone?.trim(),
    address1: payload.address1.trim(),
    address2: payload.address2?.trim(),
    city: payload.city.trim(),
    province: payload.province?.trim(),
    postalCode: payload.postalCode?.trim(),
    countryCode: payload.countryCode?.trim() || "tr",
    isDefaultShipping: Boolean(payload.isDefaultShipping),
    isDefaultBilling: Boolean(payload.isDefaultBilling),
  });

  if (!response.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Adres kaydedilemedi.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    addresses: response.addresses,
  });
}
