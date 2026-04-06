import { getStorefrontHeaderSettings } from "@/lib/medusa/storefront-settings";

import { SiteMobileBottomNavClient } from "./site-mobile-bottom-nav-client";

export async function SiteMobileBottomNav() {
  const settings = await getStorefrontHeaderSettings();

  return <SiteMobileBottomNavClient items={settings.mobileBottomNav} />;
}
