import { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createLocationFulfillmentSetWorkflow,
  createProductsWorkflow,
  createSalesChannelsWorkflow,
  createServiceZonesWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import type {
  IFulfillmentModuleService,
  IProductModuleService,
  IRegionModuleService,
  IStockLocationService,
} from "@medusajs/types"

import {
  storefrontCategories,
  storefrontProducts,
} from "../lib/storefront/catalog-data"
import { storefrontSettingDefaults } from "../lib/storefront/settings-data"
import { STOREFRONT_MODULE } from "../modules/storefront"
import type StorefrontModuleService from "../modules/storefront/service"

type PublishableApiKey = {
  id: string
  token: string
}

const DEFAULT_STOCK_LOCATION_NAME = "Kaymak Yogurt Merkez Depo"
const DEFAULT_FULFILLMENT_SET_NAME = "Kaymak Yogurt Teslimat"
const DEFAULT_SERVICE_ZONE_NAME = "Turkiye"
const DEFAULT_SHIPPING_OPTION_NAME = "Ayni Gun Teslimat"
const DEFAULT_SHIPPING_OPTION_CODE = "same_day_delivery"
const DEFAULT_SHIPPING_PROVIDER_ID = "manual_manual"

async function ensureDefaultSalesChannel(container: ExecArgs["container"]) {
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL)

  let [salesChannel] = await salesChannelModuleService.listSalesChannels({
    name: "Kaymak Yoğurt Storefront",
  })

  if (!salesChannel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: {
        salesChannelsData: [
          {
            name: "Kaymak Yoğurt Storefront",
          },
        ],
      },
    })

    salesChannel = result[0]
  }

  return salesChannel
}

async function ensureStoreDefaults(
  container: ExecArgs["container"],
  salesChannelId: string
) {
  const storeModuleService = container.resolve(Modules.STORE)
  const [store] = await storeModuleService.listStores()

  await updateStoresWorkflow(container).run({
    input: {
      selector: {
        id: store.id,
      },
      update: {
        default_sales_channel_id: salesChannelId,
        supported_currencies: [
          {
            currency_code: "try",
            is_default: true,
          },
        ],
      },
    },
  })

  return store
}

async function ensurePublishableApiKey(
  container: ExecArgs["container"],
  salesChannelId: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data } = await query.graph({
    entity: "api_key",
    fields: ["id", "token", "type"],
    filters: {
      type: "publishable",
    },
  })

  let publishableApiKey = data?.[0] as PublishableApiKey | undefined

  if (!publishableApiKey) {
    const {
      result: [createdKey],
    } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          {
            title: "Kaymak Yoğurt Web Store",
            type: "publishable",
            created_by: "",
          },
        ],
      },
    })

    publishableApiKey = createdKey as PublishableApiKey
  }

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableApiKey.id,
      add: [salesChannelId],
    },
  })

  return publishableApiKey
}

async function ensureShippingProfile(container: ExecArgs["container"]) {
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT)
  const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
    type: "default",
  })

  if (shippingProfiles.length > 0) {
    return shippingProfiles[0]
  }

  const { result } = await createShippingProfilesWorkflow(container).run({
    input: {
      data: [
        {
          name: "Kaymak Yoğurt Default Shipping Profile",
          type: "default",
        },
      ],
    },
  })

  return result[0]
}

async function ensureStockLocation(
  container: ExecArgs["container"],
  salesChannelId: string
) {
  const stockLocationService = container.resolve(
    Modules.STOCK_LOCATION
  ) as IStockLocationService
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const existingLocations = await stockLocationService.listStockLocations(
    {},
    {
      take: 100,
    }
  )

  let stockLocation =
    existingLocations.find(
      (location) => location.name === DEFAULT_STOCK_LOCATION_NAME
    ) ?? null

  if (!stockLocation) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: DEFAULT_STOCK_LOCATION_NAME,
            address: {
              address_1: "Kayapinar Uretim Noktasi",
              city: "Diyarbakir",
              country_code: "tr",
              province: "diyarbakir",
              postal_code: "21000",
              phone: "05058110821",
            },
          },
        ],
      },
    })

    stockLocation = result[0]
  }

  const { data } = await query.graph({
    entity: "stock_location",
    fields: ["id", "sales_channels.id"],
    filters: {
      id: stockLocation.id,
    },
  })

  const linkedSalesChannels =
    (data?.[0] as { sales_channels?: Array<{ id: string }> } | undefined)
      ?.sales_channels ?? []
  const isLinkedToSalesChannel = linkedSalesChannels.some(
    (salesChannel) => salesChannel.id === salesChannelId
  )

  if (!isLinkedToSalesChannel) {
    await linkSalesChannelsToStockLocationWorkflow(container).run({
      input: {
        id: stockLocation.id,
        add: [salesChannelId],
      },
    })
  }

  return stockLocation
}

async function ensureShippingSetup(
  container: ExecArgs["container"],
  stockLocationId: string,
  shippingProfileId: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK) as {
    create: (input: Array<Record<string, unknown>>) => Promise<unknown>
  }
  const fulfillmentModuleService = container.resolve(
    Modules.FULFILLMENT
  ) as IFulfillmentModuleService

  const { data: stockLocationData } = await query.graph({
    entity: "stock_location",
    fields: ["id", "fulfillment_providers.id"],
    filters: {
      id: stockLocationId,
    },
  })

  const fulfillmentProviders =
    (stockLocationData?.[0] as
      | {
          fulfillment_providers?: Array<{ id: string }>
        }
      | undefined)?.fulfillment_providers ?? []
  const hasDefaultProvider = fulfillmentProviders.some(
    (provider) => provider.id === DEFAULT_SHIPPING_PROVIDER_ID
  )

  if (!hasDefaultProvider) {
    await link.create([
      {
        [Modules.STOCK_LOCATION]: {
          stock_location_id: stockLocationId,
        },
        [Modules.FULFILLMENT]: {
          fulfillment_provider_id: DEFAULT_SHIPPING_PROVIDER_ID,
        },
      },
    ])
  }

  let [fulfillmentSet] = await fulfillmentModuleService.listFulfillmentSets(
    {
      name: DEFAULT_FULFILLMENT_SET_NAME,
    },
    {
      take: 1,
    }
  )

  if (!fulfillmentSet) {
    await createLocationFulfillmentSetWorkflow(container).run({
      input: {
        location_id: stockLocationId,
        fulfillment_set_data: {
          name: DEFAULT_FULFILLMENT_SET_NAME,
          type: "shipping",
        },
      },
    })

    ;[fulfillmentSet] = await fulfillmentModuleService.listFulfillmentSets(
      {
        name: DEFAULT_FULFILLMENT_SET_NAME,
      },
      {
        take: 1,
      }
    )
  }

  if (!fulfillmentSet) {
    throw new Error("Varsayilan fulfillment set olusturulamadi.")
  }

  let [serviceZone] = await fulfillmentModuleService.listServiceZones(
    {
      name: DEFAULT_SERVICE_ZONE_NAME,
      fulfillment_set: {
        id: fulfillmentSet.id,
      },
    },
    {
      take: 1,
    }
  )

  if (!serviceZone) {
    const { result } = await createServiceZonesWorkflow(container).run({
      input: {
        data: [
          {
            name: DEFAULT_SERVICE_ZONE_NAME,
            fulfillment_set_id: fulfillmentSet.id,
            geo_zones: [
              {
                type: "country",
                country_code: "tr",
              },
            ],
          },
        ],
      },
    })

    serviceZone = result[0]
  }

  let [shippingOption] = await fulfillmentModuleService.listShippingOptions(
    {
      name: DEFAULT_SHIPPING_OPTION_NAME,
      service_zone: {
        id: serviceZone.id,
      },
    },
    {
      take: 1,
    }
  )

  if (!shippingOption) {
    const { result } = await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: DEFAULT_SHIPPING_OPTION_NAME,
          service_zone_id: serviceZone.id,
          shipping_profile_id: shippingProfileId,
          provider_id: DEFAULT_SHIPPING_PROVIDER_ID,
          price_type: "flat",
          type: {
            label: "Ayni Gun Teslimat",
            description: "Kaymak Yogurt ayni gun teslimat secenegi",
            code: DEFAULT_SHIPPING_OPTION_CODE,
          },
          prices: [
            {
              amount: 0,
              currency_code: "try",
            },
          ],
          data: {
            provider: "manual",
          },
        } as any,
      ],
    })

    shippingOption = result[0]
  }

  return {
    fulfillmentSet,
    serviceZone,
    shippingOption,
  }
}

async function ensureDefaultRegion(container: ExecArgs["container"]) {
  const regionModuleService = container.resolve(Modules.REGION) as IRegionModuleService
  const [existingRegion] = await regionModuleService.listRegions(
    {},
    {
      relations: ["countries"],
      take: 1,
    }
  )

  if (!existingRegion) {
    const createdRegion = await regionModuleService.createRegions({
      name: "Türkiye",
      currency_code: "try",
      automatic_taxes: true,
      countries: ["tr"],
    })

    return createdRegion
  }

  const countryCodes = (existingRegion.countries ?? []).map((country) =>
    country.iso_2.toLowerCase()
  )
  const shouldUpdateCurrency =
    existingRegion.currency_code?.toLowerCase() !== "try"
  const shouldUpdateCountries = !countryCodes.includes("tr")

  if (shouldUpdateCurrency || shouldUpdateCountries) {
    return await regionModuleService.updateRegions(existingRegion.id, {
      currency_code: "try",
      countries: Array.from(new Set([...countryCodes, "tr"])),
      automatic_taxes: existingRegion.automatic_taxes ?? true,
    })
  }

  return existingRegion
}

async function ensureCategories(
  container: ExecArgs["container"],
  productModuleService: IProductModuleService
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle", "name"],
    pagination: {
      take: 100,
      skip: 0,
    },
  })

  const categoryByHandle = new Map<string, { id: string }>(
    ((data ?? []) as Array<{ id: string; handle: string }>).map((category) => [
      category.handle,
      { id: category.id },
    ])
  )

  const missingCategories = storefrontCategories
    .filter((category) => !categoryByHandle.has(category.slug))
    .map((category, index) => ({
      name: category.name,
      handle: category.slug,
      description: category.description,
      is_active: true,
      rank: index,
      metadata: {
        eyebrow: category.eyebrow,
      },
    }))

  if (missingCategories.length > 0) {
    const createdCategories = await productModuleService.createProductCategories(
      missingCategories
    )

    for (const category of createdCategories) {
      categoryByHandle.set(category.handle, { id: category.id })
    }
  }

  return categoryByHandle
}

async function ensureProducts(
  container: ExecArgs["container"],
  productModuleService: IProductModuleService,
  salesChannelId: string,
  shippingProfileId: string,
  categoryByHandle: Map<string, { id: string }>
) {
  const existingProducts = await productModuleService.listProducts(
    {},
    {
      take: 200,
    }
  )

  const existingHandles = new Set(existingProducts.map((product) => product.handle))
  const missingProducts = storefrontProducts.filter(
    (product) => !existingHandles.has(product.slug)
  )

  if (missingProducts.length === 0) {
    return
  }

  await createProductsWorkflow(container).run({
    input: {
      products: missingProducts.map((product) => ({
        title: product.name,
        handle: product.slug,
        description: product.description,
        status: ProductStatus.PUBLISHED,
        thumbnail: product.image,
        images: product.gallery.map((url) => ({ url })),
        category_ids: [categoryByHandle.get(product.categorySlug)!.id],
        shipping_profile_id: shippingProfileId,
        sales_channels: [{ id: salesChannelId }],
        metadata: {
          source: "kaymakyogurt",
          shortDescription: product.shortDescription,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          rating: product.rating,
          reviewCount: product.reviewCount,
          badge: product.badge,
          image: product.image,
          gallery: product.gallery,
          details: product.details,
        },
        options: [
          {
            title: "Default option",
            values: ["Default value"],
          },
        ],
        variants: [
          {
            title: "Varsayılan",
            sku: product.slug.toUpperCase().replace(/-/g, "_"),
            manage_inventory: false,
            allow_backorder: true,
            options: {
              "Default option": "Default value",
            },
            prices: [
              {
                amount: product.price,
                currency_code: "try",
              },
            ],
          },
        ],
      })),
    },
  })
}

async function ensureStorefrontSettings(
  storefrontModuleService: StorefrontModuleService
) {
  for (const [key, value] of Object.entries(storefrontSettingDefaults)) {
    const existing = await storefrontModuleService.listStorefrontSettings({
      key,
    })

    if (existing.length > 0) {
      continue
    }

    await storefrontModuleService.createStorefrontSettings({
      key,
      value: value as unknown as Record<string, unknown>,
    })
  }
}

export default async function seedStorefrontData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productModuleService = container.resolve(Modules.PRODUCT) as IProductModuleService
  const storefrontModuleService = container.resolve(
    STOREFRONT_MODULE
  ) as StorefrontModuleService

  logger.info("Seeding Kaymak Yoğurt storefront data...")

  const salesChannel = await ensureDefaultSalesChannel(container)
  await ensureStoreDefaults(container, salesChannel.id)

  const publishableApiKey = await ensurePublishableApiKey(container, salesChannel.id)
  await ensureDefaultRegion(container)
  const shippingProfile = await ensureShippingProfile(container)
  const stockLocation = await ensureStockLocation(container, salesChannel.id)
  await ensureShippingSetup(container, stockLocation.id, shippingProfile.id)
  const categoryByHandle = await ensureCategories(container, productModuleService)

  await ensureProducts(
    container,
    productModuleService,
    salesChannel.id,
    shippingProfile.id,
    categoryByHandle
  )

  await ensureStorefrontSettings(storefrontModuleService)

  logger.info(`Publishable API key ready: ${publishableApiKey.token}`)
  logger.info("Kaymak Yoğurt storefront seed completed.")
}
