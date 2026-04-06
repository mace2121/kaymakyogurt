import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type {
  SubscriberArgs,
  SubscriberConfig,
} from "@medusajs/framework"

import { sendPasswordResetEmail } from "../lib/storefront/mail-service"

type PasswordResetEvent = {
  entity_id?: string
  actor_type?: string
  token?: string
}

export default async function storefrontPasswordResetSubscriber({
  event,
  container,
}: SubscriberArgs<PasswordResetEvent>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const email = event.data.entity_id?.trim().toLowerCase()
  const token = event.data.token

  if (!email || !token) {
    return
  }

  try {
    await sendPasswordResetEmail(
      {
        email,
        token,
        actorType: event.data.actor_type,
      },
      logger,
      container
    )
  } catch (error) {
    logger.error(
      `[mail] Sifre sifirlama e-postasi gonderilemedi: ${
        error instanceof Error ? error.message : "Bilinmeyen hata"
      }`
    )
  }
}

export const config: SubscriberConfig = {
  event: "auth.password_reset",
  context: {
    subscriberId: "storefront-password-reset-mail",
  },
}
