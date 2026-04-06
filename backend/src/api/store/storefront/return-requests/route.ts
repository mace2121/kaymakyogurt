import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import {
  createStorefrontReturnRequest,
  getReturnRequestTypeOptions,
  listCustomerReturnRequests,
} from "../../../../lib/storefront/return-requests-service"
import { STOREFRONT_MODULE } from "../../../../modules/storefront"
import type StorefrontModuleService from "../../../../modules/storefront/service"

type ReturnRequestBody = {
  type?: string
  subject?: string
  message?: string
  orderId?: string
}

function normalizeText(value?: string) {
  return value?.trim() || ""
}

function getCustomerId(req: MedusaRequest) {
  return (req as MedusaRequest & { auth_context?: { actor_id?: string } }).auth_context
    ?.actor_id
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const customerId = getCustomerId(req)

  if (!customerId) {
    throw new MedusaError(
      MedusaError.Types.UNAUTHORIZED,
      "Iade taleplerini gormek icin giris yapmaniz gerekiyor."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  const requests = await listCustomerReturnRequests(
    storefrontModuleService,
    customerId
  )

  res.status(200).json({
    requests,
    typeOptions: getReturnRequestTypeOptions(),
  })
}

export async function POST(
  req: MedusaRequest<ReturnRequestBody>,
  res: MedusaResponse
) {
  const customerId = getCustomerId(req)

  if (!customerId) {
    throw new MedusaError(
      MedusaError.Types.UNAUTHORIZED,
      "Iade talebi olusturmak icin giris yapmaniz gerekiyor."
    )
  }

  const type = normalizeText(req.body.type)
  const subject = normalizeText(req.body.subject)
  const message = normalizeText(req.body.message)
  const orderId = normalizeText(req.body.orderId)
  const validTypes = new Set(getReturnRequestTypeOptions().map((option) => option.value))

  if (!type || !validTypes.has(type) || !subject || !message) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Iade talebi icin gerekli alanlari doldurun."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  try {
    const request = await createStorefrontReturnRequest(
      storefrontModuleService,
      req.scope,
      {
        customerId,
        type,
        subject,
        message,
        orderId: orderId || undefined,
      }
    )

    res.status(201).json({
      ok: true,
      request,
      message: "Talebiniz alindi. Inceleme sonrasi durum bilgisi burada gorunecek.",
    })
  } catch (error) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      error instanceof Error ? error.message : "Iade talebi olusturulamadi."
    )
  }
}
