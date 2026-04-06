import { Modules } from "@medusajs/framework/utils"
import type { IOrderModuleService, MedusaContainer } from "@medusajs/framework/types"

type OrderAddressRecord = {
  first_name?: string | null
  last_name?: string | null
  company?: string | null
  phone?: string | null
  address_1?: string | null
  address_2?: string | null
  city?: string | null
  province?: string | null
  postal_code?: string | null
  country_code?: string | null
}

type OrderLineItemRecord = {
  id?: string | null
  title?: string | null
  thumbnail?: string | null
  quantity?: number | null
  total?: unknown
  unit_price?: unknown
  product_handle?: string | null
}

type OrderItemRecord = {
  id?: string | null
  quantity?: number | null
  total?: unknown
  item?: OrderLineItemRecord | null
  title?: string | null
  thumbnail?: string | null
  product_handle?: string | null
  unit_price?: unknown
}

type OrderRecord = {
  id: string
  display_id?: string | number | null
  status?: string | null
  total?: unknown
  currency_code?: string | null
  created_at?: string | Date | null
  email?: string | null
  customer_id?: string | null
  items?: OrderItemRecord[] | null
  shipping_methods?: Array<{
    name?: string | null
    amount?: unknown
  }> | null
  shipping_address?: OrderAddressRecord | null
  billing_address?: OrderAddressRecord | null
  summary?: {
    current_order_total?: unknown
  } | null
  metadata?: Record<string, unknown> | null
}

type CustomerOrderPaymentSummaryInput = {
  providerLabel?: string
  maskedCardNumber?: string
  cardHolderName?: string
  cardAssociation?: string
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Onay bekliyor",
  completed: "Tamamlandı",
  draft: "Taslak",
  archived: "Arşivlendi",
  canceled: "İptal edildi",
  requires_action: "İşlem gerekiyor",
}

function readString(value: unknown) {
  return typeof value === "string" ? value : undefined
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

function readRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined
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
    const record = value as Record<string, unknown>

    for (const key of ["value", "amount", "raw", "raw_value"]) {
      if (key in record) {
        return normalizeAmount(record[key])
      }
    }
  }

  return 0
}

function normalizeDate(value?: string | Date | null) {
  if (!value) {
    return new Date().toISOString()
  }

  return value instanceof Date ? value.toISOString() : value
}

function formatOrderNumber(
  displayId: string | number | null | undefined,
  fallbackOrderId: string
) {
  if (typeof displayId === "number" && Number.isFinite(displayId)) {
    return `KY-${String(displayId).padStart(6, "0")}`
  }

  if (typeof displayId === "string" && displayId.trim()) {
    const digits = displayId.replace(/\D+/g, "")

    if (digits) {
      return `KY-${digits.padStart(6, "0")}`
    }

    return displayId.trim().toUpperCase()
  }

  return `KY-${fallbackOrderId.replace(/[^a-zA-Z0-9]/g, "").slice(-8).toUpperCase()}`
}

function normalizeAddress(address?: OrderAddressRecord | null) {
  if (!address) {
    return undefined
  }

  return {
    firstName: address.first_name ?? undefined,
    lastName: address.last_name ?? undefined,
    company: address.company ?? undefined,
    phone: address.phone ?? undefined,
    address1: address.address_1 ?? undefined,
    address2: address.address_2 ?? undefined,
    city: address.city ?? undefined,
    province: address.province ?? undefined,
    postalCode: address.postal_code ?? undefined,
    countryCode: address.country_code ?? undefined,
  }
}

function normalizePaymentSummary(metadata?: Record<string, unknown> | null) {
  const summary = readRecord(metadata?.payment_summary)

  if (!summary) {
    return undefined
  }

  const providerLabel = readString(summary.providerLabel)
  const maskedCardNumber = readString(summary.maskedCardNumber)
  const cardHolderName = readString(summary.cardHolderName)
  const cardAssociation = readString(summary.cardAssociation)

  if (!providerLabel && !maskedCardNumber && !cardHolderName && !cardAssociation) {
    return undefined
  }

  return {
    providerLabel,
    maskedCardNumber,
    cardHolderName,
    cardAssociation,
  }
}

function normalizeLineItem(item: OrderItemRecord) {
  const line = item.item ?? item
  const id = line.id ?? item.id

  if (!id) {
    return null
  }

  const quantity = item.quantity ?? line.quantity ?? 1
  const explicitTotal = normalizeAmount(item.total)
  const fallbackTotal = normalizeAmount(line.total)
  const unitPrice = normalizeAmount(line.unit_price ?? item.unit_price)

  return {
    id,
    title: line.title ?? item.title ?? "Ürün",
    productSlug: line.product_handle ?? item.product_handle ?? undefined,
    thumbnail: line.thumbnail ?? item.thumbnail ?? undefined,
    quantity,
    total:
      explicitTotal > 0
        ? explicitTotal
        : fallbackTotal > 0
          ? fallbackTotal
          : unitPrice * Math.max(1, quantity),
  }
}

function mapOrder(record: OrderRecord) {
  const status = record.status ?? "pending"
  const orderTotal = normalizeAmount(record.total)
  const summaryTotal = normalizeAmount(record.summary?.current_order_total)
  const items = (record.items ?? [])
    .map((item) => normalizeLineItem(item))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
  const shippingMethods =
    record.shipping_methods
      ?.map((method) => method.name)
      .filter((method): method is string => Boolean(method)) ?? []

  return {
    id: record.id,
    displayId: formatOrderNumber(record.display_id, record.id),
    status,
    statusLabel: ORDER_STATUS_LABELS[status] ?? status,
    total: summaryTotal > 0 ? summaryTotal : orderTotal,
    currencyCode: (record.currency_code ?? "TRY").toUpperCase(),
    createdAt: normalizeDate(record.created_at),
    email: record.email ?? undefined,
    items,
    shippingMethods,
    shippingAddress: normalizeAddress(record.shipping_address),
    billingAddress: normalizeAddress(record.billing_address),
    paymentSummary: normalizePaymentSummary(record.metadata),
  }
}

async function getOrderModuleService(container: MedusaContainer) {
  return container.resolve(Modules.ORDER) as IOrderModuleService
}

async function getCustomerOrderRecord(container: MedusaContainer, customerId: string, orderId: string) {
  const orderModuleService = await getOrderModuleService(container)

  const order = (await orderModuleService.retrieveOrder(orderId, {
    relations: ["items", "items.item", "shipping_methods", "shipping_address", "billing_address"],
  })) as OrderRecord

  if (!order || order.customer_id !== customerId) {
    return null
  }

  return order
}

export async function listCustomerOrders(container: MedusaContainer, customerId: string) {
  const orderModuleService = await getOrderModuleService(container)

  const orders = (await orderModuleService.listOrders(
    { customer_id: customerId },
    {
      relations: ["items", "items.item", "shipping_methods", "shipping_address", "billing_address"],
    }
  )) as OrderRecord[]

  return [...orders]
    .sort((left, right) => {
      const leftDate = new Date(left.created_at ?? 0).getTime()
      const rightDate = new Date(right.created_at ?? 0).getTime()

      return rightDate - leftDate
    })
    .map((order) => mapOrder(order))
}

export async function updateCustomerOrderPaymentSummary(
  container: MedusaContainer,
  customerId: string,
  orderId: string,
  paymentSummary: CustomerOrderPaymentSummaryInput
) {
  const orderModuleService = await getOrderModuleService(container)
  const order = await getCustomerOrderRecord(container, customerId, orderId)

  if (!order) {
    throw new Error("Seçilen sipariş bu hesaba ait değil.")
  }

  const currentMetadata = readRecord(order.metadata) ?? {}
  const nextMetadata = {
    ...currentMetadata,
    payment_summary: {
      ...readRecord(currentMetadata.payment_summary),
      ...paymentSummary,
    },
  }

  await orderModuleService.updateOrders(orderId, {
    metadata: nextMetadata,
  })

  return true
}
