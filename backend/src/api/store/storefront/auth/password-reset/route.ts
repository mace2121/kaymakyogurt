import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { generateResetPasswordTokenWorkflow } from "@medusajs/core-flows"

type PasswordResetRequestBody = {
  email?: string
}

function normalizeEmail(value?: string) {
  return value?.trim().toLowerCase() || ""
}

function getStorefrontBaseUrl() {
  const explicitUrl =
    process.env.STOREFRONT_URL ||
    process.env.NEXT_PUBLIC_STOREFRONT_URL ||
    process.env.STORE_CORS?.split(",")[0]?.trim()

  return explicitUrl || "http://localhost:3000"
}

export async function POST(
  req: MedusaRequest<PasswordResetRequestBody>,
  res: MedusaResponse
) {
  const email = normalizeEmail(req.body.email)

  if (!email) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Sifre sifirlama icin e-posta zorunludur."
    )
  }

  const config = req.scope.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const { http } = config.projectConfig
  let previewUrl: string | undefined

  try {
    const { result } = await generateResetPasswordTokenWorkflow(req.scope).run({
      input: {
        entityId: email,
        actorType: "customer",
        provider: "emailpass",
        secret: http.jwtSecret,
        jwtOptions: http.jwtOptions,
        metadata: {
          source: "storefront-password-reset",
        },
      },
      throwOnError: false,
    })

    if (process.env.NODE_ENV !== "production" && result) {
      const url = new URL("/giris/sifre-sifirla", getStorefrontBaseUrl())
      url.searchParams.set("token", result)
      url.searchParams.set("email", email)
      previewUrl = url.toString()
    }
  } catch {
    previewUrl = undefined
  }

  res.status(201).json({
    ok: true,
    previewUrl,
  })
}
