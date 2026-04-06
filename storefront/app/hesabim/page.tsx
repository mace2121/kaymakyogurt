import { AccountProfileForm } from "@/components/account/account-profile-form";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import {
  getCurrentCustomerOrders,
  requireAuthenticatedCustomer,
} from "@/lib/medusa/customer-auth";

export default async function AccountPage() {
  const customer = await requireAuthenticatedCustomer("/hesabim");
  const [orders, page] = await Promise.all([
    getCurrentCustomerOrders(),
    getStorefrontContentPage("hesabim-profil"),
  ]);

  const summaryTemplates = page.cards?.length
    ? page.cards
    : [
        { title: "Toplam sipariş", description: "" },
        { title: "Kayıtlı adres", description: "" },
        { title: "Hesap durumu", description: "" },
      ];

  const summaryCards = [
    {
      label: summaryTemplates[0]?.title ?? "Toplam sipariş",
      description: summaryTemplates[0]?.description,
      value: String(orders.length),
    },
    {
      label: summaryTemplates[1]?.title ?? "Kayıtlı adres",
      description: summaryTemplates[1]?.description,
      value: String(customer.addresses.length),
    },
    {
      label: summaryTemplates[2]?.title ?? "Hesap durumu",
      description: summaryTemplates[2]?.description,
      value: customer.hasAccount ? "Aktif" : "Beklemede",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        {summaryCards.map((card) => (
          <article key={card.label} className="rounded-xl border border-border bg-background p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              {card.label}
            </p>
            <p className="mt-3 font-serif text-[2.1rem] font-semibold leading-none">{card.value}</p>
            {card.description ? (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{card.description}</p>
            ) : null}
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-border bg-background p-6 md:p-7">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {page.eyebrow}
          </p>
          <h2 className="font-serif text-[2rem] font-semibold leading-none md:text-[2.3rem]">
            {page.title}
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {page.description}
          </p>
        </div>

        <AccountProfileForm customer={customer} />
      </section>
    </div>
  );
}
