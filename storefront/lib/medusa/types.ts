export type StorefrontNavigationItem = {
  href: string;
  label: string;
};

export type StorefrontMobileNavIcon = "house" | "layout-grid" | "user" | "shopping-bag";

export type StorefrontMobileNavItem = {
  label: string;
  icon: StorefrontMobileNavIcon;
  href?: string;
  action?: "link" | "cart";
};

export type StorefrontAccountMenuIcon =
  | "user"
  | "package"
  | "credit-card"
  | "map-pin"
  | "log-out"
  | "rotate-ccw";

export type StorefrontAccountMenuAction = "link" | "logout";

export type StorefrontAccountMenuItem = {
  href?: string;
  label: string;
  icon?: StorefrontAccountMenuIcon;
  action?: StorefrontAccountMenuAction;
};

export type StorefrontLogo = {
  src: string;
  alt: string;
  href: string;
  width?: number;
  height?: number;
};

export type StorefrontImageAsset = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export type StorefrontHeaderSettings = {
  topAnnouncement: string;
  supportLine: string;
  logo: StorefrontLogo;
  navigation: StorefrontNavigationItem[];
  accountMenu: StorefrontAccountMenuItem[];
  mobileBottomNav: StorefrontMobileNavItem[];
};

export type MedusaHeaderSettingsResponse = Partial<{
  topAnnouncement: string;
  supportLine: string;
  logo: Partial<StorefrontLogo>;
  navigation: Array<Partial<StorefrontNavigationItem>>;
  accountMenu: Array<Partial<StorefrontAccountMenuItem>>;
  mobileBottomNav: Array<Partial<StorefrontMobileNavItem>>;
}>;

export type StorefrontLink = {
  label: string;
  href: string;
};

export type StorefrontFooterColumn = {
  title: string;
  links: StorefrontLink[];
};

export type StorefrontFooterSettings = {
  logo: StorefrontLogo;
  description: string;
  columns: StorefrontFooterColumn[];
  paymentImage: StorefrontImageAsset;
  copyrightLabel: string;
  providerLabel: string;
  providerHref: string;
};

export type MedusaFooterSettingsResponse = Partial<{
  logo: Partial<StorefrontLogo>;
  description: string;
  columns: Array<
    Partial<Omit<StorefrontFooterColumn, "links">> & {
      links?: Array<Partial<StorefrontLink>>;
    }
  >;
  paymentImage: Partial<StorefrontImageAsset>;
  copyrightLabel: string;
  providerLabel: string;
  providerHref: string;
}>;

export type StorefrontHeroSlide = {
  id: string;
  categoryLabel: string;
  categorySlug: string;
  title: string;
  description: string;
  cta: StorefrontLink;
  image: string;
  imageAlt: string;
};

export type StorefrontProductCollectionBlock = {
  id: string;
  eyebrow: string;
  title: string;
  cta: StorefrontLink;
  categorySlugs: string[];
  limit: number;
};

export type StorefrontHomepageSettings = {
  heroSlides: StorefrontHeroSlide[];
  productCollectionBlocks: StorefrontProductCollectionBlock[];
};

export type MedusaHomepageSettingsResponse = Partial<{
  heroSlides: Array<
    Partial<Omit<StorefrontHeroSlide, "cta">> & {
      cta?: Partial<StorefrontLink>;
    }
  >;
  productCollectionBlocks: Array<
    Partial<Omit<StorefrontProductCollectionBlock, "cta" | "categorySlugs">> & {
      cta?: Partial<StorefrontLink>;
      categorySlugs?: string[];
    }
  >;
}>;

export type StorefrontContactInfoItem = {
  label: string;
  value: string;
  href?: string;
  description?: string;
};

export type StorefrontContactSocialIcon = "instagram" | "facebook" | "youtube";

export type StorefrontContactSocialLink = {
  label: string;
  href: string;
  icon: StorefrontContactSocialIcon;
};

export type StorefrontContactSettings = {
  eyebrow: string;
  title: string;
  description: string;
  infoItems: StorefrontContactInfoItem[];
  socials: StorefrontContactSocialLink[];
  whatsapp: StorefrontLink;
  formTitle: string;
  formDescription: string;
  subjectOptions: string[];
  successMessage: string;
};

export type MedusaContactSettingsResponse = Partial<
  Omit<StorefrontContactSettings, "infoItems" | "socials" | "whatsapp">
> & {
  infoItems?: Array<Partial<StorefrontContactInfoItem>>;
  socials?: Array<Partial<StorefrontContactSocialLink>>;
  whatsapp?: Partial<StorefrontLink>;
};

export type StorefrontContactRequestPayload = {
  name: string;
  phone: string;
  email: string;
  subject: string;
  orderNumber?: string;
  message: string;
  source: "storefront-contact-page";
};

export type StorefrontCheckoutDisplayOverride = {
  id: string;
  label: string;
  description?: string;
};

export type StorefrontCheckoutDisplaySettings = {
  shippingOptionOverrides: StorefrontCheckoutDisplayOverride[];
  paymentProviderOverrides: StorefrontCheckoutDisplayOverride[];
};

export type MedusaCheckoutDisplaySettingsResponse = Partial<{
  shippingOptionOverrides: Array<Partial<StorefrontCheckoutDisplayOverride>>;
  paymentProviderOverrides: Array<Partial<StorefrontCheckoutDisplayOverride>>;
}>;

export type StorefrontIyzicoPublicSettings = {
  enabled: boolean;
  label: string;
  providerId: string;
  installment: number;
  requireIdentityNumber: boolean;
};

export type MedusaIyzicoPublicSettingsResponse = Partial<StorefrontIyzicoPublicSettings>;

export type StorefrontProductDetailSettings = {
  globalSellingPoints: string[];
  perProductSellingPoints?: Record<string, string[]>;
};

export type MedusaProductDetailSettingsResponse = Partial<StorefrontProductDetailSettings>;

export type StorefrontProductReviewReply = {
  author: string;
  body: string;
  createdAt: string;
};

export type StorefrontProductReview = {
  id: string;
  author: string;
  rating: number;
  title?: string;
  body: string;
  createdAt: string;
  verifiedPurchase?: boolean;
  reply?: StorefrontProductReviewReply;
};

export type StorefrontProductReviewDistributionItem = {
  rating: number;
  count: number;
};

export type StorefrontProductReviewSummary = {
  averageRating: number;
  reviewCount: number;
  distribution: StorefrontProductReviewDistributionItem[];
};

export type StorefrontProductReviewSession = {
  isAuthenticated: boolean;
  loginHref: string;
  customerName?: string;
  customerEmail?: string;
};

export type StorefrontProductReviewPayload = {
  productSlug: string;
  rating: number;
  title?: string;
  body: string;
};

export type MedusaProductReviewsResponse = Partial<{
  reviews: Array<
    Partial<Omit<StorefrontProductReview, "reply">> & {
      reply?: Partial<StorefrontProductReviewReply>;
    }
  >;
  summary: Partial<Omit<StorefrontProductReviewSummary, "distribution">> & {
    distribution?: Array<Partial<StorefrontProductReviewDistributionItem>>;
  };
  session: Partial<StorefrontProductReviewSession>;
}>;

export type StorefrontNewsArticleSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  note?: string;
};

export type StorefrontNewsArticle = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  author: string;
  readTime: string;
  featuredImage: StorefrontImageAsset;
  sections: StorefrontNewsArticleSection[];
};

export type StorefrontNewsSidebarSettings = {
  latestArticlesEyebrow: string;
  latestArticlesTitle: string;
  latestArticlesDescription?: string;
  popularProductsEyebrow: string;
  popularProductsTitle: string;
  popularProductsDescription?: string;
};

export type MedusaNewsArticleResponse = Partial<
  Omit<StorefrontNewsArticle, "featuredImage" | "sections">
> & {
  featuredImage?: Partial<StorefrontImageAsset>;
  sections?: Array<Partial<StorefrontNewsArticleSection>>;
};

export type MedusaNewsSidebarSettingsResponse = Partial<StorefrontNewsSidebarSettings>;

export type StorefrontContentPageHighlight = {
  label: string;
  value: string;
};

export type StorefrontContentPageCard = {
  title: string;
  description: string;
  meta?: string;
};

export type StorefrontContentPageSection = {
  title: string;
  description?: string;
  paragraphs?: string[];
  bullets?: string[];
  note?: string;
};

export type StorefrontFaqItem = {
  question: string;
  answer: string;
};

export type StorefrontContentPage = {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  cta?: StorefrontLink;
  secondaryCta?: StorefrontLink;
  highlights?: StorefrontContentPageHighlight[];
  cards?: StorefrontContentPageCard[];
  sections?: StorefrontContentPageSection[];
  faqs?: StorefrontFaqItem[];
};

export type MedusaContentPageResponse = Partial<
  Omit<StorefrontContentPage, "cta" | "secondaryCta" | "highlights" | "cards" | "sections" | "faqs">
> & {
  cta?: Partial<StorefrontLink>;
  secondaryCta?: Partial<StorefrontLink>;
  highlights?: Array<Partial<StorefrontContentPageHighlight>>;
  cards?: Array<Partial<StorefrontContentPageCard>>;
  sections?: Array<Partial<StorefrontContentPageSection>>;
  faqs?: Array<Partial<StorefrontFaqItem>>;
};

export type StorefrontSidebarNavItem = {
  href: string;
  label: string;
};

export type StorefrontSidebarNavGroup = {
  items: StorefrontSidebarNavItem[];
};

export type StorefrontSubpageSidebarSettings = {
  groups: StorefrontSidebarNavGroup[];
};

export type MedusaSubpageSidebarSettingsResponse = Partial<{
  groups: Array<
    Partial<Omit<StorefrontSidebarNavGroup, "items">> & {
      items?: Array<Partial<StorefrontSidebarNavItem>>;
    }
  >;
}>;

export type StorefrontAccountSidebarItem = {
  href?: string;
  label: string;
  icon: StorefrontAccountMenuIcon;
  action?: StorefrontAccountMenuAction;
};

export type StorefrontAccountSettings = {
  eyebrow: string;
  title: string;
  description: string;
  navigation: StorefrontAccountSidebarItem[];
  supportTitle: string;
  supportDescription: string;
  supportLink: StorefrontLink;
};

export type MedusaAccountSettingsResponse = Partial<
  Omit<StorefrontAccountSettings, "navigation" | "supportLink">
> & {
  navigation?: Array<Partial<StorefrontAccountSidebarItem>>;
  supportLink?: Partial<StorefrontLink>;
};

export type StorefrontCustomerAddress = {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  company?: string;
  phone?: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  postalCode?: string;
  countryCode: string;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
};

export type StorefrontCustomerPaymentPreferences = {
  preferredProviderId?: string;
  billingAddressId?: string;
};

export type StorefrontOrderAddress = {
  firstName?: string;
  lastName?: string;
  company?: string;
  phone?: string;
  address1?: string;
  address2?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  countryCode?: string;
};

export type StorefrontOrderLineItem = {
  id: string;
  title: string;
  productSlug?: string;
  thumbnail?: string;
  quantity: number;
  total: number;
};

export type StorefrontOrderPaymentSummary = {
  providerLabel?: string;
  maskedCardNumber?: string;
  cardHolderName?: string;
  cardAssociation?: string;
};

export type StorefrontCustomer = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  companyName?: string;
  hasAccount: boolean;
  addresses: StorefrontCustomerAddress[];
  paymentPreferences?: StorefrontCustomerPaymentPreferences;
  metadata?: Record<string, unknown>;
};

export type StorefrontCustomerOrder = {
  id: string;
  displayId: string;
  status: string;
  statusLabel: string;
  total: number;
  currencyCode: string;
  createdAt: string;
  email?: string;
  items: StorefrontOrderLineItem[];
  shippingMethods: string[];
  shippingAddress?: StorefrontOrderAddress;
  billingAddress?: StorefrontOrderAddress;
  paymentSummary?: StorefrontOrderPaymentSummary;
};

export type StorefrontReturnRequestReply = {
  author: string;
  body: string;
  createdAt: string;
};

export type StorefrontReturnRequest = {
  id: string;
  customerName: string;
  customerEmail: string;
  orderId?: string;
  orderDisplayId?: string;
  type: string;
  typeLabel: string;
  subject: string;
  message: string;
  source: string;
  status: string;
  statusLabel: string;
  createdAt: string;
  updatedAt?: string;
  adminReply?: StorefrontReturnRequestReply;
};

export type StorefrontReturnRequestTypeOption = {
  value: string;
  label: string;
};

export type StorefrontReturnRequestPayload = {
  type: string;
  subject: string;
  message: string;
  orderId?: string;
};

export type StorefrontAuthProvider = "google";

export type StorefrontSocialAuthButton = {
  provider: StorefrontAuthProvider;
  label: string;
  href: string;
  enabled: boolean;
};

export type StorefrontAuthSettings = {
  socialButtons: StorefrontSocialAuthButton[];
};

export type MedusaAuthSettingsResponse = Partial<{
  socialButtons: Array<Partial<StorefrontSocialAuthButton>>;
}>;
