import {
  ContainerRegistrationKeys,
  remoteQueryObjectFromString,
} from "@medusajs/framework/utils"
import type { MedusaContainer } from "@medusajs/framework/types"

import type StorefrontModuleService from "../../modules/storefront/service"

type ProductReviewRecord = {
  id: string
  product_slug: string
  customer_id?: string | null
  author_name: string
  author_email: string
  rating: number
  title?: string | null
  body: string
  status: string
  verified_purchase?: boolean | null
  reply_author?: string | null
  reply_body?: string | null
  reply_created_at?: string | Date | null
  created_at?: string | Date | null
  updated_at?: string | Date | null
}

type ProductReviewView = {
  id: string
  productSlug: string
  customerId?: string | null
  author: string
  authorEmail: string
  rating: number
  title?: string
  body: string
  status: string
  verifiedPurchase: boolean
  createdAt: string
  updatedAt?: string
  reply?: {
    author: string
    body: string
    createdAt: string
  }
}

type ProductReviewSummary = {
  averageRating: number
  reviewCount: number
  distribution: Array<{
    rating: number
    count: number
  }>
}

type CreateProductReviewInput = {
  productSlug: string
  rating: number
  title?: string
  body: string
  customerId: string
}

type UpdateAdminProductReviewInput = {
  status?: string
  replyBody?: string
  replyAuthor?: string
}

type CustomerRecord = {
  id?: string
  email?: string
  first_name?: string
  last_name?: string
}

function normalizeDate(value?: string | Date | null) {
  if (!value) {
    return new Date().toISOString()
  }

  return value instanceof Date ? value.toISOString() : value
}

function sortReviews(records: ProductReviewRecord[]) {
  return [...records].sort((left, right) => {
    const leftDate = new Date(left.created_at ?? 0).getTime()
    const rightDate = new Date(right.created_at ?? 0).getTime()

    return rightDate - leftDate
  })
}

function mapProductReview(record: ProductReviewRecord): ProductReviewView {
  const reply =
    record.reply_author && record.reply_body && record.reply_created_at
      ? {
          author: record.reply_author,
          body: record.reply_body,
          createdAt: normalizeDate(record.reply_created_at),
        }
      : undefined

  return {
    id: record.id,
    productSlug: record.product_slug,
    customerId: record.customer_id ?? null,
    author: record.author_name,
    authorEmail: record.author_email,
    rating: record.rating,
    title: record.title ?? undefined,
    body: record.body,
    status: record.status,
    verifiedPurchase: Boolean(record.verified_purchase),
    createdAt: normalizeDate(record.created_at),
    updatedAt: record.updated_at ? normalizeDate(record.updated_at) : undefined,
    reply,
  }
}

async function getProductReviewRecord(
  storefrontModuleService: StorefrontModuleService,
  id: string
) {
  const reviews = (await storefrontModuleService.listProductReviews({
    id,
  })) as ProductReviewRecord[]

  return reviews[0]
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

export function buildProductReviewSummary(
  reviews: ProductReviewView[]
): ProductReviewSummary {
  if (!reviews.length) {
    return {
      averageRating: 0,
      reviewCount: 0,
      distribution: [5, 4, 3, 2, 1].map((rating) => ({
        rating,
        count: 0,
      })),
    }
  }

  const total = reviews.reduce((sum, review) => sum + review.rating, 0)

  return {
    averageRating: Number((total / reviews.length).toFixed(1)),
    reviewCount: reviews.length,
    distribution: [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: reviews.filter((review) => review.rating === rating).length,
    })),
  }
}

export async function listPublishedProductReviews(
  storefrontModuleService: StorefrontModuleService,
  productSlug: string
) {
  const records = (await storefrontModuleService.listProductReviews({
    product_slug: productSlug,
    status: "published",
  })) as ProductReviewRecord[]

  return sortReviews(records).map((review) => mapProductReview(review))
}

export async function listAdminProductReviews(
  storefrontModuleService: StorefrontModuleService
) {
  const records =
    (await storefrontModuleService.listProductReviews({})) as ProductReviewRecord[]

  return sortReviews(records).map((review) => mapProductReview(review))
}

export async function createStorefrontProductReview(
  storefrontModuleService: StorefrontModuleService,
  container: MedusaContainer,
  input: CreateProductReviewInput
) {
  const customer = await getCustomerRecord(container, input.customerId)
  const authorName =
    [customer?.first_name, customer?.last_name].filter(Boolean).join(" ").trim() ||
    customer?.email ||
    "Müşteri"

  const created = (await storefrontModuleService.createProductReviews({
    product_slug: input.productSlug,
    customer_id: input.customerId,
    author_name: authorName,
    author_email: customer?.email || "",
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    title: input.title?.trim() || null,
    body: input.body.trim(),
    status: "pending",
    verified_purchase: false,
  })) as ProductReviewRecord

  return mapProductReview(created)
}

export async function updateAdminProductReview(
  storefrontModuleService: StorefrontModuleService,
  id: string,
  input: UpdateAdminProductReviewInput
) {
  const current = await getProductReviewRecord(storefrontModuleService, id)

  if (!current) {
    return null
  }

  const nextReplyBody =
    typeof input.replyBody === "string" ? input.replyBody.trim() : current.reply_body
  const nextReplyAuthor =
    typeof input.replyAuthor === "string"
      ? input.replyAuthor.trim()
      : current.reply_author || "Kaymak Yoğurt"

  await storefrontModuleService.updateProductReviews({
    selector: { id },
    data: {
      status: input.status ?? current.status,
      reply_body: nextReplyBody || null,
      reply_author: nextReplyBody ? nextReplyAuthor || "Kaymak Yoğurt" : null,
      reply_created_at: nextReplyBody ? new Date() : null,
    },
  } as any)

  const updated = await getProductReviewRecord(storefrontModuleService, id)

  return updated ? mapProductReview(updated) : null
}
