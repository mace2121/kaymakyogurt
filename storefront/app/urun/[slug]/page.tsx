import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchasePanel } from "@/components/product/product-purchase-panel";
import { ProductTabs } from "@/components/product/product-tabs";
import { JsonLdScript } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import {
  getStorefrontCatalog,
  getStorefrontProductBySlug,
  getStorefrontRelatedProducts,
} from "@/lib/medusa/catalog";
import { getStorefrontProductSellingPoints } from "@/lib/medusa/product-detail-settings";
import {
  getStorefrontProductReviews,
  getStorefrontProductReviewSession,
} from "@/lib/medusa/product-reviews";
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildProductJsonLd,
} from "@/lib/seo";
import { formatPrice } from "@/lib/utils";

type ProductDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const { products } = await getStorefrontCatalog();

  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);

  if (!product) {
    return buildMetadata({
      title: "Ürün bulunamadı",
      description: "Talep edilen ürün detay sayfası bulunamadı.",
      path: `/urun/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: product.name,
    description: product.shortDescription || product.description,
    path: `/urun/${product.slug}`,
    image: product.image,
    keywords: [product.name, product.category, "doğal ürün"],
  });
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [relatedProducts, sellingPoints, productReviews, reviewSession] = await Promise.all([
    getStorefrontRelatedProducts(product.slug, product.categorySlug),
    getStorefrontProductSellingPoints(product.slug),
    getStorefrontProductReviews(product.slug, {
      rating: product.rating,
      reviewCount: product.reviewCount,
    }),
    getStorefrontProductReviewSession(`/urun/${product.slug}#yorumlar`),
  ]);

  const reviewAverage =
    productReviews.summary.reviewCount > 0
      ? productReviews.summary.averageRating
      : product.rating;
  const reviewCount =
    productReviews.summary.reviewCount > 0
      ? productReviews.summary.reviewCount
      : product.reviewCount;

  return (
    <div className="space-y-5 sm:space-y-6">
      <JsonLdScript data={buildProductJsonLd(product)} />
      <JsonLdScript
        data={buildBreadcrumbJsonLd([
          { name: "Ana sayfa", path: "/" },
          { name: "Ürünler", path: "/urunler" },
          { name: product.category, path: `/kategori/${product.categorySlug}` },
          { name: product.name, path: `/urun/${product.slug}` },
        ])}
      />

      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
        <Link href="/">Ana sayfa</Link>
        <ChevronRight className="size-4" />
        <Link href="/urunler">Ürünler</Link>
        <ChevronRight className="size-4" />
        <Link href={`/kategori/${product.categorySlug}`}>{product.category}</Link>
        <ChevronRight className="size-4" />
        <span>{product.name}</span>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
        <ProductGallery images={product.gallery} name={product.name} />

        <div className="space-y-5 rounded-xl border border-border bg-background p-5 shadow-sm sm:p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {product.badge ? <Badge>{product.badge}</Badge> : null}
            <Badge className="bg-card">{product.category}</Badge>
          </div>

          <div className="space-y-3">
            <h1 className="max-w-3xl font-serif text-[2.1rem] font-semibold leading-[0.94] sm:text-[2.5rem] md:text-[2.9rem]">
              {product.name}
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
              {product.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3 sm:gap-4">
            <strong className="text-[1.45rem] font-semibold leading-none sm:text-[1.8rem] md:text-[2rem]">
              {formatPrice(product.price)}
            </strong>
            {product.compareAtPrice ? (
              <span className="text-xs text-muted-foreground line-through sm:text-sm md:text-base">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Star className="size-4 fill-current text-amber-500" />
              {reviewAverage.toFixed(1)} / 5
            </span>
            <span>{reviewCount} yorum</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {sellingPoints.map((item) => (
              <div
                key={item}
                className="rounded-xl border border-border bg-card px-4 py-4 text-sm font-medium leading-6 text-foreground"
              >
                {item}
              </div>
            ))}
          </div>

          <ProductPurchasePanel product={product} />
        </div>
      </section>

      <ProductTabs
        description={product.description}
        details={product.details}
        productName={product.name}
        productSlug={product.slug}
        reviews={productReviews.reviews}
        reviewSession={reviewSession}
        reviewSummary={productReviews.summary}
      />

      {relatedProducts.length > 0 ? (
        <section className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Benzer ürünler
            </p>
            <h2 className="font-serif text-[2.2rem] font-semibold leading-[0.96] sm:text-4xl">
              Ayni kategoriden secimler
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
