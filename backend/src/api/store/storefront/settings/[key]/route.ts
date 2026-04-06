import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import {
  getStorefrontSettingValue,
  isPublicStorefrontSettingKey,
} from "../../../../../lib/storefront/settings-service"
import { STOREFRONT_MODULE } from "../../../../../modules/storefront"
import type StorefrontModuleService from "../../../../../modules/storefront/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const key = req.params.key

  if (!isPublicStorefrontSettingKey(key)) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Storefront setting "${key}" bulunamadı.`
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  if (key === "auth") {
    const [authSetting, googleOAuthSetting] = await Promise.all([
      getStorefrontSettingValue(storefrontModuleService, "auth"),
      getStorefrontSettingValue(storefrontModuleService, "google-oauth"),
    ])

    const socialButtons = [
      {
        provider: "google",
        label: googleOAuthSetting.buttonLabel || "Google ile giriş yap",
        href: googleOAuthSetting.buttonHref || "/api/auth/google",
        enabled: Boolean(googleOAuthSetting.enabled),
      },
      ...(authSetting.socialButtons ?? []).filter((button) => button.provider !== "google"),
    ]

    res.status(200).json({
      ...authSetting,
      socialButtons,
    })
    return
  }

  const setting = await getStorefrontSettingValue(storefrontModuleService, key)

  res.status(200).json(setting)
}
