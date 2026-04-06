import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { STOREFRONT_MODULE } from "../../../../../modules/storefront"
import type StorefrontModuleService from "../../../../../modules/storefront/service"

type ContactRequestBody = {
  status?: string
}

const allowedStatuses = new Set(["new", "in_review", "resolved", "archived"])

export async function POST(
  req: MedusaRequest<ContactRequestBody>,
  res: MedusaResponse
) {
  const status = req.body.status?.trim()

  if (!status || !allowedStatuses.has(status)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Gecersiz iletisim talebi durumu."
    )
  }

  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  await storefrontModuleService.updateContactRequests({
    selector: { id: req.params.id },
    data: {
      status,
    },
  } as any)

  const updated = await storefrontModuleService.listContactRequests({
    id: req.params.id,
  })

  res.status(200).json({
    contactRequest: updated[0] ?? null,
  })
}
