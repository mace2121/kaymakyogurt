import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaCheckoutDisplaySettingsResponse,
  StorefrontCheckoutDisplayOverride,
  StorefrontCheckoutDisplaySettings,
} from "@/lib/medusa/types";

const DEFAULT_CHECKOUT_DISPLAY_SETTINGS: StorefrontCheckoutDisplaySettings = {
  shippingOptionOverrides: [],
  paymentProviderOverrides: [
    {
      id: "pp_system_default",
      label: "Kart ile odeme",
      description: "Aktif odeme altyapiniz uzerinden guvenli odeme alinir.",
    },
  ],
};

function normalizeOverrides(
  overrides: MedusaCheckoutDisplaySettingsResponse["shippingOptionOverrides"],
  fallback: StorefrontCheckoutDisplayOverride[],
) {
  if (!overrides?.length) {
    return fallback;
  }

  const normalized = overrides
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.id && item?.label))
    .map((item) => ({
      id: item.id!,
      label: item.label!,
      description: item.description,
    }));

  return normalized.length > 0 ? normalized : fallback;
}

export async function getStorefrontCheckoutDisplaySettings() {
  if (!hasMedusaBackend()) {
    return DEFAULT_CHECKOUT_DISPLAY_SETTINGS;
  }

  const response = await medusaFetch<MedusaCheckoutDisplaySettingsResponse>(
    "/store/storefront/settings/checkout-display",
    {
      cache: "no-store",
    },
  );

  if (!response) {
    return DEFAULT_CHECKOUT_DISPLAY_SETTINGS;
  }

  return {
    shippingOptionOverrides: normalizeOverrides(
      response.shippingOptionOverrides,
      DEFAULT_CHECKOUT_DISPLAY_SETTINGS.shippingOptionOverrides,
    ),
    paymentProviderOverrides: normalizeOverrides(
      response.paymentProviderOverrides,
      DEFAULT_CHECKOUT_DISPLAY_SETTINGS.paymentProviderOverrides,
    ),
  };
}
