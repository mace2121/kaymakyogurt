import Link from "next/link";

import { ProductCard } from "@/components/product/product-card";
import { buttonStyles } from "@/components/ui/button";
import type { Product } from "@/lib/types";

type ProductCollectionBlockProps = {
  eyebrow: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  products: Product[];
};

export function ProductCollectionBlock({
  eyebrow,
  title,
  ctaLabel,
  ctaHref,
  products,
}: ProductCollectionBlockProps) {
  return (
    <section className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {eyebrow}
          </p>
          <h2 className="font-serif text-[2.2rem] font-semibold leading-[0.96] sm:text-4xl">
            {title}
          </h2>
        </div>
        <Link
          className={buttonStyles({ className: "w-full sm:w-auto", size: "lg", variant: "outline" })}
          href={ctaHref}
        >
          {ctaLabel}
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
