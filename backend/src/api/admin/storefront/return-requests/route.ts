import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { listAdminReturnRequests } from "../../../../lib/storefront/return-requests-service"
import { STOREFRONT_MODULE } from "../../../../modules/storefront"
import type StorefrontModuleService from "../../../../modules/storefront/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  const returnRequests = await listAdminReturnRequests(storefrontModuleService)

  res.status(200).json({
    returnRequests,
  })
}
