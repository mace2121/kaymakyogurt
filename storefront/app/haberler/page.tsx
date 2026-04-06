import type { Metadata } from "next";
import Link from "next/link";

import { NewsCard } from "@/components/content/news-card";
import { PageIntro } from "@/components/content/page-intro";
import { buttonStyles } from "@/components/ui/button";
import { getStorefrontNewsArticles } from "@/lib/medusa/news";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Haberler ve Blog",
  description:
    "Kurumsal haberler, üretim notları, ürün güncellemeleri ve teslimat akışına dair blog içerikleri bu sayfada listelenir.",
  path: "/haberler",
  type: "website",
});

export default async function NewsPage() {
  const articles = await getStorefrontNewsArticles();

  return (
    <div className="space-y-6">
      <PageIntro
        actions={
          <>
            <Link className={buttonStyles({ size: "lg" })} href="/iletisim">
              İletişime geç
            </Link>
            <Link className={buttonStyles({ size: "lg", variant: "outline" })} href="/urunler">
              Ürünleri gör
            </Link>
          </>
        }
        description="Kurumsal haberler, üretim notları, ürün güncellemeleri ve teslimat akışına dair kısa blog içerikleri bu alanda yayınlanır."
        eyebrow="Kurumsal haber ve blog"
        title="Markadan, üretimden ve vitrinden son gelişmeler"
      />

      {articles.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((article) => (
            <NewsCard key={article.slug} article={article} />
          ))}
        </section>
      ) : (
        <section className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
          <h2 className="font-serif text-[2rem] font-semibold leading-none md:text-[2.4rem]">
            Henüz yayınlanmış haber yok
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            Haber ve blog alanı Medusa panelinden yönetiliyor. Yeni içerik eklendiğinde burada
            otomatik olarak listelenecek.
          </p>
        </section>
      )}
    </div>
  );
}
