import { AccountReturnRequestsManager } from "@/components/account/account-return-requests-manager";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import {
  getCurrentCustomerOrders,
  getCurrentCustomerReturnRequests,
  requireAuthenticatedCustomer,
} from "@/lib/medusa/customer-auth";

export default async function AccountReturnRequestsPage() {
  await requireAuthenticatedCustomer("/hesabim/iade-taleplerim");

  const [page, orders, returnRequestsResult] = await Promise.all([
    getStorefrontContentPage("hesabim-iade-talepleri"),
    getCurrentCustomerOrders(),
    getCurrentCustomerReturnRequests(),
  ]);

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
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {page.description}
          </p>
        </div>
      </section>

      <AccountReturnRequestsManager
        initialRequests={returnRequestsResult.requests}
        orders={orders}
        typeOptions={returnRequestsResult.typeOptions}
      />

      {page.cards?.length ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-serif text-[1.75rem] font-semibold leading-none">Süreç akışı</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {page.cards.map((card) => (
              <div
                key={`${card.meta ?? "surec"}-${card.title}`}
                className="rounded-xl border border-border bg-background px-4 py-4 text-sm leading-6"
              >
                {card.description}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
