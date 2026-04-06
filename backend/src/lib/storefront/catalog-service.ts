import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { MedusaContainer } from "@medusajs/framework/types"

import {
  storefrontCategories,
  storefrontProductGroups,
  storefrontProducts,
} from "./catalog-data"

type ProductMetadataShape = {
  source?: string
  shortDescription?: string
  compareAtPrice?: number
  price?: number
  rating?: number
  reviewCount?: number
  badge?: string
  image?: string
  gallery?: string[]
  details?: Array<{ label: string; value: string }>
}

type ProductPriceShape = {
  amount?: number | null
}

type ProductVariantShape = {
  prices?: ProductPriceShape[] | null
}

type ProductCategoryShape = {
  handle?: string
  name?: string
}

type ProductImageShape = {
  url?: string
}

type CatalogProductQueryShape = {
  id: string
  title: string
  subtitle?: string | null
  description?: string | null
  handle: string
  thumbnail?: string | null
  metadata?: ProductMetadataShape | null
  variants?: ProductVariantShape[] | null
  categories?: ProductCategoryShape[] | null
  images?: ProductImageShape[] | null
}

type CategoryQueryShape = {
  id: string
  handle: string
  name: string
  description?: string | null
  metadata?: Record<string, unknown> | null
}

const categoryOrder = new Map(storefrontCategories.map((category, index) => [category.slug, index]))
const productOrder = new Map(storefrontProducts.map((product, index) => [product.slug, index]))

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string")
}

function isDetailsArray(
  value: unknown
): value is Array<{
  label: string
  value: string
}> {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "label" in item &&
        "value" in item &&
        typeof item.label === "string" &&
        typeof item.value === "string"
    )
  )
}

function mapCategory(category: CategoryQueryShape) {
  const defaultCategory = storefrontCategories.find((item) => item.slug === category.handle)

  return {
    slug: category.handle,
    name: category.name,
    description: category.description || defaultCategory?.description || "",
    eyebrow:
      (category.metadata?.eyebrow as string | undefined) ||
      defaultCategory?.eyebrow ||
      "Kategori",
  }
}

function getProductPrice(product: CatalogProductQueryShape, metadata: ProductMetadataShape) {
  if (typeof metadata.price === "number") {
    return metadata.price
  }

  const variantPrice = product.variants
    ?.flatMap((variant) => variant.prices ?? [])
    .find((price) => typeof price.amount === "number")?.amount

  if (typeof variantPrice === "number") {
    return variantPrice
  }

  const defaultProduct = storefrontProducts.find((item) => item.slug === product.handle)

  return defaultProduct?.price || 0
}

function getShortDescription(product: CatalogProductQueryShape, metadata: ProductMetadataShape) {
  if (metadata.shortDescription) {
    return metadata.shortDescription
  }

  if (product.subtitle) {
    return product.subtitle
  }

  if (product.description) {
    return product.description.length > 120
      ? `${product.description.slice(0, 117).trim()}...`
      : product.description
  }

  const defaultProduct = storefrontProducts.find((item) => item.slug === product.handle)

  return defaultProduct?.shortDescription || ""
}

function mapProduct(product: CatalogProductQueryShape) {
  const metadata = (product.metadata ?? {}) as ProductMetadataShape
  const category = product.categories?.[0]
  const defaultProduct = storefrontProducts.find((item) => item.slug === product.handle)
  const gallery =
    (isStringArray(metadata.gallery) ? metadata.gallery : undefined) ||
    product.images?.map((image) => image.url).filter(Boolean) ||
    defaultProduct?.gallery ||
    ["/products/kahvalti.svg"]

  return {
    id: product.id,
    slug: product.handle,
    name: product.title,
    category:
      category?.name ||
      storefrontCategories.find((item) => item.slug === category?.handle)?.name ||
      "Ürün",
    categorySlug: category?.handle || defaultProduct?.categorySlug || "yogurt",
    shortDescription: getShortDescription(product, metadata),
    description: product.description || defaultProduct?.description || "",
    price: getProductPrice(product, metadata),
    compareAtPrice:
      typeof metadata.compareAtPrice === "number"
        ? metadata.compareAtPrice
        : defaultProduct?.compareAtPrice,
    rating: typeof metadata.rating === "number" ? metadata.rating : defaultProduct?.rating || 0,
    reviewCount:
      typeof metadata.reviewCount === "number"
        ? metadata.reviewCount
        : defaultProduct?.reviewCount || 0,
    badge: metadata.badge || defaultProduct?.badge,
    image: metadata.image || product.thumbnail || gallery[0],
    gallery,
    highlights: [],
    details:
      (isDetailsArray(metadata.details) ? metadata.details : undefined) ||
      defaultProduct?.details ||
      [],
  }
}

export async function getStorefrontCatalog(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const [{ data: productCategories }, { data: products }] = await Promise.all([
    query.graph({
      entity: "product_category",
      fields: ["id", "handle", "name", "description", "metadata"],
      filters: {
        handle: storefrontCategories.map((category) => category.slug),
        is_active: true,
      },
      pagination: {
        take: 100,
        skip: 0,
      },
    }),
    query.graph({
      entity: "product",
      fields: [
        "id",
        "title",
        "subtitle",
        "description",
        "handle",
        "thumbnail",
        "metadata",
        "images.url",
        "variants.id",
        "variants.prices.amount",
        "categories.handle",
        "categories.name",
      ],
      filters: {
        status: "published",
      },
      pagination: {
        take: 200,
        skip: 0,
      },
    }),
  ])

  const catalogCategories = ((productCategories ?? []) as CategoryQueryShape[])
    .map(mapCategory)
    .sort(
      (left, right) =>
        (categoryOrder.get(left.slug) ?? Number.MAX_SAFE_INTEGER) -
        (categoryOrder.get(right.slug) ?? Number.MAX_SAFE_INTEGER)
    )

  const catalogProducts = ((products ?? []) as CatalogProductQueryShape[])
    .filter((product) => Boolean(product.handle))
    .filter((product) =>
      product.categories?.some((category) =>
        storefrontCategories.some((item) => item.slug === category.handle)
      )
    )
    .map(mapProduct)
    .sort(
      (left, right) =>
        (productOrder.get(left.slug) ?? Number.MAX_SAFE_INTEGER) -
        (productOrder.get(right.slug) ?? Number.MAX_SAFE_INTEGER)
    )

  return {
    categories: catalogCategories.length > 0 ? catalogCategories : storefrontCategories,
    productGroups: storefrontProductGroups,
    products: catalogProducts,
  }
}
