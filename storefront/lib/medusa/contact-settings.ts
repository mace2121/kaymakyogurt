import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaContactSettingsResponse,
  StorefrontContactInfoItem,
  StorefrontContactSettings,
  StorefrontContactSocialLink,
  StorefrontLink,
} from "@/lib/medusa/types";

const DEFAULT_CONTACT_SETTINGS: StorefrontContactSettings = {
  eyebrow: "İletişim",
  title: "Sipariş ve destek için bize ulaşın",
  description:
    "Sipariş, teslimat, ürün içeriği ve kurumsal talepler için mesajlarınızı tek form üzerinden iletebilirsiniz.",
  infoItems: [
    {
      label: "Adres",
      value: "Diyarbakır merkez operasyon bölgesi",
      description:
        "Günlük sevkiyat planına göre hazırlık ve teslimat çıkışı bu merkezden yönetilir.",
    },
    {
      label: "Telefon",
      value: "0505 811 08 21",
      href: "tel:05058110821",
      description: "Sipariş ve teslimat soruları için hızlı destek hattı.",
    },
    {
      label: "E-posta",
      value: "destek@kaymakyogurt.com",
      href: "mailto:destek@kaymakyogurt.com",
      description: "Kurumsal talepler ve yazılı geri dönüş gereken konular için.",
    },
  ],
  socials: [
    { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
    { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
    { label: "YouTube", href: "https://youtube.com", icon: "youtube" },
  ],
  whatsapp: {
    href: "https://wa.me/905058110821",
    label: "WhatsApp ile iletişime geç",
  },
  formTitle: "Mesaj gönder",
  formDescription:
    "Bu form Medusa paneline düşecek iletişim kayıtlarına göre kurgulandı. Sipariş numarası varsa eklemeniz süreci hızlandırır.",
  subjectOptions: [
    "Sipariş desteği",
    "Teslimat sorusu",
    "Ürün içeriği",
    "İade / eksik ürün",
    "Kurumsal iş birliği",
  ],
  successMessage:
    "Mesajınız alındı. Medusa panel entegrasyonu aktif olduğunda bu kayıt destek akışında izlenecek.",
};

const MEDUSA_CONTACT_SETTINGS_PATH =
  process.env.MEDUSA_CONTACT_SETTINGS_PATH ?? "/store/storefront/settings/contact";

function normalizeLink(link: Partial<StorefrontLink> | undefined, fallback: StorefrontLink) {
  if (!link?.href || !link.label) {
    return fallback;
  }

  return {
    href: link.href,
    label: link.label,
  };
}

function normalizeInfoItems(items: MedusaContactSettingsResponse["infoItems"]) {
  if (!items?.length) {
    return DEFAULT_CONTACT_SETTINGS.infoItems;
  }

  const normalized = items
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.label && item?.value))
    .map((item, index) => {
      const fallback =
        DEFAULT_CONTACT_SETTINGS.infoItems[index % DEFAULT_CONTACT_SETTINGS.infoItems.length];

      return {
        label: item.label ?? fallback.label,
        value: item.value ?? fallback.value,
        href: item.href ?? fallback.href,
        description: item.description ?? fallback.description,
      } satisfies StorefrontContactInfoItem;
    });

  return normalized.length > 0 ? normalized : DEFAULT_CONTACT_SETTINGS.infoItems;
}

function normalizeSocials(socials: MedusaContactSettingsResponse["socials"]) {
  if (!socials?.length) {
    return DEFAULT_CONTACT_SETTINGS.socials;
  }

  const normalized = socials
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.label && item?.href && item?.icon))
    .map(
      (item) =>
        ({
          label: item.label!,
          href: item.href!,
          icon: item.icon!,
        }) satisfies StorefrontContactSocialLink,
    );

  return normalized.length > 0 ? normalized : DEFAULT_CONTACT_SETTINGS.socials;
}

export async function getStorefrontContactSettings(): Promise<StorefrontContactSettings> {
  if (!hasMedusaBackend()) {
    return DEFAULT_CONTACT_SETTINGS;
  }

  // Expected Medusa response shape:
  // {
  //   eyebrow,
  //   title,
  //   description,
  //   infoItems: [{ label, value, href, description }],
  //   socials: [{ label, href, icon }],
  //   whatsapp: { href, label },
  //   formTitle,
  //   formDescription,
  //   subjectOptions,
  //   successMessage
  // }
  const response = await medusaFetch<MedusaContactSettingsResponse>(MEDUSA_CONTACT_SETTINGS_PATH, {
    cache: "no-store",
  });

  if (!response) {
    return DEFAULT_CONTACT_SETTINGS;
  }

  return {
    eyebrow: response.eyebrow ?? DEFAULT_CONTACT_SETTINGS.eyebrow,
    title: response.title ?? DEFAULT_CONTACT_SETTINGS.title,
    description: response.description ?? DEFAULT_CONTACT_SETTINGS.description,
    infoItems: normalizeInfoItems(response.infoItems),
    socials: normalizeSocials(response.socials),
    whatsapp: normalizeLink(response.whatsapp, DEFAULT_CONTACT_SETTINGS.whatsapp),
    formTitle: response.formTitle ?? DEFAULT_CONTACT_SETTINGS.formTitle,
    formDescription: response.formDescription ?? DEFAULT_CONTACT_SETTINGS.formDescription,
    subjectOptions:
      response.subjectOptions?.filter(Boolean).length
        ? response.subjectOptions.filter(Boolean)
        : DEFAULT_CONTACT_SETTINGS.subjectOptions,
    successMessage: response.successMessage ?? DEFAULT_CONTACT_SETTINGS.successMessage,
  };
}
