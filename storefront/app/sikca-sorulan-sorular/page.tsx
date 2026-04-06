import type { Metadata } from "next";

import { StructuredContentPage } from "@/components/content/structured-content-page";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sıkça Sorulan Sorular",
  description:
    "Teslimat, saklama, sipariş ve ödeme süreçlerinde en çok sorulan soruların kısa yanıtlarına ulaş.",
  path: "/sikca-sorulan-sorular",
});

export default async function FrequentlyAskedQuestionsPage() {
  const page = await getStorefrontContentPage("sikca-sorulan-sorular");

  return <StructuredContentPage page={page} />;
}
