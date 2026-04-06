import Image from "next/image";
import Link from "next/link";

import type { StorefrontNewsArticle } from "@/lib/medusa/types";
import { formatDate, shouldBypassImageOptimization } from "@/lib/utils";

export function NewsCard({ article }: { article: StorefrontNewsArticle }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-background transition hover:-translate-y-1">
      <Link className="block" href={`/haberler/${article.slug}`}>
        <div className="relative aspect-[4/2.7] overflow-hidden border-b border-border bg-muted">
          <Image
            alt={article.featuredImage.alt}
            fill
            className="object-cover transition duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 33vw"
            src={article.featuredImage.src}
            unoptimized={shouldBypassImageOptimization(article.featuredImage.src)}
          />
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            <span>{article.category}</span>
            <span>/</span>
            <span>{formatDate(article.publishedAt)}</span>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-[1.9rem] font-semibold leading-[0.95] text-foreground">
              {article.title}
            </h2>
            <p className="text-sm leading-7 text-muted-foreground md:text-base">
              {article.excerpt}
            </p>
          </div>

          <div className="flex items-center justify-between text-sm font-medium text-foreground">
            <span>Haberi oku</span>
            <span className="text-muted-foreground">{article.readTime}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
