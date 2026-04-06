import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import type {
  IFulfillmentModuleService,
  IStockLocationService,
} from "@medusajs/types"

export default async function inspectCheckoutState({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const fulfillmentModuleService = container.resolve(
    Modules.FULFILLMENT
  ) as IFulfillmentModuleService
  const stockLocationService = container.resolve(
    Modules.STOCK_LOCATION
  ) as IStockLocationService

  const providers = await fulfillmentModuleService.listFulfillmentProviders()
  const stockLocations = await stockLocationService.listStockLocations({})
  const fulfillmentSets = await fulfillmentModuleService.listFulfillmentSets(
    {},
    {
      relations: ["service_zones"],
    }
  )
  const serviceZones = await fulfillmentModuleService.listServiceZones(
    {},
    {
      relations: ["shipping_options"],
    }
  )
  const shippingOptions = await fulfillmentModuleService.listShippingOptions()

  logger.info(`Fulfillment providers: ${JSON.stringify(providers, null, 2)}`)
  logger.info(`Stock locations: ${JSON.stringify(stockLocations, null, 2)}`)
  logger.info(`Fulfillment sets: ${JSON.stringify(fulfillmentSets, null, 2)}`)
  logger.info(`Service zones: ${JSON.stringify(serviceZones, null, 2)}`)
  logger.info(`Shipping options: ${JSON.stringify(shippingOptions, null, 2)}`)
}
