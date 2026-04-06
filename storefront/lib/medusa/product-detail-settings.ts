import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaProductDetailSettingsResponse,
  StorefrontProductDetailSettings,
} from "@/lib/medusa/types";

const DEFAULT_PRODUCT_DETAIL_SETTINGS: StorefrontProductDetailSettings = {
  globalSellingPoints: [
    "Sadece Diyarbakır İçi Aynı Gün Teslimat",
    "%100 Doğal & Katkısız Ürünler",
    "Günlük Üretim - Hızlı Teslimat",
  ],
  perProductSellingPoints: {},
};

const MEDUSA_PRODUCT_DETAIL_SETTINGS_PATH =
  process.env.MEDUSA_PRODUCT_DETAIL_SETTINGS_PATH ?? "/store/storefront/settings/product-detail";

function normalizeSettings(
  response: MedusaProductDetailSettingsResponse | null,
): StorefrontProductDetailSettings {
  if (!response) {
    return DEFAULT_PRODUCT_DETAIL_SETTINGS;
  }

  return {
    globalSellingPoints:
      response.globalSellingPoints?.filter(Boolean).length
        ? response.globalSellingPoints.filter(Boolean)
        : DEFAULT_PRODUCT_DETAIL_SETTINGS.globalSellingPoints,
    perProductSellingPoints: response.perProductSellingPoints ?? {},
  };
}

export async function getStorefrontProductSellingPoints(slug: string) {
  if (!hasMedusaBackend()) {
    return (
      DEFAULT_PRODUCT_DETAIL_SETTINGS.perProductSellingPoints?.[slug] ??
      DEFAULT_PRODUCT_DETAIL_SETTINGS.globalSellingPoints
    );
  }

  // Expected Medusa response shape:
  // {
  //   globalSellingPoints: ["apply to all products"],
  //   perProductSellingPoints: {
  //     "product-slug": ["apply only current product"]
  //   }
  // }
  const response = await medusaFetch<MedusaProductDetailSettingsResponse>(
    MEDUSA_PRODUCT_DETAIL_SETTINGS_PATH,
    {
      cache: "no-store",
    },
  );
  const settings = normalizeSettings(response);

  return settings.perProductSellingPoints?.[slug] ?? settings.globalSellingPoints;
}
