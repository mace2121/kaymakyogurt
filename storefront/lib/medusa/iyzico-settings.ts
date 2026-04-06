import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaIyzicoPublicSettingsResponse,
  StorefrontIyzicoPublicSettings,
} from "@/lib/medusa/types";

const DEFAULT_IYZICO_SETTINGS: StorefrontIyzicoPublicSettings = {
  enabled: false,
  label: "Kredi karti ile ode",
  providerId: "pp_system_default",
  installment: 1,
  requireIdentityNumber: true,
};

const MEDUSA_IYZICO_SETTINGS_PATH =
  process.env.MEDUSA_IYZICO_SETTINGS_PATH ?? "/store/storefront/integrations/iyzico";

export async function getStorefrontIyzicoPublicSettings(): Promise<StorefrontIyzicoPublicSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_IYZICO_SETTINGS;
  }

  const response = await medusaFetch<MedusaIyzicoPublicSettingsResponse>(
    MEDUSA_IYZICO_SETTINGS_PATH,
    {
      cache: "no-store",
    },
  );

  if (!response) {
    return DEFAULT_IYZICO_SETTINGS;
  }

  return {
    enabled: response.enabled === true,
    label: response.label || DEFAULT_IYZICO_SETTINGS.label,
    providerId: response.providerId || DEFAULT_IYZICO_SETTINGS.providerId,
    installment:
      typeof response.installment === "number"
        ? response.installment
        : DEFAULT_IYZICO_SETTINGS.installment,
    requireIdentityNumber:
      response.requireIdentityNumber ?? DEFAULT_IYZICO_SETTINGS.requireIdentityNumber,
  };
}
