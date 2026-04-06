import type { MetadataRoute } from "next";

import { getStorefrontCatalog } from "@/lib/medusa/catalog";
import { getStorefrontNewsArticles } from "@/lib/medusa/news";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ categories, products }, newsArticles] = await Promise.all([
    getStorefrontCatalog(),
    getStorefrontNewsArticles(),
  ]);

  const now = new Date();

  const staticRoutes = [
    "/",
    "/urunler",
    "/haberler",
    "/iletisim",
    "/hakkimizda",
    "/mesafeli-satis-sozlesmesi",
    "/sikca-sorulan-sorular",
    "/gizlilik-ve-kullanim-sartlari",
    "/iade-bilgileri",
  ];

  return [
    ...staticRoutes.map((path) => ({
      url: absoluteUrl(path),
      lastModified: now,
      changeFrequency: path === "/" ? ("daily" as const) : ("weekly" as const),
      priority: path === "/" ? 1 : 0.7,
    })),
    ...categories.map((category) => ({
      url: absoluteUrl(`/kategori/${category.slug}`),
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: absoluteUrl(`/urun/${product.slug}`),
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...newsArticles.map((article) => ({
      url: absoluteUrl(`/haberler/${article.slug}`),
      lastModified: new Date(article.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
