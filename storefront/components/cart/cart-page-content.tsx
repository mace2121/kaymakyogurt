"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { useCart } from "@/components/providers/cart-provider";
import { Button, buttonStyles } from "@/components/ui/button";
import { formatPrice, shouldBypassImageOptimization } from "@/lib/utils";

export function CartPageContent() {
  const { clearCart, items, removeItem, subtotal, updateQuantity } = useCart();

  if (items.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
        <div className="mx-auto max-w-md space-y-4">
          <div className="mx-auto grid size-16 place-items-center rounded-xl border border-border bg-background">
            <ShoppingBag className="size-7 text-muted-foreground" />
          </div>
          <h1 className="font-serif text-[2rem] font-semibold leading-[0.95] md:text-[2.45rem]">
            Sepetin boş
          </h1>
          <p className="text-sm leading-7 text-muted-foreground md:text-base">
            Sidebar sepet çalışıyor, ama tam sepet sayfası da hazır. Ürün kartlarından birkaç ürün
            ekleyip bu akışı anında test edebilirsin.
          </p>
          <Link className={buttonStyles({ className: "mt-2" })} href="/urunler">
            Ürünlere git
          </Link>
        </div>
      </section>
    );
  }

  const shipping = subtotal > 450 ? 0 : 60;
  const total = subtotal + shipping;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8">
      <div className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-border bg-background">
          {items.map((item, index) => (
            <article
              key={item.id}
              className={[
                "flex items-start gap-3 p-3 sm:gap-4 sm:p-5",
                index !== items.length - 1 ? "border-b border-border" : "",
              ].join(" ")}
            >
              <Link
                aria-label={`${item.name} ürün detayına git`}
                className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:size-24 md:size-28"
                href={`/urun/${item.slug}`}
              >
                <Image
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="112px"
                  src={item.image}
                  unoptimized={shouldBypassImageOptimization(item.image)}
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground sm:text-xs">
                      {item.category}
                    </p>
                    <Link
                      className="block font-serif text-lg font-semibold leading-tight transition hover:text-primary sm:text-[1.55rem] md:text-[1.75rem]"
                      href={`/urun/${item.slug}`}
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">{formatPrice(item.price)}</p>
                  </div>

                  <button
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground sm:gap-2 sm:text-sm"
                    onClick={() => removeItem(item.id)}
                    type="button"
                  >
                    <Trash2 className="size-4" />
                    <span className="hidden sm:inline">Sil</span>
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-xl border border-border bg-card">
                    <button
                      aria-label={`${item.name} miktarını azalt`}
                      className="grid size-9 place-items-center sm:size-10"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      type="button"
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      aria-label={`${item.name} miktarını artır`}
                      className="grid size-9 place-items-center sm:size-10"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      type="button"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>

                  <strong className="text-base sm:text-lg">
                    {formatPrice(item.quantity * item.price)}
                  </strong>
                </div>
              </div>
            </article>
          ))}
        </div>

        <Button className="w-full sm:w-auto" onClick={clearCart} variant="ghost">
          Sepeti temizle
        </Button>
      </div>

      <aside className="space-y-4 rounded-xl border border-border bg-background p-5 sm:p-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            Sipariş özeti
          </p>
          <h2 className="font-serif text-[1.95rem] font-semibold leading-none md:text-[2.2rem]">
            Toplamı kontrol et
          </h2>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-card p-5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Ara toplam</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Kargo</span>
            <span>{shipping === 0 ? "Ücretsiz" : formatPrice(shipping)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-border pt-4 text-base font-semibold">
            <span>Toplam</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <Link className={buttonStyles({ className: "w-full", size: "lg" })} href="/odeme">
          Ödemeye geç
        </Link>
        <Link
          className={buttonStyles({ className: "w-full", size: "lg", variant: "outline" })}
          href="/urunler"
        >
          Alışverişe devam et
        </Link>
      </aside>
    </div>
  );
}
