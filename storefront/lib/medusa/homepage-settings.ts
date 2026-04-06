import { getMedusaBackendUrl, hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaHomepageSettingsResponse,
  StorefrontHeroSlide,
  StorefrontHomepageSettings,
  StorefrontLink,
  StorefrontProductCollectionBlock,
} from "@/lib/medusa/types";
import { resolveManagedImageSource } from "@/lib/utils";

const DEFAULT_HOMEPAGE_SETTINGS: StorefrontHomepageSettings = {
  heroSlides: [
    {
      id: "hero-yogurt",
      categoryLabel: "Yoğurt",
      categorySlug: "yogurt",
      title: "Yoğurt seçkisiyle sofraya taze bir başlangıç yapın.",
      description:
        "Günlük dolum, güçlü kıvam ve doğal içerikle hazırlanan yoğurt ürünlerini tek alanda inceleyin.",
      cta: {
        label: "Ürünleri İncele",
        href: "/kategori/yogurt",
      },
      image: "/products/yogurt.svg",
      imageAlt: "Yoğurt seçkisi",
    },
    {
      id: "hero-peynir",
      categoryLabel: "Peynir",
      categorySlug: "peynir",
      title: "Peynir rafını kahvaltıya uygun güçlü tatlarla kurun.",
      description:
        "Ezine, lor ve köy peyniri gibi temel ürünleri sade bir vitrin içinde bir arada görün.",
      cta: {
        label: "Ürünleri İncele",
        href: "/kategori/peynir",
      },
      image: "/products/peynir.svg",
      imageAlt: "Peynir seçkisi",
    },
  ],
  productCollectionBlocks: [
    {
      id: "collection-yogurt",
      eyebrow: "Öne çıkan ürünler",
      title: "Yoğurt",
      cta: {
        label: "Tüm ürünleri gör",
        href: "/kategori/yogurt",
      },
      categorySlugs: ["yogurt"],
      limit: 4,
    },
    {
      id: "collection-peynir",
      eyebrow: "Öne çıkan ürünler",
      title: "Peynir",
      cta: {
        label: "Tüm ürünleri gör",
        href: "/kategori/peynir",
      },
      categorySlugs: ["peynir"],
      limit: 4,
    },
    {
      id: "collection-sut",
      eyebrow: "Öne çıkan ürünler",
      title: "Süt",
      cta: {
        label: "Tüm ürünleri gör",
        href: "/kategori/sut",
      },
      categorySlugs: ["sut"],
      limit: 4,
    },
    {
      id: "collection-yumurta",
      eyebrow: "Öne çıkan ürünler",
      title: "Yumurta",
      cta: {
        label: "Tüm ürünleri gör",
        href: "/kategori/yumurta",
      },
      categorySlugs: ["yumurta"],
      limit: 4,
    },
    {
      id: "collection-diger",
      eyebrow: "Öne çıkan ürünler",
      title: "Diğer ürünler",
      cta: {
        label: "Tüm ürünleri gör",
        href: "/urunler?group=diger-urunler",
      },
      categorySlugs: ["kahvalti", "tereyagi", "torak"],
      limit: 4,
    },
  ],
};

const EMPTY_HOMEPAGE_SETTINGS: StorefrontHomepageSettings = {
  heroSlides: [],
  productCollectionBlocks: [],
};

const MEDUSA_HOMEPAGE_SETTINGS_PATH =
  process.env.MEDUSA_HOMEPAGE_SETTINGS_PATH ?? "/store/storefront/settings/homepage";

function normalizeLink(link: Partial<StorefrontLink> | undefined, fallback: StorefrontLink) {
  if (!link?.href || !link.label) {
    return fallback;
  }

  return {
    href: link.href,
    label: link.label,
  };
}

function normalizeHeroSlides(
  heroSlides: MedusaHomepageSettingsResponse["heroSlides"],
): StorefrontHeroSlide[] {
  if (!heroSlides?.length) {
    return [];
  }

  const normalized = heroSlides
    .filter((slide): slide is NonNullable<typeof slide> => Boolean(slide))
    .map((slide, index) => {
      const fallbackHref = slide.categorySlug ? `/kategori/${slide.categorySlug}` : "/urunler";

      return {
        id: slide.id ?? `hero-slide-${index + 1}`,
        categoryLabel: slide.categoryLabel ?? "Kategori",
        categorySlug: slide.categorySlug ?? "",
        title: slide.title ?? "",
        description: slide.description ?? "",
        cta: normalizeLink(slide.cta, {
          label: "Ürünleri İncele",
          href: fallbackHref,
        }),
        image: resolveManagedImageSource(slide.image ?? "", getMedusaBackendUrl()),
        imageAlt: slide.imageAlt ?? slide.title ?? slide.categoryLabel ?? "Hero görseli",
      };
    })
    .filter((slide) => Boolean(slide.title || slide.image));

  return normalized;
}

function normalizeProductCollectionBlocks(
  blocks: MedusaHomepageSettingsResponse["productCollectionBlocks"],
): StorefrontProductCollectionBlock[] {
  if (!blocks?.length) {
    return [];
  }

  const normalized = blocks
    .filter((block): block is NonNullable<typeof block> => Boolean(block))
    .map((block, index) => {
      return {
        id: block.id ?? `collection-block-${index + 1}`,
        eyebrow: block.eyebrow ?? "Öne çıkan ürünler",
        title: block.title ?? "Ürünler",
        cta: normalizeLink(block.cta, {
          label: "Tüm ürünleri gör",
          href: "/urunler",
        }),
        categorySlugs: block.categorySlugs?.filter(Boolean) ?? [],
        limit: block.limit && block.limit > 0 ? block.limit : 4,
      };
    })
    .filter((block) => block.categorySlugs.length > 0);

  return normalized;
}

export async function getStorefrontHomepageSettings(): Promise<StorefrontHomepageSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_HOMEPAGE_SETTINGS;
  }

  // Expected Medusa response shape:
  // {
  //   heroSlides: [
  //     {
  //       id,
  //       categoryLabel,
  //       categorySlug,
  //       title,
  //       description,
  //       cta: { label, href },
  //       image,
  //       imageAlt
  //     }
  //   ],
  //   productCollectionBlocks: [
  //     {
  //       id,
  //       eyebrow,
  //       title,
  //       cta: { label, href },
  //       categorySlugs,
  //       limit
  //     }
  //   ]
  // }
  const response = await medusaFetch<MedusaHomepageSettingsResponse>(MEDUSA_HOMEPAGE_SETTINGS_PATH, {
    cache: "no-store",
  });

  if (!response) {
    return EMPTY_HOMEPAGE_SETTINGS;
  }

  return {
    heroSlides: normalizeHeroSlides(response.heroSlides),
    productCollectionBlocks: normalizeProductCollectionBlocks(response.productCollectionBlocks),
  };
}
