import { getStorefrontContentPage } from "@/lib/medusa/content-pages";

import { CartSheet } from "./cart-sheet";

export async function CartSheetShell() {
  const contentPage = await getStorefrontContentPage("sidebar-sepet");

  return <CartSheet contentPage={contentPage} />;
}
