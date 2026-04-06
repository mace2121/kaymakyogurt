"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

import { useCart } from "@/components/providers/cart-provider";
import { Button, buttonStyles } from "@/components/ui/button";
import type { StorefrontContentPage } from "@/lib/medusa/types";
import { formatPrice, shouldBypassImageOptimization } from "@/lib/utils";

type CartSheetProps = {
  contentPage: StorefrontContentPage;
};

export function CartSheet({ contentPage }: CartSheetProps) {
  const { closeCart, isOpen, itemCount, items, removeItem, subtotal, updateQuantity } = useCart();

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/35 backdrop-blur-sm transition ${isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={closeCart}
      />

      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6 sm:py-5">
          <div>
            <p className="text-sm text-muted-foreground">{contentPage.eyebrow}</p>
            <h2 className="font-serif text-[1.9rem] font-semibold sm:text-2xl">
              {contentPage.title} ({itemCount})
            </h2>
          </div>
          <Button className="rounded-xl" onClick={closeCart} size="icon" variant="ghost">
            <X className="size-5" />
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 text-center sm:px-6">
            <div className="rounded-xl border border-dashed border-border p-5">
              <ShoppingBag className="size-8 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-[1.9rem] font-semibold sm:text-2xl">
                {contentPage.sections?.[0]?.title ?? "Sepet şu an boş"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {contentPage.description}
              </p>
            </div>
            <Button className="w-full" onClick={closeCart} variant="secondary">
              Alışverişe dön
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex gap-4">
                    <div className="relative size-20 overflow-hidden rounded-xl border border-border bg-muted">
                      <Image
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                        src={item.image}
                        unoptimized={shouldBypassImageOptimization(item.image)}
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="space-y-1">
                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                          {item.category}
                        </p>
                        <p className="line-clamp-2 font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{formatPrice(item.price)}</p>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-xl border border-border bg-background">
                          <button
                            className="grid size-9 place-items-center text-muted-foreground"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            type="button"
                          >
                            <Minus className="size-4" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <button
                            className="grid size-9 place-items-center text-muted-foreground"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            type="button"
                          >
                            <Plus className="size-4" />
                          </button>
                        </div>

                        <button
                          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
                          onClick={() => removeItem(item.id)}
                          type="button"
                        >
                          <Trash2 className="size-4" />
                          Kaldır
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border bg-card/60 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
              <div className="mb-4 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Ara toplam</span>
                <strong className="text-base">{formatPrice(subtotal)}</strong>
              </div>
              <div className="grid gap-3">
                <Link
                  className={buttonStyles({ className: "w-full", variant: "secondary" })}
                  href="/sepet"
                  onClick={closeCart}
                >
                  Sepete git
                </Link>
                <Link className={buttonStyles({ className: "w-full" })} href="/odeme" onClick={closeCart}>
                  Ödemeye geç
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
