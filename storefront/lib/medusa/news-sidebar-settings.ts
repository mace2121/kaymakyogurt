import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaNewsSidebarSettingsResponse,
  StorefrontNewsSidebarSettings,
} from "@/lib/medusa/types";

const DEFAULT_NEWS_SIDEBAR_SETTINGS: StorefrontNewsSidebarSettings = {
  latestArticlesEyebrow: "Son haberler",
  latestArticlesTitle: "Güncel başlıklar",
  latestArticlesDescription:
    "En son yayınlanan haber ve blog içeriklerini bu alanda öne çıkar.",
  popularProductsEyebrow: "Popüler ürünler",
  popularProductsTitle: "Vitrindeki seçimler",
  popularProductsDescription:
    "Haber akışıyla birlikte öne çıkarmak istediğin ürünleri bu blokta göster.",
};

const MEDUSA_NEWS_SIDEBAR_SETTINGS_PATH =
  process.env.MEDUSA_NEWS_SIDEBAR_SETTINGS_PATH ?? "/store/storefront/settings/news-sidebar";

export async function getStorefrontNewsSidebarSettings(): Promise<StorefrontNewsSidebarSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_NEWS_SIDEBAR_SETTINGS;
  }

  const response = await medusaFetch<MedusaNewsSidebarSettingsResponse>(
    MEDUSA_NEWS_SIDEBAR_SETTINGS_PATH,
    {
      cache: "no-store",
    },
  );

  if (!response) {
    return DEFAULT_NEWS_SIDEBAR_SETTINGS;
  }

  return {
    latestArticlesEyebrow:
      response.latestArticlesEyebrow ?? DEFAULT_NEWS_SIDEBAR_SETTINGS.latestArticlesEyebrow,
    latestArticlesTitle:
      response.latestArticlesTitle ?? DEFAULT_NEWS_SIDEBAR_SETTINGS.latestArticlesTitle,
    latestArticlesDescription:
      response.latestArticlesDescription ??
      DEFAULT_NEWS_SIDEBAR_SETTINGS.latestArticlesDescription,
    popularProductsEyebrow:
      response.popularProductsEyebrow ?? DEFAULT_NEWS_SIDEBAR_SETTINGS.popularProductsEyebrow,
    popularProductsTitle:
      response.popularProductsTitle ?? DEFAULT_NEWS_SIDEBAR_SETTINGS.popularProductsTitle,
    popularProductsDescription:
      response.popularProductsDescription ??
      DEFAULT_NEWS_SIDEBAR_SETTINGS.popularProductsDescription,
  };
}
