import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import {
  createIyzicoPayment,
  type IyzicoCheckoutPaymentInput,
} from "../../../../../lib/storefront/iyzico-service"

function getRequestIp(req: MedusaRequest) {
  const forwardedFor = req.headers["x-forwarded-for"]

  if (typeof forwardedFor === "string" && forwardedFor.trim()) {
    return forwardedFor.split(",")[0]?.trim()
  }

  return req.ip || "127.0.0.1"
}

export async function POST(
  req: MedusaRequest<IyzicoCheckoutPaymentInput>,
  res: MedusaResponse
) {
  if (!req.body?.cartId || !req.body?.email || !req.body?.card) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Kart odemesi icin gerekli alanlar eksik."
    )
  }

  const authCustomerId = (req as MedusaRequest<IyzicoCheckoutPaymentInput> & {
    auth_context?: {
      actor_id?: string
    }
  }).auth_context?.actor_id

  try {
    const payment = await createIyzicoPayment(req.scope, {
      ...req.body,
      customerId: req.body.customerId || authCustomerId,
      customerIp: req.body.customerIp || getRequestIp(req),
    })

    res.status(200).json({
      ok: true,
      payment,
    })
  } catch (error) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      error instanceof Error ? error.message : "Iyzico odemesi basarisiz oldu."
    )
  }
}
