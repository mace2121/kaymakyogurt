"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";

import { Button, buttonStyles } from "@/components/ui/button";
import type { StorefrontPaymentProvider } from "@/lib/medusa/checkout";
import type { StorefrontContentPage, StorefrontCustomer } from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type AccountPaymentMethodsManagerProps = {
  contentPage: StorefrontContentPage;
  customer: StorefrontCustomer;
  paymentProviders: StorefrontPaymentProvider[];
};

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

function supportsSavedMethods(providerId: string) {
  return /stripe|paypal|iyzico|adyen/i.test(providerId);
}

export function AccountPaymentMethodsManager({
  contentPage,
  customer,
  paymentProviders,
}: AccountPaymentMethodsManagerProps) {
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [isPending, startTransition] = useTransition();
  const [selectedProviderId, setSelectedProviderId] = useState(
    customer.paymentPreferences?.preferredProviderId ??
      paymentProviders.find((provider) => provider.isEnabled)?.id ??
      "",
  );
  const [selectedBillingAddressId, setSelectedBillingAddressId] = useState(
    customer.paymentPreferences?.billingAddressId ??
      customer.addresses.find((address) => address.isDefaultBilling)?.id ??
      "",
  );

  const savedMethodCapableProviders = useMemo(
    () => paymentProviders.filter((provider) => supportsSavedMethods(provider.id)),
    [paymentProviders],
  );
  const preferenceCard = contentPage.cards?.[0];
  const savedMethodsCard = contentPage.cards?.[1];
  const usageNote = contentPage.sections?.[0];
  const extraNote = contentPage.sections?.[1];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      try {
        const response = await fetch("/api/account/payment-preferences", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            preferredProviderId: selectedProviderId,
            billingAddressId: selectedBillingAddressId,
          }),
        });
        const result = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              message?: string;
            }
          | null;

        if (!response.ok || !result?.ok) {
          setStatus({
            type: "error",
            message: result?.message ?? "Ödeme tercihleri kaydedilemedi.",
          });
          return;
        }

        setStatus({
          type: "success",
          message: "Ödeme tercihleri kaydedildi. Ödeme sayfası bu seçimleri varsayılan alacak.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Bağlantı kurulurken bir sorun oluştu.",
        });
      }
    });
  }

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-border bg-background p-6 md:p-7">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {contentPage.eyebrow}
          </p>
          <h2 className="font-serif text-[2rem] font-semibold leading-none md:text-[2.3rem]">
            {contentPage.title}
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {contentPage.description}
          </p>
        </div>
      </section>

      <form className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]" onSubmit={handleSubmit}>
        <section className="space-y-4 rounded-xl border border-border bg-card p-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              {preferenceCard?.meta ?? "Tercihler"}
            </p>
            <h3 className="font-serif text-[1.8rem] font-semibold leading-none">
              {preferenceCard?.title ?? "Varsayılan ödeme seçimi"}
            </h3>
            {preferenceCard?.description ? (
              <p className="text-sm leading-7 text-muted-foreground">{preferenceCard.description}</p>
            ) : null}
          </div>

          <div className="space-y-3">
            {paymentProviders.length > 0 ? (
              paymentProviders.map((provider) => (
                <label
                  key={provider.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-4 text-sm"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{provider.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {provider.isEnabled
                        ? "Ödeme sırasında kullanılabilir."
                        : "Bu sağlayıcı şu an pasif."}
                    </p>
                  </div>
                  <input
                    checked={selectedProviderId === provider.id}
                    disabled={!provider.isEnabled}
                    name="preferred_provider"
                    onChange={() => setSelectedProviderId(provider.id)}
                    type="radio"
                  />
                </label>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-background px-4 py-4 text-sm leading-6 text-muted-foreground">
                Aktif bir ödeme sağlayıcısı bulunamadı. Medusa tarafında sağlayıcı açıldığında
                buraya otomatik düşer.
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-sm font-medium">{usageNote?.title ?? "Fatura adresi tercihi"}</p>
            {usageNote?.paragraphs?.[0] ? (
              <p className="text-sm leading-7 text-muted-foreground">{usageNote.paragraphs[0]}</p>
            ) : null}

            {customer.addresses.length > 0 ? (
              customer.addresses.map((address) => (
                <label
                  key={address.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-border bg-background px-4 py-4 text-sm"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{address.label}</p>
                    <p className="text-muted-foreground">
                      {address.address1}, {address.city}
                    </p>
                    {address.isDefaultBilling ? (
                      <p className="text-xs text-muted-foreground">Mevcut varsayılan fatura adresi</p>
                    ) : null}
                  </div>
                  <input
                    checked={selectedBillingAddressId === address.id}
                    name="billing_address"
                    onChange={() => setSelectedBillingAddressId(address.id)}
                    type="radio"
                  />
                </label>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-background px-4 py-4 text-sm leading-6 text-muted-foreground">
                Henüz kayıtlı adresin yok. Ödeme tercihleriyle birlikte kullanmak için önce adres
                ekleyebilirsin.
                <div className="mt-3">
                  <Link
                    className={buttonStyles({ className: "w-full sm:w-auto", variant: "outline" })}
                    href="/hesabim/adresler"
                  >
                    Adreslerime git
                  </Link>
                </div>
              </div>
            )}
          </div>

          {status.type !== "idle" ? (
            <p
              className={cn(
                "text-sm",
                status.type === "success" ? "text-emerald-600" : "text-rose-600",
              )}
            >
              {status.message}
            </p>
          ) : null}

          <Button disabled={isPending} size="lg" type="submit">
            {isPending ? "Kaydediliyor..." : "Tercihleri kaydet"}
          </Button>
        </section>

        <section className="space-y-4 rounded-xl border border-border bg-background p-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              {savedMethodsCard?.meta ?? "Kayıtlı yöntemler"}
            </p>
            <h3 className="font-serif text-[1.8rem] font-semibold leading-none">
              {savedMethodsCard?.title ?? "Müşteriye bağlı ödeme durumu"}
            </h3>
            {savedMethodsCard?.description ? (
              <p className="text-sm leading-7 text-muted-foreground">{savedMethodsCard.description}</p>
            ) : null}
          </div>

          {savedMethodCapableProviders.length > 0 ? (
            <div className="rounded-xl border border-border bg-card p-5 text-sm leading-7 text-muted-foreground">
              Aktif sağlayıcı kayıtlı yöntem desteği sunabiliyor. Bu projede sağlayıcı bağlantısı
              tamamlandığında kayıtlı kartlar burada listelenir ve yönetilir.
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-card p-5 text-sm leading-7 text-muted-foreground">
              Mevcut sağlayıcı yapısı müşteri bazlı kart saklama açmıyor. Buna rağmen yukarıdaki
              tercihler ödeme sayfasında varsayılan seçim olarak kullanılır.
            </div>
          )}

          {extraNote?.paragraphs?.[0] ? (
            <div className="rounded-xl border border-border bg-card p-5 text-sm leading-7 text-muted-foreground">
              {extraNote.paragraphs[0]}
            </div>
          ) : null}
        </section>
      </form>
    </div>
  );
}
