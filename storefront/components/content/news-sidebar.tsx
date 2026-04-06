import Image from "next/image";
import Link from "next/link";

import type {
  StorefrontNewsArticle,
  StorefrontNewsSidebarSettings,
} from "@/lib/medusa/types";
import type { Product } from "@/lib/types";
import { formatDate, formatPrice, shouldBypassImageOptimization } from "@/lib/utils";

type NewsSidebarProps = {
  latestArticles: StorefrontNewsArticle[];
  popularProducts: Product[];
  settings: StorefrontNewsSidebarSettings;
};

export function NewsSidebar({ latestArticles, popularProducts, settings }: NewsSidebarProps) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-28">
      <section className="rounded-xl border border-border bg-background p-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {settings.latestArticlesEyebrow}
          </p>
          <h2 className="font-serif text-[1.7rem] font-semibold leading-none">
            {settings.latestArticlesTitle}
          </h2>
          {settings.latestArticlesDescription ? (
            <p className="text-sm leading-6 text-muted-foreground">
              {settings.latestArticlesDescription}
            </p>
          ) : null}
        </div>

        <div className="mt-4 space-y-3">
          {latestArticles.map((article) => (
            <Link
              key={article.slug}
              className="block rounded-xl border border-border bg-card px-4 py-4 transition hover:bg-accent"
              href={`/haberler/${article.slug}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                {formatDate(article.publishedAt)}
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-foreground">{article.title}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-background p-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {settings.popularProductsEyebrow}
          </p>
          <h2 className="font-serif text-[1.7rem] font-semibold leading-none">
            {settings.popularProductsTitle}
          </h2>
          {settings.popularProductsDescription ? (
            <p className="text-sm leading-6 text-muted-foreground">
              {settings.popularProductsDescription}
            </p>
          ) : null}
        </div>

        <div className="mt-4 space-y-3">
          {popularProducts.map((product) => (
            <Link
              key={product.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition hover:bg-accent"
              href={`/urun/${product.slug}`}
            >
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                <Image
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="64px"
                  src={product.image}
                  unoptimized={shouldBypassImageOptimization(product.image)}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{product.name}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {product.category}
                </p>
                <p className="mt-2 text-sm font-semibold text-foreground">{formatPrice(product.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </aside>
  );
}
