import { getCurrentCustomer } from "@/lib/medusa/customer-auth";
import { getStorefrontHeaderSettings } from "@/lib/medusa/storefront-settings";

import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  const [settings, customer] = await Promise.all([
    getStorefrontHeaderSettings(),
    getCurrentCustomer(),
  ]);

  return <SiteHeaderClient initialCustomer={customer} settings={settings} />;
}
