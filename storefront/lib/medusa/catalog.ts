import {
  categories as fallbackCategories,
  getBestSellerProducts as getFallbackBestSellerProducts,
  getCategoryBySlug as getFallbackCategoryBySlug,
  getProductBySlug as getFallbackProductBySlug,
  getProductGroupBySlug as getFallbackProductGroupBySlug,
  getProductsByCategory as getFallbackProductsByCategory,
  getProductsByCategorySlugs as getFallbackProductsByCategorySlugs,
  getRelatedProducts as getFallbackRelatedProducts,
  productGroups as fallbackProductGroups,
  products as fallbackProducts,
} from "@/lib/store-data";
import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type { Category, Product, ProductGroup } from "@/lib/types";

const MEDUSA_PRODUCTS_PATH =
  process.env.MEDUSA_PRODUCTS_PATH ??
  "/store/products?fields=id,title,subtitle,description,handle,thumbnail,metadata,*images,*variants,*variants.prices,*categories";

const MEDUSA_PRODUCT_CATEGORIES_PATH =
  process.env.MEDUSA_PRODUCT_CATEGORIES_PATH ??
  "/store/product-categories?fields=id,handle,name,description,metadata";

type MedusaCategoryResponse = Partial<{
  product_categories: Array<
    Partial<Category> & {
      handle?: string | null;
      metadata?: Record<string, unknown> | null;
    }
  >;
}>;

type MedusaProductPrice = {
  amount?: number | null;
};

type MedusaProductVariant = {
  id?: string | null;
  prices?: MedusaProductPrice[] | null;
};

type MedusaProductCategory = {
  handle?: string | null;
  name?: string | null;
};

type MedusaProductImage = {
  url?: string | null;
};

type MedusaProductResponse = Partial<{
  products: Array<
    Partial<Product> & {
      title?: string;
      subtitle?: string | null;
      handle?: string;
      thumbnail?: string | null;
      metadata?: Record<string, unknown> | null;
      variants?: MedusaProductVariant[] | null;
      categories?: MedusaProductCategory[] | null;
      images?: MedusaProductImage[] | null;
    }
  >;
}>;

type ProductMetadataShape = {
  shortDescription?: string;
  compareAtPrice?: number;
  price?: number;
  rating?: number;
  reviewCount?: number;
  badge?: string;
  image?: string;
  gallery?: string[];
  details?: Array<{ label: string; value: string }>;
};

const EMPTY_LIVE_CATALOG = {
  categories: [] as Category[],
  productGroups: fallbackProductGroups,
  products: [] as Product[],
};

const productOrder = new Map(fallbackProducts.map((product, index) => [product.slug, index]));

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isDetailsArray(
  value: unknown,
): value is Array<{
  label: string;
  value: string;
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
        typeof item.value === "string",
    )
  );
}

function normalizeCategory(
  category: Partial<Category> & {
    handle?: string | null;
    metadata?: Record<string, unknown> | null;
  },
): Category | null {
  const slug = category.slug ?? category.handle ?? undefined;

  if (!slug || !category.name) {
    return null;
  }

  return {
    slug,
    name: category.name,
    description: category.description ?? "",
    eyebrow: (category.metadata?.eyebrow as string | undefined) ?? "Kategori",
  };
}

function normalizeProductGroup(group: Partial<ProductGroup>): ProductGroup | null {
  if (!group.slug || !group.title || !group.categorySlugs?.length) {
    return null;
  }

  return {
    slug: group.slug,
    title: group.title,
    description: group.description ?? "",
    categorySlugs: group.categorySlugs.filter(Boolean),
  };
}

function getShortDescription(
  product: Partial<Product> & {
    subtitle?: string | null;
    description?: string;
    metadata?: Record<string, unknown> | null;
  },
  metadata: ProductMetadataShape,
) {
  if (metadata.shortDescription) {
    return metadata.shortDescription;
  }

  if (product.subtitle) {
    return product.subtitle;
  }

  if (product.description) {
    return product.description.length > 120
      ? `${product.description.slice(0, 117).trim()}...`
      : product.description;
  }

  return "";
}

function getProductPrice(
  product: Partial<Product> & {
    variants?: MedusaProductVariant[] | null;
  },
  metadata: ProductMetadataShape,
) {
  if (typeof metadata.price === "number") {
    return metadata.price;
  }

  const variantPrice = product.variants
    ?.flatMap((variant) => variant.prices ?? [])
    .find((price) => typeof price.amount === "number")?.amount;

  return typeof variantPrice === "number" ? variantPrice : 0;
}

function normalizeProduct(
  product: Partial<Product> & {
    title?: string;
    subtitle?: string | null;
    thumbnail?: string | null;
    metadata?: Record<string, unknown> | null;
    variants?: MedusaProductVariant[] | null;
    categories?: MedusaProductCategory[] | null;
    images?: MedusaProductImage[] | null;
  },
): Product | null {
  if (!product.id || !product.slug || !(product.name ?? product.title)) {
    return null;
  }

  const metadata = (product.metadata ?? {}) as ProductMetadataShape;
  const category = product.categories?.[0];
  const gallery = [
    ...(isStringArray(metadata.gallery) ? metadata.gallery : []),
    ...(product.images?.map((image) => image.url).filter((url): url is string => Boolean(url)) ?? []),
  ];
  const primaryImage =
    metadata.image ?? product.image ?? product.thumbnail ?? gallery[0] ?? "/products/kahvalti.svg";

  return {
    id: product.id,
    variantId: product.variants?.[0]?.id ?? undefined,
    slug: product.slug,
    name: product.name ?? product.title ?? "Ürün",
    category: category?.name ?? "Ürün",
    categorySlug: category?.handle ?? "genel",
    shortDescription: getShortDescription(product, metadata),
    description: product.description ?? "",
    price: getProductPrice(product, metadata),
    compareAtPrice:
      typeof metadata.compareAtPrice === "number" ? metadata.compareAtPrice : undefined,
    rating: typeof metadata.rating === "number" ? metadata.rating : 0,
    reviewCount: typeof metadata.reviewCount === "number" ? metadata.reviewCount : 0,
    badge: metadata.badge,
    image: primaryImage,
    gallery: gallery.length > 0 ? gallery : [primaryImage],
    highlights: [],
    details:
      (isDetailsArray(metadata.details) ? metadata.details : undefined) ??
      product.details?.filter((detail) => Boolean(detail?.label && detail?.value)) ??
      [],
  };
}

function deriveCategoriesFromProducts(products: Product[]) {
  const categoryMap = new Map<string, Category>();

  for (const product of products) {
    if (!product.categorySlug) {
      continue;
    }

    if (!categoryMap.has(product.categorySlug)) {
      categoryMap.set(product.categorySlug, {
        slug: product.categorySlug,
        name: product.category || "Kategori",
        description: "",
        eyebrow: "Kategori",
      });
    }
  }

  return [...categoryMap.values()];
}

function getFallbackCatalog() {
  return {
    categories: fallbackCategories,
    productGroups: fallbackProductGroups,
    products: fallbackProducts,
  };
}

function normalizeCatalog(
  categoriesResponse: MedusaCategoryResponse | null,
  productsResponse: MedusaProductResponse | null,
) {
  if (!categoriesResponse || !productsResponse) {
    return EMPTY_LIVE_CATALOG;
  }

  const categories =
    categoriesResponse.product_categories
      ?.map(normalizeCategory)
      .filter(Boolean) as Category[] | undefined;

  const productGroups = fallbackProductGroups
    .map(normalizeProductGroup)
    .filter(Boolean) as ProductGroup[];

  const products =
    productsResponse.products
      ?.map((product) =>
        normalizeProduct({
          ...product,
          slug: product.slug ?? product.handle,
          name: product.name ?? product.title,
        }),
      )
      .filter(Boolean)
      .sort(
        (left, right) =>
          (productOrder.get(left!.slug) ?? Number.MAX_SAFE_INTEGER) -
          (productOrder.get(right!.slug) ?? Number.MAX_SAFE_INTEGER),
      ) as Product[] | undefined;

  const derivedCategories = deriveCategoriesFromProducts(products ?? []);
  const mergedCategories = new Map<string, Category>();

  for (const category of categories ?? []) {
    mergedCategories.set(category.slug, category);
  }

  for (const category of derivedCategories) {
    if (!mergedCategories.has(category.slug)) {
      mergedCategories.set(category.slug, category);
    }
  }

  return {
    categories: [...mergedCategories.values()],
    productGroups: productGroups.length ? productGroups : fallbackProductGroups,
    products: products ?? [],
  };
}

export async function getStorefrontCatalog() {
  if (!hasMedusaBackend()) {
    return getFallbackCatalog();
  }

  const [categoriesResponse, productsResponse] = await Promise.all([
    medusaFetch<MedusaCategoryResponse>(MEDUSA_PRODUCT_CATEGORIES_PATH, {
      cache: "no-store",
    }),
    medusaFetch<MedusaProductResponse>(MEDUSA_PRODUCTS_PATH, {
      cache: "no-store",
    }),
  ]);

  return normalizeCatalog(categoriesResponse, productsResponse);
}

export async function getStorefrontProductBySlug(slug: string) {
  const catalog = await getStorefrontCatalog();

  if (hasMedusaBackend()) {
    return catalog.products.find((product) => product.slug === slug);
  }

  return catalog.products.find((product) => product.slug === slug) ?? getFallbackProductBySlug(slug);
}

export async function getStorefrontCategoryBySlug(slug: string) {
  const catalog = await getStorefrontCatalog();

  if (hasMedusaBackend()) {
    const category = catalog.categories.find((item) => item.slug === slug);

    if (category) {
      return category;
    }

    const firstProduct = catalog.products.find((product) => product.categorySlug === slug);

    return firstProduct
      ? {
          slug,
          name: firstProduct.category || "Kategori",
          description: "",
          eyebrow: "Kategori",
        }
      : undefined;
  }

  return catalog.categories.find((category) => category.slug === slug) ?? getFallbackCategoryBySlug(slug);
}

export async function getStorefrontProductGroupBySlug(slug: string) {
  const catalog = await getStorefrontCatalog();

  return catalog.productGroups.find((group) => group.slug === slug) ?? getFallbackProductGroupBySlug(slug);
}

export async function getStorefrontProductsByCategory(slug: string) {
  const catalog = await getStorefrontCatalog();
  const filtered = catalog.products.filter((product) => product.categorySlug === slug);

  if (hasMedusaBackend()) {
    return filtered;
  }

  return filtered.length > 0 ? filtered : getFallbackProductsByCategory(slug);
}

export async function getStorefrontProductsByCategorySlugs(categorySlugs: string[]) {
  const catalog = await getStorefrontCatalog();
  const filtered = catalog.products.filter((product) => categorySlugs.includes(product.categorySlug));

  if (hasMedusaBackend()) {
    return filtered;
  }

  return filtered.length > 0 ? filtered : getFallbackProductsByCategorySlugs(categorySlugs);
}

export async function getStorefrontRelatedProducts(slug: string, categorySlug: string) {
  const catalog = await getStorefrontCatalog();
  const related = catalog.products.filter(
    (product) => product.categorySlug === categorySlug && product.slug !== slug,
  );

  if (hasMedusaBackend()) {
    return related.slice(0, 4);
  }

  return related.length > 0 ? related.slice(0, 4) : getFallbackRelatedProducts(slug, categorySlug);
}

export async function getStorefrontBestSellerProducts(limit = 4) {
  const catalog = await getStorefrontCatalog();
  const bestSellers = catalog.products.filter((product) => Boolean(product.badge));

  if (hasMedusaBackend()) {
    return bestSellers.slice(0, limit);
  }

  return bestSellers.length > 0
    ? bestSellers.slice(0, limit)
    : getFallbackBestSellerProducts().slice(0, limit);
}
