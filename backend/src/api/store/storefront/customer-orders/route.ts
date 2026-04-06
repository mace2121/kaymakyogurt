import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { listCustomerOrders } from "../../../../lib/storefront/customer-orders-service"

function getCustomerId(req: MedusaRequest) {
  return (req as MedusaRequest & { auth_context?: { actor_id?: string } }).auth_context
    ?.actor_id
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const customerId = getCustomerId(req)

  if (!customerId) {
    throw new MedusaError(
      MedusaError.Types.UNAUTHORIZED,
      "Siparişleri görmek için giriş yapmanız gerekiyor."
    )
  }

  const orders = await listCustomerOrders(req.scope, customerId)

  res.status(200).json({
    orders,
  })
}
