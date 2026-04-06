import { NextResponse } from "next/server";

import { getStorefrontAuthSettings } from "@/lib/medusa/auth-settings";

export async function GET(request: Request) {
  const settings = await getStorefrontAuthSettings();
  const googleButton = settings.socialButtons.find((button) => button.provider === "google");

  if (!googleButton?.enabled || !googleButton.href || googleButton.href === "/api/auth/google") {
    return NextResponse.redirect(new URL("/giris?mode=login", request.url));
  }

  try {
    return NextResponse.redirect(new URL(googleButton.href, request.url));
  } catch {
    return NextResponse.redirect(new URL("/giris?mode=login", request.url));
  }
}
