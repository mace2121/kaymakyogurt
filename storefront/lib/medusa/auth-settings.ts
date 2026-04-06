import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaAuthSettingsResponse,
  StorefrontAuthSettings,
  StorefrontSocialAuthButton,
} from "@/lib/medusa/types";

const DEFAULT_AUTH_SETTINGS: StorefrontAuthSettings = {
  socialButtons: [
    {
      provider: "google",
      label: "Google ile giriş yap",
      href: "/api/auth/google",
      enabled: true,
    },
  ],
};

const MEDUSA_AUTH_SETTINGS_PATH =
  process.env.MEDUSA_AUTH_SETTINGS_PATH ?? "/store/storefront/settings/auth";

function normalizeSocialButtons(
  buttons: MedusaAuthSettingsResponse["socialButtons"],
): StorefrontSocialAuthButton[] {
  if (!buttons?.length) {
    return DEFAULT_AUTH_SETTINGS.socialButtons;
  }

  const normalized = buttons
    .filter(
      (button): button is NonNullable<typeof button> =>
        Boolean(button?.provider && button?.label && button?.href),
    )
    .map((button) => ({
      provider: button.provider!,
      label: button.label!,
      href: button.href!,
      enabled: button.enabled !== false,
    }));

  return normalized.length > 0 ? normalized : DEFAULT_AUTH_SETTINGS.socialButtons;
}

export async function getStorefrontAuthSettings(): Promise<StorefrontAuthSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_AUTH_SETTINGS;
  }

  // Expected Medusa response shape:
  // {
  //   socialButtons: [{ provider, label, href, enabled }]
  // }
  const response = await medusaFetch<MedusaAuthSettingsResponse>(MEDUSA_AUTH_SETTINGS_PATH);

  if (!response) {
    return DEFAULT_AUTH_SETTINGS;
  }

  return {
    socialButtons: normalizeSocialButtons(response.socialButtons),
  };
}
