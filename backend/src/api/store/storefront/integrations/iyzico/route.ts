import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { getPublicIyzicoSettings } from "../../../../../lib/storefront/iyzico-service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const settings = await getPublicIyzicoSettings(req.scope)

  res.status(200).json(settings)
}
