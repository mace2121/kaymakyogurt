import type { Metadata } from "next";

import { StructuredContentPage } from "@/components/content/structured-content-page";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Gizlilik ve Kullanım Şartları",
  description:
    "Kişisel verilerin kullanımı, site kullanım esasları ve temel gizlilik politikası bu sayfada özetlenir.",
  path: "/gizlilik-ve-kullanim-sartlari",
});

export default async function PrivacyAndTermsPage() {
  const page = await getStorefrontContentPage("gizlilik-ve-kullanim-sartlari");

  return <StructuredContentPage page={page} />;
}
