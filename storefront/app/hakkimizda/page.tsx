import type { Metadata } from "next";

import { StructuredContentPage } from "@/components/content/structured-content-page";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Hakkımızda",
  description:
    "Kaymak Yoğurt'un doğal üretim anlayışı, günlük tazelik disiplini ve sofraya uzanan marka hikâyesini keşfet.",
  path: "/hakkimizda",
});

export default async function AboutPage() {
  const page = await getStorefrontContentPage("hakkimizda");

  return <StructuredContentPage page={page} />;
}
