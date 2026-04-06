import type { Metadata } from "next";

import { StructuredContentPage } from "@/components/content/structured-content-page";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "İade Bilgileri",
  description:
    "Eksik, hasarlı veya teslimat koşuluna uymayan siparişlerde uygulanacak temel iade adımları burada yer alır.",
  path: "/iade-bilgileri",
});

export default async function ReturnInformationPage() {
  const page = await getStorefrontContentPage("iade-bilgileri");

  return <StructuredContentPage page={page} />;
}
