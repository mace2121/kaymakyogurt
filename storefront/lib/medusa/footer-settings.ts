import creditCardsFile from "@/app/credit-cards.webp";
import logoFile from "@/app/logo.png";
import { getMedusaBackendUrl, hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaFooterSettingsResponse,
  StorefrontFooterColumn,
  StorefrontFooterSettings,
  StorefrontImageAsset,
  StorefrontLink,
} from "@/lib/medusa/types";
import { resolveManagedImageSource } from "@/lib/utils";

const DEFAULT_FOOTER_SETTINGS: StorefrontFooterSettings = {
  logo: {
    src: logoFile.src,
    alt: "Kaymak Yoğurt logosu",
    href: "/",
    width: logoFile.width,
    height: logoFile.height,
  },
  description:
    "Doğal üretim anlayışımızla, bu toprakların gerçek lezzetini sofralarınıza taşıyoruz.",
  columns: [
    {
      title: "Alışveriş bilgileri",
      links: [
        { href: "/hesabim", label: "Hesabım" },
        { href: "/hesabim/siparisler", label: "Sipariş Takibi" },
        { href: "/hesabim/iade-taleplerim", label: "İade Taleplerim" },
        { href: "/hesabim/odeme-yontemleri", label: "Ödeme Seçenekleri" },
      ],
    },
    {
      title: "Müşteri Hizmetleri",
      links: [
        { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi" },
        { href: "/sikca-sorulan-sorular", label: "Sıkça Sorulan Sorular" },
        {
          href: "/gizlilik-ve-kullanim-sartlari",
          label: "Gizlilik ve Kullanım Şartları",
        },
        { href: "/iade-bilgileri", label: "İade Bilgileri" },
      ],
    },
    {
      title: "Kurumsal",
      links: [
        { href: "/hakkimizda", label: "Hakkımızda" },
        { href: "/haberler", label: "Haberler" },
        { href: "/iletisim", label: "İletişim" },
      ],
    },
  ],
  paymentImage: {
    src: creditCardsFile.src,
    alt: "Visa, Mastercard, American Express ve PayPal",
    width: creditCardsFile.width,
    height: creditCardsFile.height,
  },
  copyrightLabel: "© Kaymak Yoğurt 2026 | Provided by",
  providerLabel: "Macework",
  providerHref: "https://macework.net",
};

const MEDUSA_FOOTER_SETTINGS_PATH =
  process.env.MEDUSA_FOOTER_SETTINGS_PATH ?? "/store/storefront/settings/footer";

function normalizeLink(link: Partial<StorefrontLink> | undefined, fallback: StorefrontLink) {
  if (!link?.href || !link.label) {
    return fallback;
  }

  return {
    href: link.href,
    label: link.label,
  };
}

function normalizeImageAsset(
  asset: Partial<StorefrontImageAsset> | undefined,
  fallback: StorefrontImageAsset,
): StorefrontImageAsset {
  if (!asset?.src) {
    return fallback;
  }

  const backendUrl = getMedusaBackendUrl();
  const normalizedSrc = resolveManagedImageSource(asset.src, backendUrl);

  return {
    src: normalizedSrc,
    alt: asset.alt ?? fallback.alt,
    width: asset.width ?? fallback.width,
    height: asset.height ?? fallback.height,
  };
}

function normalizeColumns(
  columns: MedusaFooterSettingsResponse["columns"],
): StorefrontFooterColumn[] {
  if (!columns?.length) {
    return DEFAULT_FOOTER_SETTINGS.columns;
  }

  const normalized = columns
    .filter((column): column is NonNullable<typeof column> => Boolean(column?.title))
    .map((column, index) => {
      const fallback =
        DEFAULT_FOOTER_SETTINGS.columns[index % DEFAULT_FOOTER_SETTINGS.columns.length];

      return {
        title: column.title ?? fallback.title,
        links:
          column.links && column.links.length > 0
            ? column.links
                .filter((link): link is NonNullable<typeof link> => Boolean(link))
                .map((link, linkIndex) =>
                  normalizeLink(link, fallback.links[linkIndex % fallback.links.length]),
                )
            : fallback.links,
      };
    });

  return normalized.length > 0 ? normalized : DEFAULT_FOOTER_SETTINGS.columns;
}

function normalizeLogo(logo: MedusaFooterSettingsResponse["logo"]) {
  if (!logo?.src) {
    return DEFAULT_FOOTER_SETTINGS.logo;
  }

  const normalizedAsset = normalizeImageAsset(logo, DEFAULT_FOOTER_SETTINGS.logo);

  return {
    ...normalizedAsset,
    href: logo.href ?? DEFAULT_FOOTER_SETTINGS.logo.href,
  };
}

export async function getStorefrontFooterSettings(): Promise<StorefrontFooterSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_FOOTER_SETTINGS;
  }

  // Expected Medusa response shape:
  // {
  //   logo: { src, alt, href, width, height },
  //   description,
  //   columns: [{ title, links: [{ label, href }] }],
  //   paymentImage: { src, alt, width, height },
  //   copyrightLabel,
  //   providerLabel,
  //   providerHref
  // }
  const response = await medusaFetch<MedusaFooterSettingsResponse>(MEDUSA_FOOTER_SETTINGS_PATH, {
    cache: "no-store",
  });

  if (!response) {
    return DEFAULT_FOOTER_SETTINGS;
  }

  return {
    logo: normalizeLogo(response.logo),
    description: response.description ?? DEFAULT_FOOTER_SETTINGS.description,
    columns: normalizeColumns(response.columns),
    paymentImage: normalizeImageAsset(response.paymentImage, DEFAULT_FOOTER_SETTINGS.paymentImage),
    copyrightLabel: response.copyrightLabel ?? DEFAULT_FOOTER_SETTINGS.copyrightLabel,
    providerLabel: response.providerLabel ?? DEFAULT_FOOTER_SETTINGS.providerLabel,
    providerHref: response.providerHref ?? DEFAULT_FOOTER_SETTINGS.providerHref,
  };
}
