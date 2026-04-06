import {
  ContainerRegistrationKeys,
  Modules,
  remoteQueryObjectFromString,
} from "@medusajs/framework/utils"
import type {
  IOrderModuleService,
  MedusaContainer,
} from "@medusajs/framework/types"

import type StorefrontModuleService from "../../modules/storefront/service"

type ReturnRequestRecord = {
  id: string
  customer_id: string
  customer_name: string
  customer_email: string
  order_id?: string | null
  order_display_id?: string | null
  type: string
  subject: string
  message: string
  source: string
  status: string
  admin_reply?: string | null
  admin_reply_author?: string | null
  admin_reply_created_at?: string | Date | null
  created_at?: string | Date | null
  updated_at?: string | Date | null
}

type ReturnRequestView = {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  orderId?: string
  orderDisplayId?: string
  type: string
  typeLabel: string
  subject: string
  message: string
  source: string
  status: string
  statusLabel: string
  createdAt: string
  updatedAt?: string
  adminReply?: {
    author: string
    body: string
    createdAt: string
  }
}

type CreateReturnRequestInput = {
  customerId: string
  type: string
  subject: string
  message: string
  source?: string
  orderId?: string
}

type UpdateAdminReturnRequestInput = {
  status?: string
  adminReply?: string
  adminReplyAuthor?: string
}

type CustomerRecord = {
  id?: string
  email?: string
  first_name?: string
  last_name?: string
}

type OrderRecord = {
  id: string
  display_id?: string | number | null
  customer_id?: string | null
}

const RETURN_REQUEST_TYPE_LABELS: Record<string, string> = {
  damaged_package: "Hasarlı paket",
  missing_item: "Eksik ürün",
  wrong_item: "Yanlış ürün",
  return_request: "İade talebi",
  delivery_issue: "Teslimat sorunu",
  other: "Diğer",
}

const RETURN_REQUEST_STATUS_LABELS: Record<string, string> = {
  new: "Yeni",
  in_review: "İnceleniyor",
  waiting_customer: "Müşteri bekleniyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
  resolved: "Çözüldü",
}

function normalizeDate(value?: string | Date | null) {
  if (!value) {
    return new Date().toISOString()
  }

  return value instanceof Date ? value.toISOString() : value
}

function sortRequests(records: ReturnRequestRecord[]) {
  return [...records].sort((left, right) => {
    const leftDate = new Date(left.created_at ?? 0).getTime()
    const rightDate = new Date(right.created_at ?? 0).getTime()

    return rightDate - leftDate
  })
}

function mapReturnRequest(record: ReturnRequestRecord): ReturnRequestView {
  const adminReply =
    record.admin_reply && record.admin_reply_author && record.admin_reply_created_at
      ? {
          author: record.admin_reply_author,
          body: record.admin_reply,
          createdAt: normalizeDate(record.admin_reply_created_at),
        }
      : undefined

  return {
    id: record.id,
    customerId: record.customer_id,
    customerName: record.customer_name,
    customerEmail: record.customer_email,
    orderId: record.order_id ?? undefined,
    orderDisplayId: record.order_display_id ?? undefined,
    type: record.type,
    typeLabel: RETURN_REQUEST_TYPE_LABELS[record.type] ?? record.type,
    subject: record.subject,
    message: record.message,
    source: record.source,
    status: record.status,
    statusLabel: RETURN_REQUEST_STATUS_LABELS[record.status] ?? record.status,
    createdAt: normalizeDate(record.created_at),
    updatedAt: record.updated_at ? normalizeDate(record.updated_at) : undefined,
    adminReply,
  }
}

async function getReturnRequestRecord(
  storefrontModuleService: StorefrontModuleService,
  id: string
) {
  const requests = (await storefrontModuleService.listReturnRequests({
    id,
  })) as ReturnRequestRecord[]

  return requests[0]
}

async function getCustomerRecord(container: MedusaContainer, customerId: string) {
  const remoteQuery = container.resolve(ContainerRegistrationKeys.REMOTE_QUERY)
  const customers = (await remoteQuery(
    remoteQueryObjectFromString({
      entryPoint: "customer",
      variables: {
        filters: {
          id: customerId,
        },
      },
      fields: ["id", "email", "first_name", "last_name"],
    })
  )) as CustomerRecord[]

  return customers[0]
}

async function getOrderRecord(container: MedusaContainer, orderId: string) {
  const orderModuleService = container.resolve(Modules.ORDER) as IOrderModuleService

  return (await orderModuleService.retrieveOrder(orderId)) as OrderRecord
}

export function getReturnRequestStatusOptions() {
  return Object.entries(RETURN_REQUEST_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  }))
}

export function getReturnRequestTypeOptions() {
  return Object.entries(RETURN_REQUEST_TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
  }))
}

export async function listCustomerReturnRequests(
  storefrontModuleService: StorefrontModuleService,
  customerId: string
) {
  const records = (await storefrontModuleService.listReturnRequests({
    customer_id: customerId,
  })) as ReturnRequestRecord[]

  return sortRequests(records).map((request) => mapReturnRequest(request))
}

export async function listAdminReturnRequests(
  storefrontModuleService: StorefrontModuleService
) {
  const records =
    (await storefrontModuleService.listReturnRequests({})) as ReturnRequestRecord[]

  return sortRequests(records).map((request) => mapReturnRequest(request))
}

export async function createStorefrontReturnRequest(
  storefrontModuleService: StorefrontModuleService,
  container: MedusaContainer,
  input: CreateReturnRequestInput
) {
  const customer = await getCustomerRecord(container, input.customerId)
  const customerName =
    [customer?.first_name, customer?.last_name].filter(Boolean).join(" ").trim() ||
    customer?.email ||
    "Müşteri"

  let orderId: string | null = null
  let orderDisplayId: string | null = null

  if (input.orderId) {
    const order = await getOrderRecord(container, input.orderId)

    if (!order || order.customer_id !== input.customerId) {
      throw new Error("Seçilen sipariş bu hesaba ait değil.")
    }

    orderId = order.id
    orderDisplayId = order.display_id ? String(order.display_id) : order.id
  }

  const created = (await storefrontModuleService.createReturnRequests({
    customer_id: input.customerId,
    customer_name: customerName,
    customer_email: customer?.email || "",
    order_id: orderId,
    order_display_id: orderDisplayId,
    type: input.type,
    subject: input.subject.trim(),
    message: input.message.trim(),
    source: input.source?.trim() || "storefront-account-return-requests",
    status: "new",
  })) as ReturnRequestRecord

  return mapReturnRequest(created)
}

export async function updateAdminReturnRequest(
  storefrontModuleService: StorefrontModuleService,
  id: string,
  input: UpdateAdminReturnRequestInput
) {
  const current = await getReturnRequestRecord(storefrontModuleService, id)

  if (!current) {
    return null
  }

  const nextReplyBody =
    typeof input.adminReply === "string" ? input.adminReply.trim() : current.admin_reply
  const nextReplyAuthor =
    typeof input.adminReplyAuthor === "string"
      ? input.adminReplyAuthor.trim()
      : current.admin_reply_author || "Kaymak Yoğurt"

  await storefrontModuleService.updateReturnRequests({
    selector: { id },
    data: {
      status: input.status ?? current.status,
      admin_reply: nextReplyBody || null,
      admin_reply_author: nextReplyBody ? nextReplyAuthor || "Kaymak Yoğurt" : null,
      admin_reply_created_at: nextReplyBody ? new Date() : null,
    },
  } as any)

  const updated = await getReturnRequestRecord(storefrontModuleService, id)

  return updated ? mapReturnRequest(updated) : null
}
