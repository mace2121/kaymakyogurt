import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { updateCustomerOrderPaymentSummary } from "../../../../../lib/storefront/customer-orders-service"

type PaymentSummaryBody = {
  orderId?: string
  providerLabel?: string
  maskedCardNumber?: string
  cardHolderName?: string
  cardAssociation?: string
}

function getCustomerId(req: MedusaRequest) {
  return (req as MedusaRequest & { auth_context?: { actor_id?: string } }).auth_context
    ?.actor_id
}

function normalizeText(value?: string) {
  return value?.trim() || ""
}

export async function POST(
  req: MedusaRequest<PaymentSummaryBody>,
  res: MedusaResponse
) {
  const customerId = getCustomerId(req)

  if (!customerId) {
    throw new MedusaError(
      MedusaError.Types.UNAUTHORIZED,
      "Sipariş ödeme özetini kaydetmek için giriş yapmanız gerekiyor."
    )
  }

  const orderId = normalizeText(req.body.orderId)
  const providerLabel = normalizeText(req.body.providerLabel)
  const maskedCardNumber = normalizeText(req.body.maskedCardNumber)
  const cardHolderName = normalizeText(req.body.cardHolderName)
  const cardAssociation = normalizeText(req.body.cardAssociation)

  if (!orderId) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Sipariş bilgisi bulunamadı."
    )
  }

  await updateCustomerOrderPaymentSummary(req.scope, customerId, orderId, {
    providerLabel: providerLabel || undefined,
    maskedCardNumber: maskedCardNumber || undefined,
    cardHolderName: cardHolderName || undefined,
    cardAssociation: cardAssociation || undefined,
  })

  res.status(200).json({
    ok: true,
  })
}
