import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { getStorefrontSettingValue } from "../../../../../lib/storefront/settings-service"
import { STOREFRONT_MODULE } from "../../../../../modules/storefront"
import type StorefrontModuleService from "../../../../../modules/storefront/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const pages = await getStorefrontSettingValue(storefrontModuleService, "pages")
  const page = pages[req.params.slug as keyof typeof pages]

  if (!page) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Sayfa "${req.params.slug}" bulunamadı.`
    )
  }

  res.status(200).json(page)
}
