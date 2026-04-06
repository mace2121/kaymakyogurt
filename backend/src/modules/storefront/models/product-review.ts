import { model } from "@medusajs/framework/utils"

const ProductReview = model.define("product_review", {
  id: model.id().primaryKey(),
  product_slug: model.text(),
  customer_id: model.text().nullable(),
  author_name: model.text(),
  author_email: model.text(),
  rating: model.number(),
  title: model.text().nullable(),
  body: model.text(),
  status: model.text(),
  verified_purchase: model.boolean().default(false),
  reply_author: model.text().nullable(),
  reply_body: model.text().nullable(),
  reply_created_at: model.dateTime().nullable(),
})

export default ProductReview
