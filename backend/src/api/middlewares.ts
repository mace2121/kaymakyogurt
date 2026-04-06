import { authenticate, defineMiddlewares } from "@medusajs/framework/http"

export default defineMiddlewares([
  {
    matcher: "/store/storefront/customer-orders",
    methods: ["GET"],
    middlewares: [authenticate("customer", ["bearer", "session"])],
  },
  {
    matcher: "/store/storefront/customer-orders/payment-summary",
    methods: ["POST"],
    middlewares: [authenticate("customer", ["bearer", "session"])],
  },
  {
    matcher: "/store/storefront/product-reviews",
    methods: ["POST"],
    middlewares: [authenticate("customer", ["bearer", "session"])],
  },
  {
    matcher: "/store/storefront/return-requests",
    methods: ["GET", "POST"],
    middlewares: [authenticate("customer", ["bearer", "session"])],
  },
])
