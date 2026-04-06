import { MedusaService } from "@medusajs/framework/utils"

import ContactRequest from "./models/contact-request"
import ProductReview from "./models/product-review"
import ReturnRequest from "./models/return-request"
import StorefrontSetting from "./models/storefront-setting"

class StorefrontModuleService extends MedusaService({
  ContactRequest,
  ProductReview,
  ReturnRequest,
  StorefrontSetting,
}) {}

export default StorefrontModuleService
