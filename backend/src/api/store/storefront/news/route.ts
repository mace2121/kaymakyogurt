import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { getStorefrontSettingValue } from "../../../../lib/storefront/settings-service"
import { STOREFRONT_MODULE } from "../../../../modules/storefront"
import type StorefrontModuleService from "../../../../modules/storefront/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const news = await getStorefrontSettingValue(storefrontModuleService, "news")

  res.status(200).json(news)
}
