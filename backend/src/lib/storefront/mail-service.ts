import nodemailer from "nodemailer"

import { Modules } from "@medusajs/framework/utils"
import type {
  IOrderModuleService,
  Logger,
  MedusaContainer,
} from "@medusajs/framework/types"
import { STOREFRONT_MODULE } from "../../modules/storefront"
import type StorefrontModuleService from "../../modules/storefront/service"
import { getStorefrontSettingValue } from "./settings-service"

type LoggerLike = Pick<Logger, "info" | "warn" | "error">

type PasswordResetMailInput = {
  email: string
  token: string
  actorType?: string
}

type ContactRequestMailInput = {
  name: string
  phone: string
  email: string
  subject: string
  orderNumber?: string | null
  message: string
  source?: string | null
}

type OrderAddress = {
  first_name?: string | null
  last_name?: string | null
  phone?: string | null
  address_1?: string | null
  address_2?: string | null
  city?: string | null
  province?: string | null
  postal_code?: string | null
}

type OrderItem = {
  title?: string | null
  quantity?: number | null
  total?: unknown
  unit_price?: unknown
}

type OrderSummary = {
  current_order_total?: unknown
}

type OrderRecord = {
  id: string
  display_id?: string | number | null
  email?: string | null
  currency_code?: string | null
  created_at?: string | Date | null
  items?: OrderItem[] | null
  shipping_address?: OrderAddress | null
  shipping_methods?: Array<{
    name?: string | null
    amount?: unknown
  }> | null
  summary?: OrderSummary | null
}

type SendMailInput = {
  to: string | string[]
  subject: string
  html: string
  text: string
  replyTo?: string
}

type MailRuntimeSettings = {
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  from: string
  replyTo?: string
  adminTo?: string
  orderAdminTo?: string
}

let transporterCache:
  | {
      signature: string
      promise: Promise<nodemailer.Transporter>
    }
  | null = null

function parseBoolean(value?: string | null) {
  return value === "true" || value === "1" || value === "yes"
}

function parseEmailList(value?: string | null) {
  return (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : undefined
}

function readNumber(value: unknown) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined
  }

  if (typeof value === "string") {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }

  return undefined
}

function readBoolean(value: unknown) {
  if (typeof value === "boolean") {
    return value
  }

  if (typeof value === "string") {
    return parseBoolean(value)
  }

  return undefined
}

function escapeHtml(value?: string | null) {
  return (value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

function normalizeAmount(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0
  }

  if (typeof value === "string") {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : 0
  }

  if (value && typeof value === "object") {
    for (const key of ["value", "amount", "raw", "raw_value"]) {
      if (key in value) {
        return normalizeAmount((value as Record<string, unknown>)[key])
      }
    }
  }

  return 0
}

function formatCurrency(amount: unknown, currencyCode = "TRY") {
  const normalizedAmount = normalizeAmount(amount)

  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: currencyCode.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(normalizedAmount)
}

function formatAddress(address?: OrderAddress | null) {
  if (!address) {
    return "Teslimat adresi paylaşılmadı."
  }

  return [
    [address.first_name, address.last_name].filter(Boolean).join(" ").trim(),
    address.address_1,
    address.address_2,
    [address.city, address.province].filter(Boolean).join(" / ").trim(),
    address.postal_code,
    address.phone,
  ]
    .filter(Boolean)
    .join(", ")
}

function getLineItemTotal(item: OrderItem) {
  const explicitTotal = normalizeAmount(item.total)

  if (explicitTotal > 0) {
    return explicitTotal
  }

  return normalizeAmount(item.unit_price) * Math.max(1, item.quantity || 1)
}

function getStorefrontBaseUrl() {
  const explicitUrl =
    process.env.STOREFRONT_URL ||
    process.env.NEXT_PUBLIC_STOREFRONT_URL ||
    process.env.STORE_CORS?.split(",")[0]?.trim()

  return explicitUrl || "http://localhost:3000"
}

function getAdminBaseUrl() {
  return process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
}

function getDefaultReplyTo() {
  return process.env.MAIL_REPLY_TO || undefined
}

function getDefaultFrom() {
  return process.env.MAIL_FROM || "Kaymak Yoğurt <no-reply@kaymakyogurt.local>"
}

async function getStoredSmtpSettings(container?: MedusaContainer) {
  if (!container) {
    return null
  }

  try {
    const storefrontModuleService = container.resolve(
      STOREFRONT_MODULE
    ) as StorefrontModuleService

    return await getStorefrontSettingValue(storefrontModuleService, "smtp")
  } catch {
    return null
  }
}

async function getMailRuntimeSettings(
  container?: MedusaContainer
): Promise<MailRuntimeSettings> {
  const stored = await getStoredSmtpSettings(container)

  return {
    host: readString(stored?.host) ?? process.env.SMTP_HOST ?? "",
    port: readNumber(stored?.port) ?? Number(process.env.SMTP_PORT || 587),
    secure: readBoolean(stored?.secure) ?? parseBoolean(process.env.SMTP_SECURE),
    user: readString(stored?.user) ?? process.env.SMTP_USER ?? "",
    pass: readString(stored?.pass) ?? process.env.SMTP_PASS ?? "",
    from: readString(stored?.from) || getDefaultFrom(),
    replyTo: readString(stored?.replyTo) || getDefaultReplyTo(),
    adminTo: readString(stored?.adminTo) ?? process.env.MAIL_ADMIN_TO ?? "",
    orderAdminTo:
      readString(stored?.orderAdminTo) ?? process.env.MAIL_ORDER_ADMIN_TO ?? "",
  }
}

function shouldUseSmtpTransport(settings: MailRuntimeSettings) {
  return Boolean(settings.host)
}

function getTransportSignature(settings: MailRuntimeSettings) {
  return JSON.stringify({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    user: settings.user,
    pass: settings.pass,
  })
}

function getLogger(logger?: LoggerLike) {
  return logger
}

async function getTransporter(settings: MailRuntimeSettings) {
  const signature = getTransportSignature(settings)

  if (!transporterCache || transporterCache.signature !== signature) {
    transporterCache = {
      signature,
      promise: Promise.resolve(
        shouldUseSmtpTransport(settings)
          ? nodemailer.createTransport({
              host: settings.host,
              port: settings.port,
              secure: settings.secure,
              auth:
                settings.user && settings.pass
                  ? {
                      user: settings.user,
                      pass: settings.pass,
                    }
                  : undefined,
            })
          : nodemailer.createTransport({
              jsonTransport: true,
            })
      ),
    }
  }

  return transporterCache.promise
}

function serializePreviewMessage(message: unknown) {
  if (typeof message === "string") {
    return message
  }

  if (Buffer.isBuffer(message)) {
    return message.toString("utf8")
  }

  try {
    return JSON.stringify(message, null, 2)
  } catch {
    return String(message)
  }
}

async function sendMail(
  input: SendMailInput,
  logger?: LoggerLike,
  container?: MedusaContainer
) {
  const resolvedLogger = getLogger(logger)
  const mailSettings = await getMailRuntimeSettings(container)
  const transporter = await getTransporter(mailSettings)
  const info = await transporter.sendMail({
    from: mailSettings.from,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    replyTo: input.replyTo || mailSettings.replyTo,
  })

  if (shouldUseSmtpTransport(mailSettings)) {
    resolvedLogger?.info?.(
      `[mail] "${input.subject}" gonderildi -> ${Array.isArray(input.to) ? input.to.join(", ") : input.to}`
    )
  } else {
    resolvedLogger?.info?.(
      `[mail:preview] "${input.subject}" -> ${
        Array.isArray(input.to) ? input.to.join(", ") : input.to
      }\n${serializePreviewMessage(info.message)}`
    )
  }
}

export async function sendPasswordResetEmail(
  input: PasswordResetMailInput,
  logger?: LoggerLike,
  container?: MedusaContainer
) {
  if (input.actorType && input.actorType !== "customer") {
    return
  }

  const resetUrl = new URL("/giris/sifre-sifirla", getStorefrontBaseUrl())
  resetUrl.searchParams.set("token", input.token)
  resetUrl.searchParams.set("email", input.email)

  const subject = "Şifre sıfırlama bağlantınız hazır"
  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 620px; margin: 0 auto; color: #18181b;">
      <h1 style="font-size: 28px; line-height: 1.1; margin-bottom: 16px;">Şifrenizi yenileyin</h1>
      <p style="font-size: 15px; line-height: 1.8; color: #52525b;">
        Kaymak Yoğurt müşteri hesabınız için bir şifre sıfırlama talebi alındı.
        Aşağıdaki bağlantıyı kullanarak yeni şifrenizi belirleyebilirsiniz.
      </p>
      <p style="margin: 28px 0;">
        <a href="${escapeHtml(resetUrl.toString())}" style="display: inline-block; padding: 14px 22px; border-radius: 14px; background: #18181b; color: white; text-decoration: none; font-weight: 600;">
          Şifreyi sıfırla
        </a>
      </p>
      <p style="font-size: 14px; line-height: 1.8; color: #71717a;">
        Eğer bu talep size ait değilse bu e-postayı yok sayabilirsiniz.
      </p>
      <p style="font-size: 13px; line-height: 1.8; color: #71717a; word-break: break-all;">
        Bağlantı: ${escapeHtml(resetUrl.toString())}
      </p>
    </div>
  `
  const text = [
    "Kaymak Yoğurt şifre sıfırlama bağlantınız hazır.",
    "",
    "Şifrenizi yenilemek için aşağıdaki bağlantıyı kullanın:",
    resetUrl.toString(),
    "",
    "Talep size ait degilse bu e-postayi yok sayabilirsiniz.",
  ].join("\n")

  await sendMail(
    {
      to: input.email,
      subject,
      html,
      text,
    },
    logger,
    container
  )
}

export async function sendContactRequestEmails(
  input: ContactRequestMailInput,
  logger?: LoggerLike,
  container?: MedusaContainer
) {
  const mailSettings = await getMailRuntimeSettings(container)
  const adminRecipients = parseEmailList(mailSettings.adminTo)

  if (adminRecipients.length > 0) {
    await sendMail(
      {
        to: adminRecipients,
        subject: `Yeni iletişim talebi: ${input.subject}`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #18181b;">
            <h1 style="font-size: 26px; line-height: 1.15; margin-bottom: 16px;">Yeni iletişim talebi</h1>
            <p style="font-size: 15px; line-height: 1.8; color: #52525b;">
              Storefront üzerinden yeni bir iletişim talebi oluşturuldu.
            </p>
            <div style="margin-top: 20px; padding: 20px; border: 1px solid #e4e4e7; border-radius: 16px; background: #fafafa;">
              <p><strong>Ad Soyad:</strong> ${escapeHtml(input.name)}</p>
              <p><strong>E-posta:</strong> ${escapeHtml(input.email)}</p>
              <p><strong>Telefon:</strong> ${escapeHtml(input.phone)}</p>
              <p><strong>Konu:</strong> ${escapeHtml(input.subject)}</p>
              ${
                input.orderNumber
                  ? `<p><strong>Sipariş No:</strong> ${escapeHtml(input.orderNumber)}</p>`
                  : ""
              }
              <p><strong>Kaynak:</strong> ${escapeHtml(input.source || "storefront-contact-page")}</p>
              <p style="margin-top: 16px;"><strong>Mesaj:</strong></p>
              <p style="white-space: pre-wrap; line-height: 1.8; color: #3f3f46;">${escapeHtml(input.message)}</p>
            </div>
            <p style="margin-top: 20px; font-size: 14px; color: #71717a;">
              Detaylari Medusa admin icindeki moderation ekranindan da takip edebilirsiniz.
            </p>
          </div>
        `,
        text: [
          "Yeni iletişim talebi alındı.",
          `Ad Soyad: ${input.name}`,
          `E-posta: ${input.email}`,
          `Telefon: ${input.phone}`,
          `Konu: ${input.subject}`,
          input.orderNumber ? `Sipariş No: ${input.orderNumber}` : null,
          `Kaynak: ${input.source || "storefront-contact-page"}`,
          "",
          "Mesaj:",
          input.message,
        ]
          .filter(Boolean)
          .join("\n"),
        replyTo: input.email,
      },
      logger,
      container
    )
  }

  await sendMail(
    {
      to: input.email,
      subject: "Mesajınız bize ulaştı",
      html: `
        <div style="font-family: Inter, Arial, sans-serif; max-width: 620px; margin: 0 auto; color: #18181b;">
          <h1 style="font-size: 28px; line-height: 1.1; margin-bottom: 16px;">Mesajınızı aldık</h1>
          <p style="font-size: 15px; line-height: 1.8; color: #52525b;">
            Merhaba ${escapeHtml(input.name)}, bize ulaştığınız için teşekkür ederiz.
            Ekibimiz mesajınızı inceleyip en kısa sürede dönüş sağlayacak.
          </p>
          <div style="margin-top: 20px; padding: 20px; border: 1px solid #e4e4e7; border-radius: 16px; background: #fafafa;">
            <p><strong>Konu:</strong> ${escapeHtml(input.subject)}</p>
            ${
              input.orderNumber
                ? `<p><strong>Sipariş No:</strong> ${escapeHtml(input.orderNumber)}</p>`
                : ""
            }
            <p style="margin-top: 16px;"><strong>Mesajınız:</strong></p>
            <p style="white-space: pre-wrap; line-height: 1.8; color: #3f3f46;">${escapeHtml(input.message)}</p>
          </div>
        </div>
      `,
      text: [
        `Merhaba ${input.name},`,
        "",
        "Mesajiniz bize ulasti. Ekibimiz en kisa surede donus saglayacak.",
        "",
        `Konu: ${input.subject}`,
        input.orderNumber ? `Sipariş No: ${input.orderNumber}` : null,
        "",
        "Mesajiniz:",
        input.message,
      ]
        .filter(Boolean)
        .join("\n"),
    },
    logger,
    container
  )
}

async function getOrderRecord(container: MedusaContainer, orderId: string) {
  const orderModuleService = container.resolve(Modules.ORDER) as IOrderModuleService

  return (await orderModuleService.retrieveOrder(orderId, {
    relations: ["items", "shipping_methods", "shipping_address"],
  })) as OrderRecord
}

export async function sendOrderPlacedEmails(
  container: MedusaContainer,
  orderId: string,
  logger?: LoggerLike
) {
  const mailSettings = await getMailRuntimeSettings(container)
  const order = await getOrderRecord(container, orderId)
  const currencyCode = order.currency_code || "TRY"
  const displayId = order.display_id || order.id
  const customerName =
    [order.shipping_address?.first_name, order.shipping_address?.last_name]
      .filter(Boolean)
      .join(" ")
      .trim() || "değerli müşterimiz"
  const items = order.items || []
  const shippingMethodNames =
    order.shipping_methods?.map((method) => method.name).filter(Boolean).join(", ") ||
    "Ayni Gun Teslimat"
  const shippingTotal = (order.shipping_methods || []).reduce(
    (sum, method) => sum + normalizeAmount(method.amount),
    0
  )
  const itemsTotal = items.reduce((sum, item) => sum + getLineItemTotal(item), 0)
  const summaryTotal = normalizeAmount(order.summary?.current_order_total)
  const total = summaryTotal > 0 ? summaryTotal : itemsTotal + shippingTotal

  if (order.email) {
    await sendMail(
      {
        to: order.email,
        subject: `Siparişiniz alındı #${displayId}`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #18181b;">
            <h1 style="font-size: 28px; line-height: 1.1; margin-bottom: 16px;">Siparişiniz alındı</h1>
            <p style="font-size: 15px; line-height: 1.8; color: #52525b;">
              Merhaba ${escapeHtml(customerName)}, siparişinizi başarıyla aldık.
              Hazırlık süreci başladığında sizi tekrar bilgilendireceğiz.
            </p>
            <div style="margin-top: 20px; padding: 20px; border: 1px solid #e4e4e7; border-radius: 16px; background: #fafafa;">
              <p><strong>Sipariş No:</strong> ${escapeHtml(String(displayId))}</p>
              <p><strong>Teslimat:</strong> ${escapeHtml(shippingMethodNames)}</p>
              <p><strong>Adres:</strong> ${escapeHtml(formatAddress(order.shipping_address))}</p>
              <p><strong>Toplam:</strong> ${escapeHtml(formatCurrency(total, currencyCode))}</p>
            </div>
            <table style="width: 100%; margin-top: 20px; border-collapse: collapse;">
              <tbody>
                ${items
                  .map(
                    (item) => `
                      <tr>
                        <td style="padding: 10px 0; border-bottom: 1px solid #e4e4e7;">
                          <strong>${escapeHtml(item.title || "Ürün")}</strong><br />
                          <span style="color: #71717a;">${item.quantity || 1} adet</span>
                        </td>
                        <td style="padding: 10px 0; border-bottom: 1px solid #e4e4e7; text-align: right;">
                          ${escapeHtml(formatCurrency(getLineItemTotal(item), currencyCode))}
                        </td>
                      </tr>
                    `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        `,
        text: [
          `Merhaba ${customerName},`,
          "",
          `Siparişiniz alındı. Sipariş No: ${displayId}`,
          `Teslimat: ${shippingMethodNames}`,
          `Adres: ${formatAddress(order.shipping_address)}`,
          `Toplam: ${formatCurrency(total, currencyCode)}`,
          "",
          "Ürünler:",
          ...items.map(
            (item) =>
              `- ${item.title || "Ürün"} x ${item.quantity || 1} / ${formatCurrency(getLineItemTotal(item), currencyCode)}`
          ),
        ].join("\n"),
      },
      logger,
      container
    )
  }

  const orderAdminRecipients = parseEmailList(mailSettings.orderAdminTo)
  const adminRecipients =
    orderAdminRecipients.length > 0
      ? orderAdminRecipients
      : parseEmailList(mailSettings.adminTo)

  if (adminRecipients.length > 0) {
    const adminOrderUrl = new URL(
      `/app/orders/${encodeURIComponent(order.id)}`,
      getAdminBaseUrl()
    ).toString()

    await sendMail(
      {
        to: adminRecipients,
        subject: `Yeni sipariş #${displayId}`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #18181b;">
            <h1 style="font-size: 28px; line-height: 1.1; margin-bottom: 16px;">Yeni sipariş geldi</h1>
            <div style="margin-top: 20px; padding: 20px; border: 1px solid #e4e4e7; border-radius: 16px; background: #fafafa;">
              <p><strong>Sipariş No:</strong> ${escapeHtml(String(displayId))}</p>
              <p><strong>Müşteri:</strong> ${escapeHtml(customerName)}</p>
              <p><strong>E-posta:</strong> ${escapeHtml(order.email || "-")}</p>
              <p><strong>Toplam:</strong> ${escapeHtml(formatCurrency(total, currencyCode))}</p>
            </div>
            <p style="margin-top: 20px;">
              <a href="${escapeHtml(adminOrderUrl)}" style="display: inline-block; padding: 14px 22px; border-radius: 14px; background: #18181b; color: white; text-decoration: none; font-weight: 600;">
                Medusa adminde siparişi aç
              </a>
            </p>
          </div>
        `,
        text: [
          `Yeni sipariş geldi: #${displayId}`,
          `Müşteri: ${customerName}`,
          `E-posta: ${order.email || "-"}`,
          `Toplam: ${formatCurrency(total, currencyCode)}`,
          `Admin: ${adminOrderUrl}`,
        ].join("\n"),
      },
      logger,
      container
    )
  }
}
