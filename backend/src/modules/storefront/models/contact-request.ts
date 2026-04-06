import { model } from "@medusajs/framework/utils"

const ContactRequest = model.define("contact_request", {
  id: model.id().primaryKey(),
  name: model.text(),
  phone: model.text(),
  email: model.text(),
  subject: model.text(),
  order_number: model.text().nullable(),
  message: model.text(),
  source: model.text(),
  status: model.text(),
})

export default ContactRequest
