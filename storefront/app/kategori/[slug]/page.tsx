import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/content/page-intro";
import { ProductCard } from "@/components/product/product-card";
import { JsonLdScript } from "@/components/seo/json-ld";
import { buttonStyles } from "@/components/ui/button";
import {
  getStorefrontCatalog,
  getStorefrontCategoryBySlug,
  getStorefrontProductsByCategory,
} from "@/lib/medusa/catalog";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";

type CategoryPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const { categories } = await getStorefrontCatalog();

  return categories.map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getStorefrontCategoryBySlug(slug);

  if (!category) {
    return buildMetadata({
      title: "Kategori bulunamadı",
      description: "Talep edilen kategori vitrini bulunamadı.",
      path: `/kategori/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: category.name,
    description: category.description || `${category.name} kategorisindeki ürünleri inceleyin.`,
    path: `/kategori/${category.slug}`,
    keywords: [category.name, "kategori", "ürünler"],
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getStorefrontCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const categoryProducts = await getStorefrontProductsByCategory(slug);

  return (
    <div className="space-y-5 sm:space-y-6">
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Ana sayfa", path: "/" },
          { name: "Ürünler", path: "/urunler" },
          { name: category.name, path: `/kategori/${category.slug}` },
        ])}
      />

      <PageIntro
        description={
          category.description?.trim()
            ? category.description
            : `${category.name} kategorisindeki ürünleri inceleyin.`
        }
        eyebrow={category.eyebrow}
        title={category.name}
      />

      {categoryProducts.length > 0 ? (
        <>
          <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categoryProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </section>

          <p className="text-xs font-medium tracking-[0.12em] text-muted-foreground">
            Bu kategoride toplam {categoryProducts.length} ürün listeleniyor.
          </p>
        </>
      ) : (
        <>
          <section className="rounded-xl border border-dashed border-border bg-card p-6 text-center sm:p-8">
            <h2 className="font-serif text-[1.8rem] font-semibold leading-none md:text-[2.25rem]">
              Bu koleksiyon hazırlanıyor
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
              Bu kategori için ürünler çok yakında eklenecek. Şimdilik tüm ürünler sayfasından mevcut
              seçkiyi inceleyebilirsin.
            </p>
            <div className="mt-6">
              <Link
                className={buttonStyles({ className: "w-full sm:w-auto", size: "lg" })}
                href="/urunler"
              >
                Tüm ürünlere git
              </Link>
            </div>
          </section>

          <p className="text-xs font-medium tracking-[0.12em] text-muted-foreground">
            Bu kategoride henüz listelenen ürün bulunmuyor.
          </p>
        </>
      )}
    </div>
  );
}
