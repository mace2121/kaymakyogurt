"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, MapPinHouse, MessageSquareText, PackageSearch, Star } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import type { StorefrontContentPage, StorefrontCustomerOrder } from "@/lib/medusa/types";
import { formatDate, formatPrice } from "@/lib/utils";

type AccountOrdersManagerProps = {
  orders: StorefrontCustomerOrder[];
  page: StorefrontContentPage;
};

function formatAddress(orderAddress?: StorefrontCustomerOrder["shippingAddress"]) {
  if (!orderAddress) {
    return "Kayıtlı adres bulunmuyor.";
  }

  return [
    [orderAddress.firstName, orderAddress.lastName].filter(Boolean).join(" ").trim(),
    orderAddress.company,
    orderAddress.address1,
    orderAddress.address2,
    [orderAddress.city, orderAddress.province].filter(Boolean).join(" / ").trim(),
    orderAddress.postalCode,
    orderAddress.phone,
  ]
    .filter(Boolean)
    .join(", ");
}

export function AccountOrdersManager({ orders, page }: AccountOrdersManagerProps) {
  const [openReviewOrders, setOpenReviewOrders] = useState<Record<string, boolean>>({});
  const [openDetailOrders, setOpenDetailOrders] = useState<Record<string, boolean>>({});

  function toggleReviews(orderId: string) {
    setOpenReviewOrders((current) => ({
      ...current,
      [orderId]: !current[orderId],
    }));
  }

  function toggleDetails(orderId: string) {
    setOpenDetailOrders((current) => ({
      ...current,
      [orderId]: !current[orderId],
    }));
  }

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

      {orders.length > 0 ? (
        orders.map((order) => {
          const isReviewOpen = Boolean(openReviewOrders[order.id]);
          const isDetailOpen = Boolean(openDetailOrders[order.id]);

          return (
            <article
              key={order.id}
              className="rounded-xl border border-border bg-background p-6"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                      #{order.displayId}
                    </p>
                    <span className="rounded-xl border border-border bg-card px-3 py-1 text-xs font-semibold">
                      {order.statusLabel}
                    </span>
                  </div>
                  <h3 className="font-serif text-[1.8rem] font-semibold leading-none">
                    {formatPrice(order.total, order.currencyCode)}
                  </h3>
                  <p className="text-sm leading-7 text-muted-foreground md:text-base">
                    Sipariş kaydı {formatDate(order.createdAt)} tarihinde oluşturuldu.
                  </p>
                </div>

                <div className="space-y-3 md:text-right">
                  <p className="text-sm text-muted-foreground">
                    {order.email ?? "Kayıtlı müşteri"}
                  </p>
                  <div className="flex flex-wrap gap-3 md:justify-end">
                    <button
                      className={buttonStyles({ size: "lg", variant: "outline" })}
                      onClick={() => toggleReviews(order.id)}
                      type="button"
                    >
                      Değerlendir
                    </button>
                    <button
                      className={buttonStyles({ size: "lg" })}
                      onClick={() => toggleDetails(order.id)}
                      type="button"
                    >
                      Sipariş detayları
                    </button>
                  </div>
                </div>
              </div>

              {isReviewOpen ? (
                <section className="mt-5 rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2">
                    <Star className="size-4 text-foreground" />
                    <p className="text-sm font-semibold">Satın alınan ürünleri değerlendir</p>
                  </div>

                  {order.items.length > 0 ? (
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      {order.items.map((item) =>
                        item.productSlug ? (
                          <Link
                            key={item.id}
                            className="rounded-xl border border-border bg-background px-4 py-4 transition hover:border-foreground"
                            href={`/urun/${item.productSlug}#yorumlar`}
                          >
                            <p className="font-medium">{item.title}</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {item.quantity} adet • {formatPrice(item.total, order.currencyCode)}
                            </p>
                            <p className="mt-3 text-sm font-medium text-foreground">
                              Yorum kartına git
                            </p>
                          </Link>
                        ) : (
                          <div
                            key={item.id}
                            className="rounded-xl border border-dashed border-border bg-background px-4 py-4"
                          >
                            <p className="font-medium">{item.title}</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              Bu ürün için yorum bağlantısı bulunamadı.
                            </p>
                          </div>
                        ),
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-border bg-background px-4 py-4 text-sm text-muted-foreground">
                      Bu siparişte listelenecek ürün bulunamadı.
                    </div>
                  )}
                </section>
              ) : null}

              {isDetailOpen ? (
                <section className="mt-5 grid gap-4 lg:grid-cols-3">
                  <div className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-center gap-2">
                      <PackageSearch className="size-4 text-foreground" />
                      <p className="text-sm font-semibold">Sipariş özeti</p>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                      <p>
                        <span className="font-medium text-foreground">Sipariş no:</span> #
                        {order.displayId}
                      </p>
                      <p>
                        <span className="font-medium text-foreground">Durum:</span>{" "}
                        {order.statusLabel}
                      </p>
                      <p>
                        <span className="font-medium text-foreground">Toplam:</span>{" "}
                        {formatPrice(order.total, order.currencyCode)}
                      </p>
                      <p>
                        <span className="font-medium text-foreground">Teslimat:</span>{" "}
                        {order.shippingMethods.length > 0
                          ? order.shippingMethods.join(", ")
                          : "Teslimat bilgisi yok"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-center gap-2">
                      <CreditCard className="size-4 text-foreground" />
                      <p className="text-sm font-semibold">Ödeme bilgisi</p>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                      <p>
                        <span className="font-medium text-foreground">Yöntem:</span>{" "}
                        {order.paymentSummary?.providerLabel ?? "Kayıtlı ödeme özeti yok"}
                      </p>
                      {order.paymentSummary?.maskedCardNumber ? (
                        <p>
                          <span className="font-medium text-foreground">Kart:</span>{" "}
                          {order.paymentSummary.maskedCardNumber}
                        </p>
                      ) : null}
                      {order.paymentSummary?.cardHolderName ? (
                        <p>
                          <span className="font-medium text-foreground">Kart sahibi:</span>{" "}
                          {order.paymentSummary.cardHolderName}
                        </p>
                      ) : null}
                      {order.paymentSummary?.cardAssociation ? (
                        <p>
                          <span className="font-medium text-foreground">Kart tipi:</span>{" "}
                          {order.paymentSummary.cardAssociation}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-center gap-2">
                      <MessageSquareText className="size-4 text-foreground" />
                      <p className="text-sm font-semibold">Ürünler</p>
                    </div>
                    <div className="mt-4 space-y-3">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-border bg-background px-4 py-3"
                        >
                          <p className="font-medium">{item.title}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {item.quantity} adet • {formatPrice(item.total, order.currencyCode)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-5 lg:col-span-3">
                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-xl border border-border bg-background p-4">
                        <div className="flex items-center gap-2">
                          <MapPinHouse className="size-4 text-foreground" />
                          <p className="text-sm font-semibold">Teslimat adresi</p>
                        </div>
                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                          {formatAddress(order.shippingAddress)}
                        </p>
                      </div>

                      <div className="rounded-xl border border-border bg-background p-4">
                        <div className="flex items-center gap-2">
                          <MapPinHouse className="size-4 text-foreground" />
                          <p className="text-sm font-semibold">Fatura adresi</p>
                        </div>
                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                          {formatAddress(order.billingAddress ?? order.shippingAddress)}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}
            </article>
          );
        })
      ) : (
        <article className="rounded-xl border border-dashed border-border bg-card p-6">
          <h3 className="font-serif text-[1.8rem] font-semibold leading-none">Henüz sipariş yok</h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            Bu hesaba bağlı bir sipariş oluştuğunda bu alanda listelenecek.
          </p>
          <div className="mt-5">
            <Link className={buttonStyles({ size: "lg" })} href="/urunler">
              Ürünleri incele
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}
