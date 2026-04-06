import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaSubpageSidebarSettingsResponse,
  StorefrontSidebarNavGroup,
  StorefrontSidebarNavItem,
  StorefrontSubpageSidebarSettings,
} from "@/lib/medusa/types";

const DEFAULT_SUBPAGE_SIDEBAR_SETTINGS: StorefrontSubpageSidebarSettings = {
  groups: [
    {
      items: [
        { href: "/hesabim", label: "Hesabım" },
        { href: "/hesabim/siparisler", label: "Sipariş Takibi" },
        { href: "/hesabim/iade-taleplerim", label: "İade Taleplerim" },
        { href: "/hesabim/odeme-yontemleri", label: "Ödeme Seçenekleri" },
      ],
    },
    {
      items: [
        { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi" },
        { href: "/sikca-sorulan-sorular", label: "Sıkça Sorulan Sorular" },
        { href: "/gizlilik-ve-kullanim-sartlari", label: "Gizlilik ve Kullanım Şartları" },
        { href: "/iade-bilgileri", label: "İade Bilgileri" },
      ],
    },
    {
      items: [
        { href: "/hakkimizda", label: "Hakkımızda" },
        { href: "/haberler", label: "Haberler" },
        { href: "/iletisim", label: "İletişim" },
      ],
    },
  ],
};

const MEDUSA_SUBPAGE_SIDEBAR_SETTINGS_PATH =
  process.env.MEDUSA_SUBPAGE_SIDEBAR_SETTINGS_PATH ?? "/store/storefront/settings/subpage-sidebar";

function normalizeItem(
  item: Partial<StorefrontSidebarNavItem> | undefined,
  fallback: StorefrontSidebarNavItem,
): StorefrontSidebarNavItem {
  if (!item?.href || !item.label) {
    return fallback;
  }

  return {
    href: item.href,
    label: item.label,
  };
}

function normalizeGroups(
  groups: MedusaSubpageSidebarSettingsResponse["groups"],
): StorefrontSidebarNavGroup[] {
  if (!groups?.length) {
    return DEFAULT_SUBPAGE_SIDEBAR_SETTINGS.groups;
  }

  const normalized = groups.map((group, groupIndex) => {
    const fallbackGroup =
      DEFAULT_SUBPAGE_SIDEBAR_SETTINGS.groups[
        groupIndex % DEFAULT_SUBPAGE_SIDEBAR_SETTINGS.groups.length
      ];

    const items =
      group.items?.length
        ? group.items
            .filter((item): item is NonNullable<typeof item> => Boolean(item))
            .map((item, itemIndex) =>
              normalizeItem(item, fallbackGroup.items[itemIndex % fallbackGroup.items.length]),
            )
        : fallbackGroup.items;

    return { items };
  });

  return normalized.length > 0 ? normalized : DEFAULT_SUBPAGE_SIDEBAR_SETTINGS.groups;
}

export async function getStorefrontSubpageSidebarSettings(): Promise<StorefrontSubpageSidebarSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_SUBPAGE_SIDEBAR_SETTINGS;
  }

  // Expected Medusa response shape:
  // {
  //   groups: [
  //     {
  //       items: [{ href, label }]
  //     }
  //   ]
  // }
  const response = await medusaFetch<MedusaSubpageSidebarSettingsResponse>(
    MEDUSA_SUBPAGE_SIDEBAR_SETTINGS_PATH,
  );

  if (!response) {
    return DEFAULT_SUBPAGE_SIDEBAR_SETTINGS;
  }

  return {
    groups: normalizeGroups(response.groups),
  };
}
