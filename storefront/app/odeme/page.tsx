import type { Metadata } from "next";

import { CheckoutContent } from "@/components/cart/checkout-content";
import { getStorefrontCheckoutDisplaySettings } from "@/lib/medusa/checkout-display-settings";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { getCurrentCustomer } from "@/lib/medusa/customer-auth";
import { getStorefrontIyzicoPublicSettings } from "@/lib/medusa/iyzico-settings";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Ödeme",
  description: "Teslimat ve ödeme adımlarını tamamla.",
  path: "/odeme",
  noIndex: true,
});

export default async function CheckoutPage() {
  const [customer, contentPage, checkoutDisplaySettings, iyzicoSettings] = await Promise.all([
    getCurrentCustomer(),
    getStorefrontContentPage("odeme"),
    getStorefrontCheckoutDisplaySettings(),
    getStorefrontIyzicoPublicSettings(),
  ]);

  return (
    <CheckoutContent
      checkoutDisplaySettings={checkoutDisplaySettings}
      contentPage={contentPage}
      initialCustomer={customer}
      iyzicoSettings={iyzicoSettings}
    />
  );
}
