import type { Metadata } from "next";
import Link from "next/link";

import { PageIntro } from "@/components/content/page-intro";
import { ProductCard } from "@/components/product/product-card";
import { ProductsFilterBar } from "@/components/product/products-filter-bar";
import { buttonStyles } from "@/components/ui/button";
import {
  getStorefrontCatalog,
  getStorefrontProductGroupBySlug,
  getStorefrontProductsByCategorySlugs,
} from "@/lib/medusa/catalog";
import { buildMetadata } from "@/lib/seo";
import type { Product } from "@/lib/types";

export const metadata: Metadata = buildMetadata({
  title: "Ürünler",
  description:
    "Tüm ürün kataloğu; kategori filtreleri, sıralama seçenekleri ve mobil uyumlu iki kolonlu ürün grid yapısıyla listelenir.",
  path: "/urunler",
  keywords: ["ürünler", "yoğurt", "peynir", "süt", "yumurta"],
});

function sortProducts(items: Product[], sort?: string) {
  const copy = [...items];

  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    default:
      return copy;
  }
}

function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function filterProductsByQuery(items: Product[], query?: string) {
  const normalizedQuery = normalizeSearchText(query?.trim() ?? "");

  if (!normalizedQuery) {
    return items;
  }

  return items.filter((product) => {
    const haystack = normalizeSearchText(
      [
        product.name,
        product.category,
        product.shortDescription,
        product.description,
        ...product.highlights,
        ...product.details.map((detail) => `${detail.label} ${detail.value}`),
      ]
        .filter(Boolean)
        .join(" "),
    );

    return haystack.includes(normalizedQuery);
  });
}

type ProductsPageProps = {
  searchParams: Promise<{
    sort?: string;
    group?: string;
    category?: string;
    query?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { sort, group, category, query } = await searchParams;
  const { categories, productGroups, products } = await getStorefrontCatalog();
  const productGroup = group ? await getStorefrontProductGroupBySlug(group) : undefined;
  const selectedCategory = category ? categories.find((item) => item.slug === category) : undefined;

  const baseProducts = selectedCategory
    ? products.filter((product) => product.categorySlug === selectedCategory.slug)
    : productGroup
      ? (await getStorefrontProductsByCategorySlugs(productGroup.categorySlugs))
      : products;

  const filteredProducts = filterProductsByQuery(baseProducts, query);
  const sortedProducts = sortProducts(filteredProducts, sort);
  const currentFilter = selectedCategory
    ? `category:${selectedCategory.slug}`
    : productGroup
      ? `group:${productGroup.slug}`
      : "";

  const filterOptions = [
    { label: "Tüm kategoriler", value: "" },
    ...categories.map((item) => ({
      label: item.name,
      value: `category:${item.slug}`,
    })),
    ...productGroups.map((item) => ({
      label: item.title,
      value: `group:${item.slug}`,
    })),
  ];

  const sortOptions = [
    { label: "Varsayılan sıralama", value: "" },
    { label: "Fiyat artan", value: "price-asc" },
    { label: "Fiyat azalan", value: "price-desc" },
    { label: "Puan yüksek", value: "rating" },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageIntro
        actions={
          <ProductsFilterBar
            currentFilter={currentFilter}
            currentSort={sort ?? ""}
            filterOptions={filterOptions}
            sortOptions={sortOptions}
          />
        }
        description={
          query?.trim()
            ? `“${query.trim()}” için bulunan ürünleri inceliyorsun. Filtreleri değiştirerek sonucu daraltabilirsin.`
            : selectedCategory
              ? selectedCategory.description
              : productGroup
                ? productGroup.description
                : "Kategori geçişleri, sıralama alanı ve ürün kartları ana sayfadaki tipografi sistemiyle burada devam ediyor."
        }
        eyebrow={
          query?.trim() ? "Arama sonuçları" : selectedCategory ? "Kategori" : productGroup ? "Ürün grubu" : "Tüm ürünler"
        }
        footer={
          productGroup ? (
            <div className="flex flex-wrap gap-2">
              <Link
                className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground transition hover:text-foreground"
                href="/urunler"
              >
                Tüm ürünlere dön
              </Link>
            </div>
          ) : undefined
        }
        title={
          query?.trim()
            ? `"${query.trim()}" için sonuçlar`
            : selectedCategory
              ? selectedCategory.name
              : productGroup
                ? productGroup.title
                : "Ürün kataloğu"
        }
      />

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {sortedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>

      {sortedProducts.length === 0 ? (
        <section className="rounded-xl border border-dashed border-border bg-card p-6 text-center sm:p-8">
          <h2 className="font-serif text-[1.8rem] font-semibold leading-none md:text-[2.25rem]">
            Sonuç bulunamadı
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {query?.trim()
              ? `“${query.trim()}” araması için eşleşen ürün bulunmuyor. Arama kelimesini değiştirip tekrar deneyebilirsin.`
              : "Seçtiğin filtrelerle eşleşen ürün bulunmuyor. Filtreleri temizleyip tekrar deneyebilirsin."}
          </p>
          <div className="mt-6">
            <Link className={buttonStyles({ className: "w-full sm:w-auto", size: "lg" })} href="/urunler">
              Filtreleri temizle
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
