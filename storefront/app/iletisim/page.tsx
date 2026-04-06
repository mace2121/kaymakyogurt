import type { Metadata } from "next";

import { ContactPageContent } from "@/components/contact/contact-page-content";
import { getStorefrontContactSettings } from "@/lib/medusa/contact-settings";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "İletişim",
  description:
    "Adres, telefon, e-posta, sosyal medya ve iletişim formu ile sipariş ve destek taleplerini iletebilirsin.",
  path: "/iletisim",
});

export default async function ContactPage() {
  const settings = await getStorefrontContactSettings();

  return <ContactPageContent settings={settings} />;
}
