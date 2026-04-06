import { AccountOrdersManager } from "@/components/account/account-orders-manager";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { getCurrentCustomerOrders, requireAuthenticatedCustomer } from "@/lib/medusa/customer-auth";

export default async function AccountOrdersPage() {
  await requireAuthenticatedCustomer("/hesabim/siparisler");

  const [orders, page] = await Promise.all([
    getCurrentCustomerOrders(),
    getStorefrontContentPage("hesabim-siparisler"),
  ]);

  return <AccountOrdersManager orders={orders} page={page} />;
}
