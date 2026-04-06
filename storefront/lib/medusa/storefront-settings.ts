import logoFile from "@/app/logo.png";
import { getMedusaBackendUrl, hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaHeaderSettingsResponse,
  StorefrontAccountMenuItem,
  StorefrontHeaderSettings,
  StorefrontMobileNavItem,
  StorefrontNavigationItem,
} from "@/lib/medusa/types";
import { resolveManagedImageSource } from "@/lib/utils";

const DEFAULT_HEADER_SETTINGS: StorefrontHeaderSettings = {
  topAnnouncement: "Köyden sofranıza uzanan doğal tatlar.",
  supportLine: "Destek hattı: 0505 811 08 21",
  logo: {
    src: logoFile.src,
    alt: "Kaymak Yoğurt logosu",
    href: "/",
    width: logoFile.width,
    height: logoFile.height,
  },
  navigation: [
    { href: "/kategori/yogurt", label: "Yoğurt" },
    { href: "/kategori/peynir", label: "Peynir" },
    { href: "/kategori/sut", label: "Süt" },
    { href: "/kategori/yumurta", label: "Yumurta" },
    { href: "/kategori/tereyagi", label: "Tereyağı" },
    { href: "/kategori/torak", label: "Torak" },
  ],
  accountMenu: [
    { href: "/hesabim", label: "Hesabım", icon: "user" },
    { href: "/hesabim/siparisler", label: "Siparişlerim", icon: "package" },
    { href: "/hesabim/odeme-yontemleri", label: "Ödeme yöntemleri", icon: "credit-card" },
    { href: "/hesabim/adresler", label: "Adreslerim", icon: "map-pin" },
    { href: "/hesabim/cikis", label: "Çıkış yap", icon: "log-out", action: "logout" },
  ],
  mobileBottomNav: [
    { href: "/", label: "Ana Sayfa", icon: "house", action: "link" },
    { href: "/urunler", label: "Ürünler", icon: "layout-grid", action: "link" },
    { href: "/hesabim", label: "Hesabım", icon: "user", action: "link" },
    { label: "Sepet", icon: "shopping-bag", action: "cart" },
  ],
};

const MEDUSA_HEADER_SETTINGS_PATH =
  process.env.MEDUSA_HEADER_SETTINGS_PATH ?? "/store/storefront/settings/header";

function normalizeNavigation(
  navigation: MedusaHeaderSettingsResponse["navigation"],
): StorefrontNavigationItem[] {
  if (!navigation?.length) {
    return DEFAULT_HEADER_SETTINGS.navigation;
  }

  const normalized = navigation
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.href && item?.label))
    .map((item) => ({
      href: item.href!,
      label: item.label!,
    }));

  return normalized.length > 0 ? normalized : DEFAULT_HEADER_SETTINGS.navigation;
}

function normalizeAccountMenu(
  accountMenu: MedusaHeaderSettingsResponse["accountMenu"],
): StorefrontAccountMenuItem[] {
  if (!accountMenu?.length) {
    return DEFAULT_HEADER_SETTINGS.accountMenu;
  }

  const normalized = accountMenu
    .filter(
      (item): item is NonNullable<typeof item> =>
        Boolean(
          item?.label &&
            (((item.action ??
              (item.icon === "log-out" || item.href === "/hesabim/cikis" ? "logout" : "link")) ===
              "logout") ||
              item?.href),
        ),
    )
    .map((item) => ({
      href: item.href,
      label: item.label!,
      icon: item.icon,
      action: item.action ?? (item.icon === "log-out" || item.href === "/hesabim/cikis" ? "logout" : "link"),
    }));

  return normalized.length > 0 ? normalized : DEFAULT_HEADER_SETTINGS.accountMenu;
}

function normalizeMobileBottomNav(
  mobileBottomNav: MedusaHeaderSettingsResponse["mobileBottomNav"],
): StorefrontMobileNavItem[] {
  if (!mobileBottomNav?.length) {
    return DEFAULT_HEADER_SETTINGS.mobileBottomNav;
  }

  const normalized = mobileBottomNav
    .filter(
      (item): item is NonNullable<typeof item> =>
        Boolean(item?.label && item?.icon && ((item.action ?? "link") === "cart" || item?.href)),
    )
    .map((item, index) => {
      const fallback =
        DEFAULT_HEADER_SETTINGS.mobileBottomNav[index % DEFAULT_HEADER_SETTINGS.mobileBottomNav.length];

      return {
        label: item.label ?? fallback.label,
        icon: item.icon ?? fallback.icon,
        href: item.href ?? fallback.href,
        action: item.action ?? fallback.action,
      };
    });

  return normalized.length > 0 ? normalized : DEFAULT_HEADER_SETTINGS.mobileBottomNav;
}

function normalizeLogo(logo: MedusaHeaderSettingsResponse["logo"]) {
  if (!logo?.src) {
    return DEFAULT_HEADER_SETTINGS.logo;
  }

  const backendUrl = getMedusaBackendUrl();
  const normalizedSrc = resolveManagedImageSource(logo.src, backendUrl);

  return {
    src: normalizedSrc,
    alt: logo.alt ?? DEFAULT_HEADER_SETTINGS.logo.alt,
    href: logo.href ?? DEFAULT_HEADER_SETTINGS.logo.href,
    width: logo.width ?? DEFAULT_HEADER_SETTINGS.logo.width,
    height: logo.height ?? DEFAULT_HEADER_SETTINGS.logo.height,
  };
}

export async function getStorefrontHeaderSettings(): Promise<StorefrontHeaderSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_HEADER_SETTINGS;
  }

  // Expected Medusa response shape:
  // {
  //   topAnnouncement: string,
  //   supportLine: string,
  //   logo: { src, alt, href, width, height },
  //   navigation: [{ href, label }],
  //   accountMenu: [{ href?, label, icon, action }],
  //   mobileBottomNav: [{ label, icon, href?, action }]
  // }
  const response = await medusaFetch<MedusaHeaderSettingsResponse>(MEDUSA_HEADER_SETTINGS_PATH, {
    cache: "no-store",
  });

  if (!response) {
    return DEFAULT_HEADER_SETTINGS;
  }

  return {
    topAnnouncement: response.topAnnouncement ?? DEFAULT_HEADER_SETTINGS.topAnnouncement,
    supportLine: response.supportLine ?? DEFAULT_HEADER_SETTINGS.supportLine,
    logo: normalizeLogo(response.logo),
    navigation: normalizeNavigation(response.navigation),
    accountMenu: normalizeAccountMenu(response.accountMenu),
    mobileBottomNav: normalizeMobileBottomNav(response.mobileBottomNav),
  };
}
