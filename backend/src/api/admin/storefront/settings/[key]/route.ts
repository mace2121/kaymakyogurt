import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { STOREFRONT_MODULE } from "../../../../../modules/storefront"
import type StorefrontModuleService from "../../../../../modules/storefront/service"
import {
  getStorefrontSettingValue,
  isStorefrontSettingKey,
  setStorefrontSettingValue,
} from "../../../../../lib/storefront/settings-service"

type StorefrontSettingBody = {
  value?: unknown
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const key = req.params.key

  if (!isStorefrontSettingKey(key)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Gecersiz storefront ayar anahtari."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const value = await getStorefrontSettingValue(storefrontModuleService, key)

  res.status(200).json({
    key,
    value,
  })
}

export async function POST(
  req: MedusaRequest<StorefrontSettingBody>,
  res: MedusaResponse
) {
  const key = req.params.key

  if (!isStorefrontSettingKey(key)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Gecersiz storefront ayar anahtari."
    )
  }

  if (typeof req.body.value === "undefined") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Kaydedilecek ayar degeri bulunamadi."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const value = await setStorefrontSettingValue(
    storefrontModuleService,
    key,
    req.body.value as never
  )

  res.status(200).json({
    key,
    value,
  })
}
