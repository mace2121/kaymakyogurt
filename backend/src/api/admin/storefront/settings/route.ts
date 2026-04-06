import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { STOREFRONT_MODULE } from "../../../../modules/storefront"
import type StorefrontModuleService from "../../../../modules/storefront/service"
import { getStorefrontSettingsBundle } from "../../../../lib/storefront/settings-service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  const settings = await getStorefrontSettingsBundle(storefrontModuleService)

  res.status(200).json({
    settings,
  })
}
