import type { Metadata } from "next";

import type { StorefrontNewsArticle } from "@/lib/medusa/types";
import type { Product } from "@/lib/types";

export const SITE_NAME = "Kaymak Yoğurt";
export const SITE_DESCRIPTION =
  "Doğal yoğurt, peynir ve kahvaltılık ürünleri günlük üretim anlayışıyla sofralara taşıyan e-ticaret mağazası.";
export const DEFAULT_OG_IMAGE = "/logo.png";

type MetadataInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  keywords?: string[];
  type?: "website" | "article";
  noIndex?: boolean;
};

type BreadcrumbItem = {
  name: string;
  path: string;
};

function normalizePath(path = "/") {
  if (!path.startsWith("/")) {
    return `/${path}`;
  }

  return path;
}

function toAbsoluteUrl(src: string) {
  if (/^https?:\/\//i.test(src)) {
    return src;
  }

  return absoluteUrl(src);
}

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
}

export function absoluteUrl(path = "/") {
  return `${getSiteUrl()}${normalizePath(path)}`;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  keywords,
  type = "website",
  noIndex = false,
}: MetadataInput): Metadata {
  const canonicalPath = normalizePath(path);
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
  const imageUrl = toAbsoluteUrl(image);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type,
      locale: "tr_TR",
      url: absoluteUrl(canonicalPath),
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [
        {
          url: imageUrl,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
        },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: getSiteUrl(),
    logo: absoluteUrl("/logo.png"),
    sameAs: ["https://instagram.com", "https://facebook.com", "https://youtube.com"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+90-505-811-08-21",
        contactType: "customer support",
        areaServed: "TR",
        availableLanguage: ["Turkish"],
      },
    ],
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: getSiteUrl(),
    inLanguage: "tr-TR",
    potentialAction: {
      "@type": "SearchAction",
      target: `${getSiteUrl()}/urunler?query={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(product: Product) {
  const imageUrls = product.gallery.map((item) => toAbsoluteUrl(item));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.shortDescription,
    image: imageUrls.length > 0 ? imageUrls : [toAbsoluteUrl(product.image)],
    sku: product.variantId || product.id,
    category: product.category,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    aggregateRating:
      product.reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.rating.toFixed(1),
            reviewCount: product.reviewCount,
          }
        : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "TRY",
      price: product.price,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`/urun/${product.slug}`),
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };
}

export function buildArticleJsonLd(article: StorefrontNewsArticle) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: {
      "@type": "Person",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/logo.png"),
      },
    },
    image: toAbsoluteUrl(article.featuredImage.src),
    mainEntityOfPage: absoluteUrl(`/haberler/${article.slug}`),
  };
}
