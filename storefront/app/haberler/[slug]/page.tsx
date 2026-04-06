import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { NewsSidebar } from "@/components/content/news-sidebar";
import { JsonLdScript } from "@/components/seo/json-ld";
import { getStorefrontBestSellerProducts } from "@/lib/medusa/catalog";
import { getStorefrontNewsSidebarSettings } from "@/lib/medusa/news-sidebar-settings";
import {
  getRecentStorefrontNews,
  getStorefrontNewsArticle,
  getStorefrontNewsArticles,
} from "@/lib/medusa/news";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildMetadata,
} from "@/lib/seo";
import { formatDate, shouldBypassImageOptimization } from "@/lib/utils";

type NewsDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const articles = await getStorefrontNewsArticles();

  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getStorefrontNewsArticle(slug);

  if (!article) {
    return buildMetadata({
      title: "Haber bulunamadı",
      description: "Talep edilen haber içeriği bulunamadı.",
      path: `/haberler/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/haberler/${article.slug}`,
    image: article.featuredImage.src,
    type: "article",
    keywords: [article.category, "haber", "blog"],
  });
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { slug } = await params;
  const article = await getStorefrontNewsArticle(slug);

  if (!article) {
    notFound();
  }

  const [latestArticles, popularProducts, sidebarSettings] = await Promise.all([
    getRecentStorefrontNews(4, article.slug),
    getStorefrontBestSellerProducts(3),
    getStorefrontNewsSidebarSettings(),
  ]);

  return (
    <div className="space-y-6">
      <JsonLdScript data={buildArticleJsonLd(article)} />
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Ana sayfa", path: "/" },
          { name: "Haberler", path: "/haberler" },
          { name: article.title, path: `/haberler/${article.slug}` },
        ])}
      />

      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
        <Link href="/">Ana sayfa</Link>
        <ChevronRight className="size-4" />
        <Link href="/haberler">Haberler</Link>
        <ChevronRight className="size-4" />
        <span>{article.title}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="min-w-0 space-y-6">
          <header className="rounded-xl border border-border bg-background p-8 md:p-10">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                <span>{article.category}</span>
                <span>/</span>
                <span>{formatDate(article.publishedAt)}</span>
                <span>/</span>
                <span>{article.readTime}</span>
              </div>
              <h1 className="max-w-4xl font-serif text-4xl font-semibold leading-[0.94] md:text-[3.1rem]">
                {article.title}
              </h1>
              <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base">
                {article.excerpt}
              </p>
              <p className="text-sm font-medium text-foreground">{article.author}</p>
            </div>
          </header>

          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              alt={article.featuredImage.alt}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 70vw"
              src={article.featuredImage.src}
              unoptimized={shouldBypassImageOptimization(article.featuredImage.src)}
            />
          </div>

          <div className="space-y-4">
            {article.sections.map((section) => (
              <section
                key={`${article.slug}-${section.title}`}
                className="rounded-xl border border-border bg-background p-6 md:p-7"
              >
                <div className="max-w-3xl space-y-4">
                  <h2 className="font-serif text-[2rem] font-semibold leading-none md:text-[2.3rem]">
                    {section.title}
                  </h2>

                  {section.paragraphs?.map((paragraph, index) => (
                    <p
                      key={`${section.title}-paragraph-${index}`}
                      className="text-sm leading-7 text-muted-foreground md:text-base"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets?.length ? (
                    <div className="grid gap-3">
                      {section.bullets.map((bullet) => (
                        <div
                          key={`${section.title}-${bullet}`}
                          className="rounded-xl border border-border bg-card px-4 py-3 text-sm leading-6 text-foreground"
                        >
                          {bullet}
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {section.note ? (
                    <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
                      {section.note}
                    </div>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        </article>

        <NewsSidebar
          latestArticles={latestArticles}
          popularProducts={popularProducts}
          settings={sidebarSettings}
        />
      </div>
    </div>
  );
}
