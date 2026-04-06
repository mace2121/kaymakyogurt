import { NextResponse } from "next/server";

import {
  deleteAuthenticatedCustomerAddress,
  getCustomerAuthToken,
  updateAuthenticatedCustomerAddress,
} from "@/lib/medusa/customer-auth";

type RouteContext = {
  params: Promise<{
    addressId: string;
  }>;
};

export async function DELETE(_: Request, context: RouteContext) {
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

  const { addressId } = await context.params;

  if (!addressId) {
    return NextResponse.json(
      {
        ok: false,
        message: "Adres seçilemedi.",
      },
      { status: 400 },
    );
  }

  const response = await deleteAuthenticatedCustomerAddress(token, addressId);

  if (!response.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: response.message ?? "Adres silinemedi.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    addresses: response.addresses,
  });
}

export async function PUT(request: Request, context: RouteContext) {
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

  const { addressId } = await context.params;

  if (!addressId) {
    return NextResponse.json(
      {
        ok: false,
        message: "Adres seçilemedi.",
      },
      { status: 400 },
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

  const response = await updateAuthenticatedCustomerAddress(token, addressId, {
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
        message: response.message ?? "Adres güncellenemedi.",
      },
      { status: response.status || 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    addresses: response.addresses,
  });
}
