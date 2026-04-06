import type { Metadata } from "next";

import { HomeHeroSlider } from "@/components/home/home-hero-slider";
import { ProductCollectionBlock } from "@/components/home/product-collection-block";
import { getStorefrontHomepageSettings } from "@/lib/medusa/homepage-settings";
import { getStorefrontProductsByCategorySlugs } from "@/lib/medusa/catalog";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Doğal yoğurt ve kahvaltılık ürünler",
  description:
    "Kaymak Yoğurt ana sayfasında ana vitrin sliderı, kategori bazlı öne çıkan ürün blokları ve mobil uyumlu alışveriş deneyimi yer alır.",
  path: "/",
  keywords: ["yoğurt", "peynir", "süt", "kahvaltılık", "doğal ürünler"],
});

export default async function HomePage() {
  const { heroSlides, productCollectionBlocks } = await getStorefrontHomepageSettings();

  const sliderItems = heroSlides.map((slide) => ({
    id: slide.id,
    categoryLabel: slide.categoryLabel,
    title: slide.title,
    description: slide.description,
    ctaLabel: slide.cta.label,
    ctaHref: slide.cta.href,
    image: slide.image,
    imageAlt: slide.imageAlt,
  }));

  const collectionBlocks = await Promise.all(
    productCollectionBlocks.map(async (block) => ({
      ...block,
      products: (await getStorefrontProductsByCategorySlugs(block.categorySlugs)).slice(0, block.limit),
    })),
  );
  const visibleCollectionBlocks = collectionBlocks.filter((block) => block.products.length > 0);

  return (
    <div className="space-y-10">
      {sliderItems.length > 0 ? <HomeHeroSlider slides={sliderItems} /> : null}

      {visibleCollectionBlocks.map((block) => (
        <ProductCollectionBlock
          key={block.id}
          ctaHref={block.cta.href}
          ctaLabel={block.cta.label}
          eyebrow={block.eyebrow}
          products={block.products}
          title={block.title}
        />
      ))}
    </div>
  );
}
