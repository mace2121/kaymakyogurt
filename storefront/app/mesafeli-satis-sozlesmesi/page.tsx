import type { Metadata } from "next";

import { StructuredContentPage } from "@/components/content/structured-content-page";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Mesafeli Satış Sözleşmesi",
  description:
    "Siparişin kurulması, ödeme, teslimat ve bozulabilir ürün istisnaları gibi yasal başlıklar bu sayfada yer alır.",
  path: "/mesafeli-satis-sozlesmesi",
});

export default async function DistanceSalesAgreementPage() {
  const page = await getStorefrontContentPage("mesafeli-satis-sozlesmesi");

  return <StructuredContentPage page={page} />;
}
