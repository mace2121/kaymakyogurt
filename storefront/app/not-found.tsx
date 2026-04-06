import Link from "next/link";

import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="rounded-xl border border-dashed border-border bg-card px-6 py-20 text-center">
      <div className="mx-auto max-w-xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          404
        </p>
        <h1 className="font-serif text-4xl font-semibold leading-[0.94] md:text-[3.1rem]">
          Aradığın sayfa bulunamadı
        </h1>
        <p className="text-sm leading-7 text-muted-foreground md:text-base">
          Yeni storefront yapısı kuruldu, ama bu rota henüz tanımlı değil. Ana sayfaya ya da ürün
          listesine dönebilirsin.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link className={buttonStyles({ size: "lg" })} href="/">
            Ana sayfa
          </Link>
          <Link className={buttonStyles({ size: "lg", variant: "outline" })} href="/urunler">
            Ürünler
          </Link>
        </div>
      </div>
    </section>
  );
}
