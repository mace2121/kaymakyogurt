import type { Metadata } from "next";

import { AccountSidebar } from "@/components/account/account-sidebar";
import { getStorefrontAccountSettings } from "@/lib/medusa/account-settings";
import { requireAuthenticatedCustomer } from "@/lib/medusa/customer-auth";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Hesabım",
  description: "Müşteri hesap ve sipariş yönetim alanı.",
  path: "/hesabim",
  noIndex: true,
});

export default async function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAuthenticatedCustomer("/hesabim");
  const settings = await getStorefrontAccountSettings();

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <AccountSidebar settings={settings} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
