import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { getStorefrontSettingValue } from "../../../../../lib/storefront/settings-service"
import { STOREFRONT_MODULE } from "../../../../../modules/storefront"
import type StorefrontModuleService from "../../../../../modules/storefront/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const news = await getStorefrontSettingValue(storefrontModuleService, "news")
  const article = news.find((item) => item.slug === req.params.slug)

  if (!article) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Haber "${req.params.slug}" bulunamadı.`
    )
  }

  res.status(200).json(article)
}
