import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

import { STOREFRONT_MODULE } from "../../../modules/storefront"
import type StorefrontModuleService from "../../../modules/storefront/service"
import { sendContactRequestEmails } from "../../../lib/storefront/mail-service"

type ContactRequestBody = {
  name?: string
  phone?: string
  email?: string
  subject?: string
  orderNumber?: string
  message?: string
  source?: string
}

function normalizeText(value?: string) {
  return value?.trim() || ""
}

export async function POST(
  req: MedusaRequest<ContactRequestBody>,
  res: MedusaResponse
) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  const payload = {
    name: normalizeText(req.body.name),
    phone: normalizeText(req.body.phone),
    email: normalizeText(req.body.email),
    subject: normalizeText(req.body.subject),
    order_number: normalizeText(req.body.orderNumber) || null,
    message: normalizeText(req.body.message),
    source: normalizeText(req.body.source) || "storefront-contact-page",
    status: "new",
  }

  if (
    !payload.name ||
    !payload.phone ||
    !payload.email ||
    !payload.subject ||
    !payload.message
  ) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "İletişim formu için zorunlu alanlar eksik."
    )
  }

  const created = await storefrontModuleService.createContactRequests(payload)

  try {
    await sendContactRequestEmails(
      {
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        subject: payload.subject,
        orderNumber: payload.order_number,
        message: payload.message,
        source: payload.source,
      },
      logger,
      req.scope
    )
  } catch (error) {
    logger.error(
      `[mail] Iletisim talebi e-postasi gonderilemedi: ${
        error instanceof Error ? error.message : "Bilinmeyen hata"
      }`
    )
  }

  res.status(201).json({
    ok: true,
    contactRequest: created,
  })
}
