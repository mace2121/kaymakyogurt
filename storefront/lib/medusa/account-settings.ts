import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaAccountSettingsResponse,
  StorefrontAccountSettings,
  StorefrontAccountSidebarItem,
  StorefrontLink,
} from "@/lib/medusa/types";

const DEFAULT_ACCOUNT_SETTINGS: StorefrontAccountSettings = {
  eyebrow: "Hesabım",
  title: "Siparişlerini ve ayarlarını tek alandan yönet",
  description:
    "Profil bilgileri, sipariş geçmişi, adresler, ödeme tercihleri ve destek akışları aynı panel içinde yönetilebilir.",
  navigation: [
    { href: "/hesabim", label: "Profil ve hesap", icon: "user" },
    { href: "/hesabim/siparisler", label: "Siparişlerim", icon: "package" },
    { href: "/hesabim/iade-taleplerim", label: "İade taleplerim", icon: "rotate-ccw" },
    { href: "/hesabim/adresler", label: "Adreslerim", icon: "map-pin" },
    { href: "/hesabim/odeme-yontemleri", label: "Ödeme yöntemleri", icon: "credit-card" },
    { href: "/hesabim/cikis", label: "Çıkış yap", icon: "log-out", action: "logout" },
  ],
  supportTitle: "Desteğe mi ihtiyacın var?",
  supportDescription:
    "Sipariş, teslimat veya iade süreçlerinde hızlı yönlendirme için destek alanına geçebilirsin.",
  supportLink: {
    href: "/iletisim",
    label: "İletişime git",
  },
};

const MEDUSA_ACCOUNT_SETTINGS_PATH =
  process.env.MEDUSA_ACCOUNT_SETTINGS_PATH ?? "/store/storefront/settings/account";

function normalizeLink(link: Partial<StorefrontLink> | undefined, fallback: StorefrontLink) {
  if (!link?.href || !link.label) {
    return fallback;
  }

  return {
    href: link.href,
    label: link.label,
  };
}

function normalizeNavigation(
  items: MedusaAccountSettingsResponse["navigation"],
): StorefrontAccountSidebarItem[] {
  if (!items?.length) {
    return DEFAULT_ACCOUNT_SETTINGS.navigation;
  }

  const normalized = items
    .filter(
      (item): item is NonNullable<typeof item> =>
        Boolean(
          item?.label &&
            item?.icon &&
            (((item.action ??
              (item.icon === "log-out" || item.href === "/hesabim/cikis" ? "logout" : "link")) ===
              "logout") ||
              item?.href),
        ),
    )
    .map((item) => ({
      href: item.href,
      label: item.label!,
      icon: item.icon!,
      action: item.action ?? (item.icon === "log-out" || item.href === "/hesabim/cikis" ? "logout" : "link"),
    }));

  return normalized.length > 0 ? normalized : DEFAULT_ACCOUNT_SETTINGS.navigation;
}

export async function getStorefrontAccountSettings(): Promise<StorefrontAccountSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_ACCOUNT_SETTINGS;
  }

  // Expected Medusa response shape:
  // {
  //   eyebrow,
  //   title,
  //   description,
  //   navigation: [{ href?, label, icon, action }],
  //   supportTitle,
  //   supportDescription,
  //   supportLink: { href, label }
  // }
  const response = await medusaFetch<MedusaAccountSettingsResponse>(MEDUSA_ACCOUNT_SETTINGS_PATH);

  if (!response) {
    return DEFAULT_ACCOUNT_SETTINGS;
  }

  return {
    eyebrow: response.eyebrow ?? DEFAULT_ACCOUNT_SETTINGS.eyebrow,
    title: response.title ?? DEFAULT_ACCOUNT_SETTINGS.title,
    description: response.description ?? DEFAULT_ACCOUNT_SETTINGS.description,
    navigation: normalizeNavigation(response.navigation),
    supportTitle: response.supportTitle ?? DEFAULT_ACCOUNT_SETTINGS.supportTitle,
    supportDescription: response.supportDescription ?? DEFAULT_ACCOUNT_SETTINGS.supportDescription,
    supportLink: normalizeLink(response.supportLink, DEFAULT_ACCOUNT_SETTINGS.supportLink),
  };
}
