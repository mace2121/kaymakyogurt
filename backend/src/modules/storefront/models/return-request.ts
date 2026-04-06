import { model } from "@medusajs/framework/utils"

const ReturnRequest = model.define("return_request", {
  id: model.id().primaryKey(),
  customer_id: model.text(),
  customer_name: model.text(),
  customer_email: model.text(),
  order_id: model.text().nullable(),
  order_display_id: model.text().nullable(),
  type: model.text(),
  subject: model.text(),
  message: model.text(),
  source: model.text(),
  status: model.text(),
  admin_reply: model.text().nullable(),
  admin_reply_author: model.text().nullable(),
  admin_reply_created_at: model.dateTime().nullable(),
})

export default ReturnRequest
