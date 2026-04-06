import { NextResponse } from "next/server";

import { getCustomerAuthCookieConfig } from "@/lib/medusa/customer-auth";

export async function POST() {
  const response = NextResponse.json({
    ok: true,
  });

  response.cookies.set(getCustomerAuthCookieConfig("", 0));

  return response;
}
