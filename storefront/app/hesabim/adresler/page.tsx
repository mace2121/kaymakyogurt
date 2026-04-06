import { AccountAddressManager } from "@/components/account/account-address-manager";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { requireAuthenticatedCustomer } from "@/lib/medusa/customer-auth";

export default async function AccountAddressesPage() {
  const customer = await requireAuthenticatedCustomer("/hesabim/adresler");
  const page = await getStorefrontContentPage("hesabim-adresler");

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-border bg-background p-6 md:p-7">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {page.eyebrow}
          </p>
          <h2 className="font-serif text-[2rem] font-semibold leading-none md:text-[2.3rem]">
            {page.title}
          </h2>
          <p className="text-sm leading-7 text-muted-foreground md:text-base">
            {page.description}
          </p>
        </div>
      </section>

      <AccountAddressManager initialAddresses={customer.addresses} />
    </div>
  );
}
