const Iyzipay = require("iyzipay")

import type { MedusaContainer } from "@medusajs/framework/types"

import { STOREFRONT_MODULE } from "../../modules/storefront"
import type StorefrontModuleService from "../../modules/storefront/service"
import { getStorefrontSettingValue } from "./settings-service"

type IyzicoStoredSettings = {
  enabled?: boolean
  label?: string
  providerId?: string
  apiKey?: string
  secretKey?: string
  uri?: string
  locale?: string
  installment?: number
  basketIdPrefix?: string
  requireIdentityNumber?: boolean
}

export type IyzicoCardInput = {
  cardHolderName: string
  cardNumber: string
  expireMonth: string
  expireYear: string
  cvc: string
  identityNumber?: string
}

export type IyzicoBasketItemInput = {
  id: string
  name: string
  category?: string
  quantity: number
  price: number
}

export type IyzicoAddressInput = {
  firstName: string
  lastName: string
  address1: string
  address2?: string
  city: string
  province?: string
  postalCode?: string
  countryCode?: string
  phone: string
}

export type IyzicoCheckoutPaymentInput = {
  cartId: string
  email: string
  customerId?: string
  customerIp?: string
  card: IyzicoCardInput
  shippingAddress: IyzicoAddressInput
  billingAddress?: IyzicoAddressInput
  items: IyzicoBasketItemInput[]
  subtotal: number
  shippingAmount: number
  total: number
}

export type IyzicoPublicSettings = {
  enabled: boolean
  label: string
  providerId: string
  installment: number
  requireIdentityNumber: boolean
}

type IyzicoRuntimeSettings = IyzicoPublicSettings & {
  apiKey: string
  secretKey: string
  uri: string
  locale: string
  basketIdPrefix: string
}

export type IyzicoPaymentResult = {
  status: string
  paymentId?: string
  conversationId?: string
  basketId?: string
  price?: string
  paidPrice?: string
  authCode?: string
  errorCode?: string
  errorMessage?: string
  raw?: Record<string, unknown>
}

function readString(value: unknown, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback
}

function readBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback
}

function readNumber(value: unknown, fallback: number) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value
  }

  if (typeof value === "string") {
    const parsed = Number(value)

    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return fallback
}

function toAmount(value: number) {
  return Math.max(0, Number(value || 0)).toFixed(2)
}

function sanitizeDigits(value: string) {
  return value.replace(/\D+/g, "")
}

function normalizeExpireYear(value: string) {
  const digits = sanitizeDigits(value)

  if (digits.length === 2) {
    return `20${digits}`
  }

  return digits.slice(0, 4)
}

function normalizePhone(phone: string) {
  const digits = sanitizeDigits(phone)

  if (!digits) {
    return "+905000000000"
  }

  if (digits.startsWith("90")) {
    return `+${digits}`
  }

  if (digits.startsWith("0")) {
    return `+90${digits.slice(1)}`
  }

  return `+90${digits}`
}

function formatDateTime(value: Date) {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, "0")
  const day = String(value.getDate()).padStart(2, "0")
  const hours = String(value.getHours()).padStart(2, "0")
  const minutes = String(value.getMinutes()).padStart(2, "0")
  const seconds = String(value.getSeconds()).padStart(2, "0")

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

function getCountryName(countryCode?: string) {
  if (!countryCode) {
    return "Turkey"
  }

  return countryCode.toLowerCase() === "tr" ? "Turkey" : countryCode.toUpperCase()
}

function getCombinedAddress(address: IyzicoAddressInput) {
  return [address.address1, address.address2].filter(Boolean).join(" ").trim()
}

function getIdentityNumber(
  settings: IyzicoRuntimeSettings,
  card: IyzicoCardInput
) {
  const normalized = sanitizeDigits(card.identityNumber || "")

  if (normalized.length >= 10) {
    return normalized.slice(0, 11)
  }

  if (settings.requireIdentityNumber) {
    throw new Error("Kart odemesi icin TC kimlik veya vergi numarasi gerekli.")
  }

  return "11111111111"
}

async function getStoredIyzicoSettings(container: MedusaContainer) {
  const storefrontModuleService = container.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  return (await getStorefrontSettingValue(
    storefrontModuleService,
    "iyzico"
  )) as IyzicoStoredSettings
}

export async function getIyzicoRuntimeSettings(
  container: MedusaContainer
): Promise<IyzicoRuntimeSettings> {
  const stored = await getStoredIyzicoSettings(container)

  return {
    enabled: readBoolean(stored.enabled, false),
    label: readString(stored.label, "Kredi karti ile ode"),
    providerId: readString(stored.providerId, "pp_system_default"),
    apiKey: readString(stored.apiKey, process.env.IYZIPAY_API_KEY || ""),
    secretKey: readString(stored.secretKey, process.env.IYZIPAY_SECRET_KEY || ""),
    uri: readString(stored.uri, process.env.IYZIPAY_URI || "https://sandbox-api.iyzipay.com"),
    locale: readString(stored.locale, "tr"),
    installment: readNumber(stored.installment, 1),
    basketIdPrefix: readString(stored.basketIdPrefix, "KYMK"),
    requireIdentityNumber: readBoolean(stored.requireIdentityNumber, true),
  }
}

export async function getPublicIyzicoSettings(
  container: MedusaContainer
): Promise<IyzicoPublicSettings> {
  const settings = await getIyzicoRuntimeSettings(container)
  const isConfigured = Boolean(settings.apiKey && settings.secretKey && settings.uri)

  return {
    enabled: settings.enabled && isConfigured,
    label: settings.label,
    providerId: settings.providerId,
    installment: settings.installment,
    requireIdentityNumber: settings.requireIdentityNumber,
  }
}

function createIyzicoClient(settings: IyzicoRuntimeSettings) {
  return new Iyzipay({
    apiKey: settings.apiKey,
    secretKey: settings.secretKey,
    uri: settings.uri,
  })
}

function validateCheckoutInput(input: IyzicoCheckoutPaymentInput) {
  if (!input.cartId) {
    throw new Error("Kart odemesi icin cartId zorunlu.")
  }

  if (!input.email) {
    throw new Error("Kart odemesi icin e-posta bilgisi zorunlu.")
  }

  if (!input.items.length) {
    throw new Error("Kart odemesi icin sepette urun olmali.")
  }

  if (input.total <= 0) {
    throw new Error("Kart odemesi icin toplam tutar gecerli degil.")
  }
}

export async function createIyzicoPayment(
  container: MedusaContainer,
  input: IyzicoCheckoutPaymentInput
): Promise<IyzicoPaymentResult> {
  validateCheckoutInput(input)

  const settings = await getIyzicoRuntimeSettings(container)

  if (!settings.enabled) {
    throw new Error("Iyzico odemesi aktif degil.")
  }

  if (!settings.apiKey || !settings.secretKey || !settings.uri) {
    throw new Error("Iyzico API ayarlari eksik.")
  }

  const now = new Date()
  const dateTime = formatDateTime(now)
  const shippingAddress = input.shippingAddress
  const billingAddress = input.billingAddress ?? input.shippingAddress
  const basketId = `${settings.basketIdPrefix}-${input.cartId}`
  const conversationId = `${input.cartId}-${now.getTime()}`
  const paymentCard = {
    cardHolderName: readString(input.card.cardHolderName),
    cardNumber: sanitizeDigits(input.card.cardNumber),
    expireMonth: sanitizeDigits(input.card.expireMonth).padStart(2, "0").slice(-2),
    expireYear: normalizeExpireYear(input.card.expireYear),
    cvc: sanitizeDigits(input.card.cvc),
    registerCard: "0",
  }

  if (
    !paymentCard.cardHolderName ||
    paymentCard.cardNumber.length < 13 ||
    paymentCard.expireMonth.length !== 2 ||
    paymentCard.expireYear.length !== 4 ||
    paymentCard.cvc.length < 3
  ) {
    throw new Error("Kart bilgileri eksik veya gecersiz.")
  }

  const buyerName = readString(shippingAddress.firstName) || "Musteri"
  const buyerSurname = readString(shippingAddress.lastName) || "Kayit"
  const identityNumber = getIdentityNumber(settings, input.card)

  const request = {
    locale:
      settings.locale.toLowerCase() === "en" ? Iyzipay.LOCALE.EN : Iyzipay.LOCALE.TR,
    conversationId,
    price: toAmount(input.subtotal),
    paidPrice: toAmount(input.total),
    currency: Iyzipay.CURRENCY.TRY,
    installment: String(Math.max(1, settings.installment)),
    basketId,
    paymentChannel: Iyzipay.PAYMENT_CHANNEL.WEB,
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
    paymentCard,
    buyer: {
      id: input.customerId || input.cartId,
      name: buyerName,
      surname: buyerSurname,
      gsmNumber: normalizePhone(shippingAddress.phone),
      email: input.email,
      identityNumber,
      lastLoginDate: dateTime,
      registrationDate: dateTime,
      registrationAddress: getCombinedAddress(shippingAddress),
      ip: input.customerIp || "127.0.0.1",
      city: shippingAddress.city,
      country: getCountryName(shippingAddress.countryCode),
      zipCode: shippingAddress.postalCode || "21000",
    },
    shippingAddress: {
      contactName: `${buyerName} ${buyerSurname}`.trim(),
      city: shippingAddress.city,
      country: getCountryName(shippingAddress.countryCode),
      address: getCombinedAddress(shippingAddress),
      zipCode: shippingAddress.postalCode || "21000",
    },
    billingAddress: {
      contactName: `${billingAddress.firstName} ${billingAddress.lastName}`.trim(),
      city: billingAddress.city,
      country: getCountryName(billingAddress.countryCode),
      address: getCombinedAddress(billingAddress),
      zipCode: billingAddress.postalCode || "21000",
    },
    basketItems: input.items.map((item) => ({
      id: item.id,
      name: item.name,
      category1: item.category || "Genel",
      itemType: Iyzipay.BASKET_ITEM_TYPE.PHYSICAL,
      price: toAmount(item.price * item.quantity),
    })),
  }

  const iyzico = createIyzicoClient(settings)
  const result = await new Promise<Record<string, unknown>>((resolve, reject) => {
    iyzico.payment.create(
      request,
      (error: Error | null, response: Record<string, unknown>) => {
        if (error) {
          reject(error)
          return
        }

        resolve(response || {})
      }
    )
  })

  const status = readString(result.status)

  if (status.toLowerCase() !== "success") {
    throw new Error(
      readString(result.errorMessage, "Kart odemesi iyzico tarafinda basarisiz oldu.")
    )
  }

  return {
    status,
    paymentId: readString(result.paymentId),
    conversationId: readString(result.conversationId),
    basketId: readString(result.basketId),
    price: readString(result.price),
    paidPrice: readString(result.paidPrice),
    authCode: readString(result.authCode),
    errorCode: readString(result.errorCode),
    errorMessage: readString(result.errorMessage),
    raw: result,
  }
}
