import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { updateAdminProductReview } from "../../../../../lib/storefront/product-reviews-service"
import { STOREFRONT_MODULE } from "../../../../../modules/storefront"
import type StorefrontModuleService from "../../../../../modules/storefront/service"

type ProductReviewBody = {
  status?: string
  replyBody?: string
  replyAuthor?: string
}

const allowedStatuses = new Set(["pending", "published", "rejected"])

export async function POST(
  req: MedusaRequest<ProductReviewBody>,
  res: MedusaResponse
) {
  const status = req.body.status?.trim()

  if (status && !allowedStatuses.has(status)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Gecersiz yorum durumu."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const review = await updateAdminProductReview(
    storefrontModuleService,
    req.params.id,
    {
      status,
      replyBody: req.body.replyBody,
      replyAuthor: req.body.replyAuthor,
    }
  )

  if (!review) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Yorum bulunamadi.")
  }

  res.status(200).json({
    review,
  })
}
