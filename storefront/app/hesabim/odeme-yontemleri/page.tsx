import { AccountPaymentMethodsManager } from "@/components/account/account-payment-methods-manager";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { requireAuthenticatedCustomer } from "@/lib/medusa/customer-auth";
import { listDefaultCheckoutPaymentProviders } from "@/lib/medusa/checkout";

export default async function AccountPaymentMethodsPage() {
  const customer = await requireAuthenticatedCustomer("/hesabim/odeme-yontemleri");
  const [paymentProviders, page] = await Promise.all([
    listDefaultCheckoutPaymentProviders(),
    getStorefrontContentPage("hesabim-odeme-yontemleri"),
  ]);

  return (
    <AccountPaymentMethodsManager
      contentPage={page}
      customer={customer}
      paymentProviders={paymentProviders}
    />
  );
}
