export type Category = {
  slug: string;
  name: string;
  description: string;
  eyebrow: string;
};

export type ProductGroup = {
  slug: string;
  title: string;
  description: string;
  categorySlugs: string[];
};

export type Product = {
  id: string;
  variantId?: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  image: string;
  gallery: string[];
  highlights: string[];
  details: Array<{
    label: string;
    value: string;
  }>;
};

export type CartItem = {
  id: string;
  cartId?: string;
  variantId?: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
};

export type CheckoutAddress = {
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  postalCode: string;
  countryCode: string;
  province?: string;
  phone: string;
};

export type StorefrontCart = {
  id: string | null;
  regionId?: string;
  currencyCode: string;
  email?: string;
  shippingAddress?: CheckoutAddress | null;
  subtotal: number;
  total: number;
  itemCount: number;
  items: CartItem[];
};
