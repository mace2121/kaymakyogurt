import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type {
  SubscriberArgs,
  SubscriberConfig,
} from "@medusajs/framework"

import { sendOrderPlacedEmails } from "../lib/storefront/mail-service"

type OrderPlacedEvent = {
  id?: string
}

export default async function storefrontOrderPlacedSubscriber({
  event,
  container,
}: SubscriberArgs<OrderPlacedEvent>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const orderId = event.data.id

  if (!orderId) {
    return
  }

  try {
    await sendOrderPlacedEmails(container, orderId, logger)
  } catch (error) {
    logger.error(
      `[mail] Siparis bilgilendirme e-postasi gonderilemedi: ${
        error instanceof Error ? error.message : "Bilinmeyen hata"
      }`
    )
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
  context: {
    subscriberId: "storefront-order-placed-mail",
  },
}

