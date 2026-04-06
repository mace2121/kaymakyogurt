import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import {
  getReturnRequestStatusOptions,
  updateAdminReturnRequest,
} from "../../../../../lib/storefront/return-requests-service"
import { STOREFRONT_MODULE } from "../../../../../modules/storefront"
import type StorefrontModuleService from "../../../../../modules/storefront/service"

type ReturnRequestBody = {
  status?: string
  adminReply?: string
}

const allowedStatuses = new Set(
  getReturnRequestStatusOptions().map((option) => option.value)
)

export async function POST(
  req: MedusaRequest<ReturnRequestBody>,
  res: MedusaResponse
) {
  const status = req.body.status?.trim()

  if (!status || !allowedStatuses.has(status)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Gecersiz iade talebi durumu."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  const updated = await updateAdminReturnRequest(storefrontModuleService, req.params.id, {
    status,
    adminReply: req.body.adminReply,
    adminReplyAuthor: "Kaymak Yoğurt",
  })

  res.status(200).json({
    returnRequest: updated,
  })
}
