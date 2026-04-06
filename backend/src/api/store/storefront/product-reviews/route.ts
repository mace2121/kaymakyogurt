import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import {
  buildProductReviewSummary,
  createStorefrontProductReview,
  listPublishedProductReviews,
} from "../../../../lib/storefront/product-reviews-service"
import { STOREFRONT_MODULE } from "../../../../modules/storefront"
import type StorefrontModuleService from "../../../../modules/storefront/service"

type ProductReviewBody = {
  productSlug?: string
  rating?: number
  title?: string
  body?: string
}

function normalizeText(value?: string) {
  return value?.trim() || ""
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const productSlug = normalizeText(req.query.productSlug as string | undefined)

  if (!productSlug) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Yorumlari getirmek icin productSlug zorunlu."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const reviews = await listPublishedProductReviews(
    storefrontModuleService,
    productSlug
  )

  res.status(200).json({
    reviews,
    summary: buildProductReviewSummary(reviews),
  })
}

export async function POST(
  req: MedusaRequest<ProductReviewBody>,
  res: MedusaResponse
) {
  const productSlug = normalizeText(req.body.productSlug)
  const body = normalizeText(req.body.body)
  const rating = Number(req.body.rating)
  const customerId = (req as MedusaRequest<ProductReviewBody> & {
    auth_context?: {
      actor_id?: string
    }
  }).auth_context?.actor_id

  if (!customerId) {
    throw new MedusaError(
      MedusaError.Types.UNAUTHORIZED,
      "Yorum yazmak icin giris yapmaniz gerekiyor."
    )
  }

  if (!productSlug || !body || Number.isNaN(rating)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Yorum gonderimi icin gerekli alanlar eksik."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const review = await createStorefrontProductReview(
    storefrontModuleService,
    req.scope,
    {
      productSlug,
      rating,
      title: req.body.title,
      body,
      customerId,
    }
  )

  res.status(201).json({
    ok: true,
    review,
    message: "Yorumun alindi. Onay sonrasinda yayinlanacak.",
  })
}
