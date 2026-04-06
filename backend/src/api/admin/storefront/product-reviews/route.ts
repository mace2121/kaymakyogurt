import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { listAdminProductReviews } from "../../../../lib/storefront/product-reviews-service"
import { STOREFRONT_MODULE } from "../../../../modules/storefront"
import type StorefrontModuleService from "../../../../modules/storefront/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const reviews = await listAdminProductReviews(storefrontModuleService)

  res.status(200).json({
    reviews,
  })
}
