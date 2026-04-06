"use client";

import type { KeyboardEvent } from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types";
import { formatPrice, shouldBypassImageOptimization } from "@/lib/utils";

function getDiscountPercent(price: number, compareAtPrice?: number) {
  if (!compareAtPrice || compareAtPrice <= price) {
    return null;
  }

  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const discountPercent = getDiscountPercent(product.price, product.compareAtPrice);

  function handleNavigate() {
    router.push(`/urun/${product.slug}`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleNavigate();
    }
  }

  return (
    <article
      aria-label={`${product.name} detay sayfasini ac`}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      data-testid="product-card"
      onClick={handleNavigate}
      onKeyDown={handleKeyDown}
      role="link"
      tabIndex={0}
    >
      <div className="relative aspect-[4/4.5] overflow-hidden border-b border-border bg-muted sm:aspect-[4/4.1]">
        <Image
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 25vw"
          src={product.image}
          unoptimized={shouldBypassImageOptimization(product.image)}
        />
        <div className="absolute left-3 top-3 z-20 flex flex-wrap items-center gap-1.5 sm:left-4 sm:top-4 sm:gap-2">
          {discountPercent ? (
            <Badge className="border-foreground bg-foreground text-background">
              %{discountPercent} indirim
            </Badge>
          ) : product.badge ? (
            <Badge className="bg-background">{product.badge}</Badge>
          ) : null}
          <Badge>{product.category}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <div className="space-y-2 sm:space-y-3">
          <h3 className="font-serif text-[17px] font-semibold leading-[1.02] text-foreground sm:text-[21px] sm:leading-none">
            {product.name}
          </h3>
          <p className="text-[13px] leading-5 text-muted-foreground sm:text-sm">
            {product.shortDescription}
          </p>
        </div>

        <div className="relative mt-auto h-10 pt-3 sm:h-11 sm:pt-4">
          <div className="pointer-events-none absolute inset-x-0 top-3 flex items-end gap-1.5 transition-all duration-200 md:group-hover:-translate-y-1 md:group-hover:opacity-0 md:group-focus-within:-translate-y-1 md:group-focus-within:opacity-0 sm:top-4 sm:gap-2">
            <strong className="text-base sm:text-xl">{formatPrice(product.price)}</strong>
            {product.compareAtPrice ? (
              <span className="text-xs text-muted-foreground line-through sm:text-sm">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </div>

          <div className="pointer-events-auto absolute inset-x-0 top-2.5 z-20 h-10 translate-y-0 opacity-100 transition-all duration-200 md:pointer-events-none md:translate-y-1 md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 sm:top-[11px] sm:h-11">
            <AddToCartButton
              className="relative z-20 h-full w-full text-[13px] sm:text-sm"
              product={product}
              variant="default"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
