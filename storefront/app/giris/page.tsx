import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/account/auth-form";
import { getStorefrontAuthSettings } from "@/lib/medusa/auth-settings";
import { getCurrentCustomer } from "@/lib/medusa/customer-auth";
import { buildMetadata } from "@/lib/seo";

type LoginPageProps = {
  searchParams: Promise<{
    returnTo?: string;
    mode?: string;
  }>;
};

export const metadata: Metadata = buildMetadata({
  title: "Giriş yap",
  description: "Müşteri hesabına giriş yap veya yeni hesap oluştur.",
  path: "/giris",
  noIndex: true,
});

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { returnTo, mode } = await searchParams;
  const safeReturnTo = returnTo?.startsWith("/") ? returnTo : "/";
  const [currentCustomer, authSettings] = await Promise.all([
    getCurrentCustomer(),
    getStorefrontAuthSettings(),
  ]);

  if (currentCustomer) {
    redirect(safeReturnTo);
  }

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-10">
      <AuthForm
        defaultMode={mode === "register" ? "register" : "login"}
        returnTo={safeReturnTo}
        socialButtons={authSettings.socialButtons}
      />
    </div>
  );
}
