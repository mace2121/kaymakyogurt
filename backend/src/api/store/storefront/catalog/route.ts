import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { getStorefrontCatalog } from "../../../../lib/storefront/catalog-service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const catalog = await getStorefrontCatalog(req.scope)

  res.status(200).json(catalog)
}
