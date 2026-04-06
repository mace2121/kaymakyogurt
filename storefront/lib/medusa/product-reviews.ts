import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import { getCurrentCustomer } from "@/lib/medusa/customer-auth";
import type {
  MedusaProductReviewsResponse,
  StorefrontProductReview,
  StorefrontProductReviewDistributionItem,
  StorefrontProductReviewReply,
  StorefrontProductReviewSession,
  StorefrontProductReviewSummary,
} from "@/lib/medusa/types";

const MEDUSA_PRODUCT_REVIEWS_PATH =
  process.env.MEDUSA_PRODUCT_REVIEWS_PATH ?? "/store/storefront/product-reviews";
const PRODUCT_REVIEW_REVALIDATE_SECONDS = 60;

const KOCER_REVIEW_SET: StorefrontProductReview[] = [
  {
    id: "kecer-peyniri-review-1",
    author: "Merve A.",
    rating: 5,
    title: "Kahvaltıda çok dengeli",
    body: "Tuzu ve dokusu tam kararında. Kahvaltı tabağında çok iyi gitti, paketleme de oldukça temizdi.",
    createdAt: "2026-03-12T10:30:00.000Z",
    verifiedPurchase: true,
    reply: {
      author: "Kaymak Yoğurt",
      body: "Güzel yorumun için teşekkür ederiz. Taze sevkiyat akışını aynı şekilde sürdürmeye devam ediyoruz.",
      createdAt: "2026-03-13T08:15:00.000Z",
    },
  },
  {
    id: "kecer-peyniri-review-2",
    author: "Ahmet T.",
    rating: 4,
    title: "Lezzeti başarılı",
    body: "Ezineye göre biraz daha yoğun ama özellikle börek içinde çok iyi sonuç verdi.",
    createdAt: "2026-03-20T14:10:00.000Z",
    verifiedPurchase: true,
  },
];

const FALLBACK_PRODUCT_REVIEWS: Record<string, StorefrontProductReview[]> = {
  "kecer-peyniri": KOCER_REVIEW_SET,
  "kocer-peyniri": KOCER_REVIEW_SET,
  "ezine-peyniri": [
    {
      id: "ezine-peyniri-review-1",
      author: "Selin K.",
      rating: 5,
      title: "Dengeli ve yumuşak",
      body: "Kahvaltıda direkt servis ettik. Tuzu hafif, yapısı yumuşak ve çocuklar da çok sevdi.",
      createdAt: "2026-03-07T08:25:00.000Z",
      verifiedPurchase: true,
    },
  ],
  "keci-yogurdu": [
    {
      id: "keci-yogurdu-review-1",
      author: "Dilan Y.",
      rating: 5,
      title: "Kıvamı çok iyi",
      body: "Kaşıkta net duruyor, ekşimsi tadı da abartılı değil. Günlük kullanım için tekrar sipariş vereceğim.",
      createdAt: "2026-03-18T12:00:00.000Z",
      verifiedPurchase: true,
      reply: {
        author: "Kaymak Yoğurt",
        body: "Memnun kalmana sevindik. Günlük üretim akışını özellikle bu kıvamı korumak için sabit tutuyoruz.",
        createdAt: "2026-03-18T16:40:00.000Z",
      },
    },
  ],
};

type ReviewSummaryFallback = {
  rating?: number;
  reviewCount?: number;
};

function getEmptyDistribution() {
  return [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: 0,
  }));
}

function getFallbackLoginHref(returnTo?: string) {
  return returnTo ? `/giris?returnTo=${encodeURIComponent(returnTo)}` : "/giris";
}

function normalizeDistribution(
  distribution?: Array<Partial<StorefrontProductReviewDistributionItem>>,
) {
  if (!distribution?.length) {
    return null;
  }

  return [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count:
      distribution.find((item) => item.rating === rating && typeof item.count === "number")?.count ??
      0,
  }));
}

function buildSummaryFromReviews(
  reviews: StorefrontProductReview[],
  fallbackSummary?: ReviewSummaryFallback,
): StorefrontProductReviewSummary {
  if (reviews.length > 0) {
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);

    return {
      averageRating: Number((totalRating / reviews.length).toFixed(1)),
      reviewCount: reviews.length,
      distribution: [5, 4, 3, 2, 1].map((rating) => ({
        rating,
        count: reviews.filter((review) => review.rating === rating).length,
      })),
    };
  }

  if ((fallbackSummary?.reviewCount ?? 0) > 0) {
    const dominantRating = Math.min(5, Math.max(1, Math.round(fallbackSummary?.rating ?? 0)));

    return {
      averageRating: Number((fallbackSummary?.rating ?? 0).toFixed(1)),
      reviewCount: fallbackSummary?.reviewCount ?? 0,
      distribution: [5, 4, 3, 2, 1].map((rating) => ({
        rating,
        count: rating === dominantRating ? fallbackSummary?.reviewCount ?? 0 : 0,
      })),
    };
  }

  return {
    averageRating: 0,
    reviewCount: 0,
    distribution: getEmptyDistribution(),
  };
}

function normalizeReview(
  review:
    | (Partial<Omit<StorefrontProductReview, "reply">> & {
        reply?: Partial<StorefrontProductReviewReply>;
      })
    | undefined,
): StorefrontProductReview | null {
  if (
    !review ||
    !review.id ||
    !review.author ||
    typeof review.rating !== "number" ||
    !review.body ||
    !review.createdAt
  ) {
    return null;
  }

  const reply =
    review.reply?.author && review.reply.body && review.reply.createdAt
      ? {
          author: review.reply.author,
          body: review.reply.body,
          createdAt: review.reply.createdAt,
        }
      : undefined;

  return {
    id: review.id,
    author: review.author,
    rating: Math.min(5, Math.max(1, Math.round(review.rating))),
    title: review.title,
    body: review.body,
    createdAt: review.createdAt,
    verifiedPurchase: review.verifiedPurchase ?? false,
    reply,
  };
}

function normalizeSummary(
  summary: MedusaProductReviewsResponse["summary"] | undefined,
  reviews: StorefrontProductReview[],
  fallbackSummary?: ReviewSummaryFallback,
) {
  if (
    summary &&
    typeof summary.averageRating === "number" &&
    typeof summary.reviewCount === "number"
  ) {
    return {
      averageRating: Number(summary.averageRating.toFixed(1)),
      reviewCount: summary.reviewCount,
      distribution: normalizeDistribution(summary.distribution) ?? getEmptyDistribution(),
    };
  }

  return buildSummaryFromReviews(reviews, fallbackSummary);
}

export async function getStorefrontProductReviews(
  productSlug: string,
  fallbackSummary?: ReviewSummaryFallback,
) {
  const fallbackReviews = FALLBACK_PRODUCT_REVIEWS[productSlug] ?? [];

  if (!hasMedusaBackend()) {
    return {
      reviews: fallbackReviews,
      summary: buildSummaryFromReviews(fallbackReviews, fallbackSummary),
    };
  }

  // Expected Medusa response shape:
  // {
  //   reviews: [
  //     {
  //       id: "review-id",
  //       author: "Customer Name",
  //       rating: 5,
  //       title: "Short title",
  //       body: "Review body",
  //       createdAt: "2026-04-03T10:00:00.000Z",
  //       verifiedPurchase: true,
  //       reply: {
  //         author: "Kaymak Yoğurt",
  //         body: "Admin reply",
  //         createdAt: "2026-04-03T11:00:00.000Z"
  //       }
  //     }
  //   ],
  //   summary: {
  //     averageRating: 4.8,
  //     reviewCount: 42,
  //     distribution: [
  //       { rating: 5, count: 30 },
  //       { rating: 4, count: 8 }
  //     ]
  //   }
  // }
  const response = await medusaFetch<MedusaProductReviewsResponse>(
    `${MEDUSA_PRODUCT_REVIEWS_PATH}?productSlug=${encodeURIComponent(productSlug)}`,
    {
      next: {
        revalidate: PRODUCT_REVIEW_REVALIDATE_SECONDS,
        tags: [`product-reviews-${productSlug}`],
      },
    },
  );

  if (!response) {
    return {
      reviews: fallbackReviews,
      summary: buildSummaryFromReviews(fallbackReviews, fallbackSummary),
    };
  }

  const reviews = (response.reviews ?? [])
    .map((review) => normalizeReview(review))
    .filter(Boolean) as StorefrontProductReview[];

  return {
    reviews,
    summary: normalizeSummary(response.summary, reviews, fallbackSummary),
  };
}

export async function getStorefrontProductReviewSession(
  returnTo?: string,
): Promise<StorefrontProductReviewSession> {
  const currentCustomer = await getCurrentCustomer();

  if (!currentCustomer) {
    return {
      isAuthenticated: false,
      loginHref: getFallbackLoginHref(returnTo),
    };
  }

  return {
    isAuthenticated: true,
    loginHref: getFallbackLoginHref(returnTo),
    customerName: [currentCustomer.firstName, currentCustomer.lastName]
      .filter(Boolean)
      .join(" ")
      .trim(),
    customerEmail: currentCustomer.email,
  };
}
