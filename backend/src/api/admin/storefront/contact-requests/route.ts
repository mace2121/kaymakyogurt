import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { STOREFRONT_MODULE } from "../../../../modules/storefront"
import type StorefrontModuleService from "../../../../modules/storefront/service"

type ContactRequestRecord = {
  created_at?: string | Date
}

function sortByCreatedAt<T extends ContactRequestRecord>(items: T[]) {
  return [...items].sort((left, right) => {
    const leftDate = new Date(left.created_at ?? 0).getTime()
    const rightDate = new Date(right.created_at ?? 0).getTime()

    return rightDate - leftDate
  })
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const storefrontModuleService = req.scope.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService
  const contactRequests = await storefrontModuleService.listContactRequests({})

  res.status(200).json({
    contactRequests: sortByCreatedAt(contactRequests as ContactRequestRecord[]),
  })
}
