import type { Metadata } from "next";

import { CartPageContent } from "@/components/cart/cart-page-content";
import { PageIntro } from "@/components/content/page-intro";
import { getStorefrontContentPage } from "@/lib/medusa/content-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sepet",
  description: "Sepetindeki ürünleri gözden geçir ve ödemeye hazırlan.",
  path: "/sepet",
  noIndex: true,
});

export default async function CartPage() {
  const page = await getStorefrontContentPage("sepet");

  return (
    <div className="space-y-6">
      <PageIntro description={page.description} eyebrow={page.eyebrow} title={page.title} />
      <CartPageContent />
    </div>
  );
}
