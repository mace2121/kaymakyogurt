"use client"

import { useEffect, useMemo, useState } from "react"
import { defineRouteConfig } from "@medusajs/admin-sdk"
import { CogSixTooth, Envelope, Link, Photo, Plug, QueueList, User } from "@medusajs/icons"
import { Button, Container, Heading, Input, Label, Text } from "@medusajs/ui"

import {
  AssetField,
  CollapsibleEditorCard,
  StickySaveBar,
  SummaryMetricCard,
} from "../../components/storefront-form-helpers"

type LinkItem = { href: string; label: string }
type HeaderAccountMenuItem = {
  href: string
  label: string
  icon: "user" | "package" | "credit-card" | "map-pin" | "log-out" | "rotate-ccw"
  action?: "link" | "logout"
}
type HeaderMobileNavItem = {
  href?: string
  label: string
  icon: "house" | "layout-grid" | "user" | "shopping-bag"
  action: "link" | "cart"
}
type HeaderSettings = {
  topAnnouncement: string
  supportLine: string
  logo: { src: string; alt: string; href: string }
  navigation: LinkItem[]
  accountMenu: HeaderAccountMenuItem[]
  mobileBottomNav: HeaderMobileNavItem[]
}
type FooterColumn = { title: string; links: LinkItem[] }
type FooterSettings = {
  description: string
  columns: FooterColumn[]
  paymentImage: { src: string; alt: string }
  copyrightLabel: string
  providerLabel: string
  providerHref: string
}
type HeroSlide = {
  id: string
  categoryLabel: string
  categorySlug: string
  title: string
  description: string
  cta: LinkItem
  image: string
  imageAlt: string
}
type ProductCollectionBlock = {
  id: string
  eyebrow: string
  title: string
  cta: LinkItem
  categorySlugs: string[]
  limit: number
}
type HomepageSettings = {
  heroSlides: HeroSlide[]
  productCollectionBlocks: ProductCollectionBlock[]
}
type CheckoutDisplayOverride = { id: string; label: string; description: string }
type CheckoutDisplaySettings = {
  shippingOptionOverrides: CheckoutDisplayOverride[]
  paymentProviderOverrides: CheckoutDisplayOverride[]
}
type GoogleOAuthSettings = {
  enabled: boolean
  buttonLabel: string
  buttonHref: string
  clientId: string
  clientSecret: string
  redirectUri: string
  scope: string
  prompt: string
  hostedDomain: string
}
type IyzicoSettings = {
  enabled: boolean
  label: string
  providerId: string
  apiKey: string
  secretKey: string
  uri: string
}
type SmtpSettings = {
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  from: string
}
type SettingsResponse = {
  settings: {
    header: Partial<HeaderSettings>
    footer: Partial<FooterSettings>
    homepage: Partial<HomepageSettings>
    "checkout-display": Partial<CheckoutDisplaySettings>
    "google-oauth": Partial<GoogleOAuthSettings>
    iyzico: Partial<IyzicoSettings>
    smtp: Partial<SmtpSettings>
  }
}
type SaveState = { type: "idle" | "success" | "error"; message: string }
type TabKey = "header" | "footer" | "homepage" | "checkout" | "integrations"

const emptyStatus = (): SaveState => ({ type: "idle", message: "" })
const emptyHeader = (): HeaderSettings => ({
  topAnnouncement: "",
  supportLine: "",
  logo: { src: "", alt: "", href: "/" },
  navigation: [],
  accountMenu: [],
  mobileBottomNav: [],
})
const emptyFooter = (): FooterSettings => ({
  description: "",
  columns: [],
  paymentImage: { src: "", alt: "" },
  copyrightLabel: "",
  providerLabel: "",
  providerHref: "",
})
const emptyHomepage = (): HomepageSettings => ({ heroSlides: [], productCollectionBlocks: [] })
const emptyCheckout = (): CheckoutDisplaySettings => ({
  shippingOptionOverrides: [],
  paymentProviderOverrides: [],
})
const emptyGoogle = (): GoogleOAuthSettings => ({
  enabled: false,
  buttonLabel: "Google ile giriş yap",
  buttonHref: "/api/auth/google",
  clientId: "",
  clientSecret: "",
  redirectUri: "",
  scope: "openid email profile",
  prompt: "select_account",
  hostedDomain: "",
})
const emptyIyzico = (): IyzicoSettings => ({
  enabled: false,
  label: "Kredi kartı ile öde",
  providerId: "pp_system_default",
  apiKey: "",
  secretKey: "",
  uri: "https://sandbox-api.iyzipay.com",
})
const emptySmtp = (): SmtpSettings => ({
  host: "",
  port: 587,
  secure: false,
  user: "",
  pass: "",
  from: "",
})

function updateArrayItem<T>(items: T[], index: number, updater: (item: T) => T) {
  return items.map((item, itemIndex) => (itemIndex === index ? updater(item) : item))
}

function removeArrayItem<T>(items: T[], index: number) {
  return items.filter((_, itemIndex) => itemIndex !== index)
}

async function saveSetting(key: string, value: unknown) {
  const response = await fetch(`/admin/storefront/settings/${key}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value }),
  })
  const result = (await response.json().catch(() => null)) as { message?: string } | null
  if (!response.ok) {
    throw new Error(result?.message ?? "Kayıt sırasında bir sorun oluştu.")
  }
}

function StatusText({ state }: { state: SaveState }) {
  if (!state.message) return null
  return (
    <Text className={state.type === "error" ? "text-rose-600" : "text-emerald-600"}>
      {state.message}
    </Text>
  )
}

function SectionIntro({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid gap-1">
      <Heading level="h2">{title}</Heading>
      <Text className="text-ui-fg-subtle">{description}</Text>
    </div>
  )
}

function LinkFields({
  value,
  onChange,
}: {
  value: LinkItem
  onChange: (value: LinkItem) => void
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="grid gap-2">
        <Label>Metin</Label>
        <Input value={value.label} onChange={(event) => onChange({ ...value, label: event.target.value })} />
      </div>
      <div className="grid gap-2">
        <Label>Bağlantı</Label>
        <Input value={value.href} onChange={(event) => onChange({ ...value, href: event.target.value })} />
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Storefront Ayarları",
  icon: CogSixTooth,
  rank: 99,
})

export default function StorefrontSettingsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>("header")

  const [headerState, setHeaderState] = useState<HeaderSettings>(emptyHeader())
  const [footerState, setFooterState] = useState<FooterSettings>(emptyFooter())
  const [homepageState, setHomepageState] = useState<HomepageSettings>(emptyHomepage())
  const [checkoutState, setCheckoutState] = useState<CheckoutDisplaySettings>(emptyCheckout())
  const [googleState, setGoogleState] = useState<GoogleOAuthSettings>(emptyGoogle())
  const [iyzicoState, setIyzicoState] = useState<IyzicoSettings>(emptyIyzico())
  const [smtpState, setSmtpState] = useState<SmtpSettings>(emptySmtp())

  const [headerStatus, setHeaderStatus] = useState<SaveState>(emptyStatus())
  const [footerStatus, setFooterStatus] = useState<SaveState>(emptyStatus())
  const [homepageStatus, setHomepageStatus] = useState<SaveState>(emptyStatus())
  const [checkoutStatus, setCheckoutStatus] = useState<SaveState>(emptyStatus())
  const [integrationStatus, setIntegrationStatus] = useState<SaveState>(emptyStatus())

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/admin/storefront/settings", {
          credentials: "include",
          cache: "no-store",
        })
        if (!response.ok) throw new Error("Storefront ayarları alınamadı.")
        const result = (await response.json()) as SettingsResponse

        setHeaderState({
          ...emptyHeader(),
          ...result.settings.header,
          logo: { ...emptyHeader().logo, ...(result.settings.header.logo ?? {}) },
          navigation: result.settings.header.navigation ?? [],
          accountMenu: result.settings.header.accountMenu ?? [],
          mobileBottomNav: result.settings.header.mobileBottomNav ?? [],
        })
        setFooterState({
          ...emptyFooter(),
          ...result.settings.footer,
          paymentImage: { ...emptyFooter().paymentImage, ...(result.settings.footer.paymentImage ?? {}) },
          columns: result.settings.footer.columns ?? [],
        })
        setHomepageState({
          heroSlides: result.settings.homepage.heroSlides ?? [],
          productCollectionBlocks: result.settings.homepage.productCollectionBlocks ?? [],
        })
        setCheckoutState({
          shippingOptionOverrides: result.settings["checkout-display"].shippingOptionOverrides ?? [],
          paymentProviderOverrides: result.settings["checkout-display"].paymentProviderOverrides ?? [],
        })
        setGoogleState({ ...emptyGoogle(), ...(result.settings["google-oauth"] ?? {}) })
        setIyzicoState({ ...emptyIyzico(), ...(result.settings.iyzico ?? {}) })
        setSmtpState({ ...emptySmtp(), ...(result.settings.smtp ?? {}) })
      } catch (error) {
        setHeaderStatus({
          type: "error",
          message: error instanceof Error ? error.message : "Storefront ayarları alınamadı.",
        })
      } finally {
        setIsLoading(false)
      }
    }

    void load()
  }, [])

  const summaryCards = useMemo(() => {
    switch (activeTab) {
      case "header":
        return [
          { label: "Menü", value: headerState.navigation.length, hint: "Ana menü", icon: <QueueList className="h-4 w-4" /> },
          { label: "Hesap", value: headerState.accountMenu.length, hint: "Hesap menüsü", icon: <User className="h-4 w-4" /> },
        ]
      case "footer":
        return [
          { label: "Sütun", value: footerState.columns.length, hint: "Footer sütunu", icon: <Link className="h-4 w-4" /> },
          { label: "Ödeme görseli", value: footerState.paymentImage.src ? "Hazır" : "Eksik", hint: footerState.paymentImage.src || "Görsel bekleniyor", icon: <Photo className="h-4 w-4" /> },
        ]
      case "homepage":
        return [
          { label: "Slayt", value: homepageState.heroSlides.length, hint: "Hero slider", icon: <Photo className="h-4 w-4" /> },
          { label: "Blok", value: homepageState.productCollectionBlocks.length, hint: "Ürün blokları", icon: <QueueList className="h-4 w-4" /> },
        ]
      case "checkout":
        return [
          { label: "Teslimat", value: checkoutState.shippingOptionOverrides.length, hint: "Override", icon: <QueueList className="h-4 w-4" /> },
          { label: "Ödeme", value: checkoutState.paymentProviderOverrides.length, hint: "Override", icon: <Plug className="h-4 w-4" /> },
        ]
      default:
        return [
          { label: "Google girişi", value: googleState.enabled ? "Açık" : "Kapalı", hint: googleState.buttonLabel, icon: <Plug className="h-4 w-4" /> },
          { label: "İyzico", value: iyzicoState.enabled ? "Açık" : "Kapalı", hint: iyzicoState.label, icon: <Plug className="h-4 w-4" /> },
          { label: "SMTP e-posta", value: smtpState.host ? "Hazır" : "Eksik", hint: smtpState.host || "Sunucu bekleniyor", icon: <Envelope className="h-4 w-4" /> },
        ]
    }
  }, [activeTab, checkoutState, footerState, googleState, headerState, homepageState, iyzicoState, smtpState])

  async function handleSave(
    key: string,
    value: unknown,
    setStatus: (state: SaveState) => void,
    successMessage: string,
  ) {
    setIsSaving(true)
    setStatus(emptyStatus())
    try {
      await saveSetting(key, value)
      setStatus({ type: "success", message: successMessage })
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Kayıt sırasında bir sorun oluştu.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-6">
      <Container>
        <div className="grid gap-2">
          <Heading level="h1">Storefront ayarları</Heading>
          <Text className="text-ui-fg-subtle">
            Üst alan, alt bilgi, ana sayfa, ödeme ve entegrasyon ayarlarını bu alandan yönet.
          </Text>
        </div>
      </Container>

      <Container>
        <div className="flex flex-wrap gap-2">
          {(["header", "footer", "homepage", "checkout", "integrations"] as TabKey[]).map((tab) => (
            <Button
              key={tab}
              type="button"
              variant={activeTab === tab ? "primary" : "secondary"}
              onClick={() => setActiveTab(tab)}
            >
              {{
                header: "Üst Alan",
                footer: "Alt Bilgi",
                homepage: "Ana Sayfa",
                checkout: "Ödeme",
                integrations: "Entegrasyonlar",
              }[tab]}
            </Button>
          ))}
        </div>
      </Container>

      <Container>
        <div className="grid gap-4 md:grid-cols-3">
          {summaryCards.map((card) => (
            <SummaryMetricCard key={card.label} label={card.label} value={card.value} hint={card.hint} icon={card.icon} />
          ))}
        </div>
      </Container>

      {activeTab === "header" ? (
        <Container>
          <div className="grid gap-6">
            <SectionIntro title="Üst alan ayarları" description="Üst duyuru alanı, logo ve menü yapısını düzenle." />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>Üst duyuru metni</Label>
                <Input value={headerState.topAnnouncement} onChange={(event) => setHeaderState((current) => ({ ...current, topAnnouncement: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Destek hattı</Label>
                <Input value={headerState.supportLine} onChange={(event) => setHeaderState((current) => ({ ...current, supportLine: event.target.value }))} />
              </div>
            </div>

            <AssetField
              id="storefront-header-logo"
              label="Logo"
              src={headerState.logo.src}
              alt={headerState.logo.alt}
              onSrcChange={(value) => setHeaderState((current) => ({ ...current, logo: { ...current.logo, src: value } }))}
              onAltChange={(value) => setHeaderState((current) => ({ ...current, logo: { ...current.logo, alt: value } }))}
              srcPlaceholder="/logo.png veya yüklenen dosya"
              fileBaseName="storefront-header-logo"
            />

            <div className="grid gap-2">
              <Label>Logo bağlantısı</Label>
              <Input value={headerState.logo.href} onChange={(event) => setHeaderState((current) => ({ ...current, logo: { ...current.logo, href: event.target.value } }))} />
            </div>

            <div className="grid gap-4">
              <SectionIntro title="Ana menü" description="Header içindeki menü öğelerini düzenle." />
              {headerState.navigation.map((item, index) => (
                <CollapsibleEditorCard
                  key={`header-nav-${index}`}
                  title={`Menü ${index + 1}`}
                  summary={`${item.label} • ${item.href}`}
                  icon={<Link className="h-4 w-4" />}
                  onRemove={() => setHeaderState((current) => ({ ...current, navigation: removeArrayItem(current.navigation, index) }))}
                >
                  <LinkFields
                    value={item}
                    onChange={(value) => setHeaderState((current) => ({ ...current, navigation: updateArrayItem(current.navigation, index, () => value) }))}
                  />
                </CollapsibleEditorCard>
              ))}
              <Button type="button" variant="secondary" onClick={() => setHeaderState((current) => ({ ...current, navigation: [...current.navigation, { href: "/", label: "" }] }))}>
                Menü öğesi ekle
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="grid gap-4">
                <SectionIntro title="Hesap menüsü" description="Giriş yapan kullanıcıya gösterilen menü öğeleri." />
                {headerState.accountMenu.map((item, index) => (
                  <CollapsibleEditorCard
                    key={`account-menu-${index}`}
                    title={`Hesap öğesi ${index + 1}`}
                    summary={`${item.label} • ${item.href}`}
                    icon={<User className="h-4 w-4" />}
                    onRemove={() => setHeaderState((current) => ({ ...current, accountMenu: removeArrayItem(current.accountMenu, index) }))}
                  >
                    <div className="grid gap-4">
                      <LinkFields
                        value={{ href: item.href, label: item.label }}
                        onChange={(value) =>
                          setHeaderState((current) => ({
                            ...current,
                            accountMenu: updateArrayItem(current.accountMenu, index, (menuItem) => ({ ...menuItem, ...value })),
                          }))
                        }
                      />
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                          <Label>İkon</Label>
                          <select
                            className="h-10 rounded-xl border border-ui-border-base bg-ui-bg-field px-3 text-sm"
                            value={item.icon}
                            onChange={(event) =>
                              setHeaderState((current) => ({
                                ...current,
                                accountMenu: updateArrayItem(current.accountMenu, index, (menuItem) => ({ ...menuItem, icon: event.target.value as HeaderAccountMenuItem["icon"] })),
                              }))
                            }
                          >
                            {["user", "package", "credit-card", "map-pin", "rotate-ccw", "log-out"].map((icon) => (
                              <option key={icon} value={icon}>
                                {icon}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid gap-2">
                          <Label>Aksiyon</Label>
                          <select
                            className="h-10 rounded-xl border border-ui-border-base bg-ui-bg-field px-3 text-sm"
                            value={item.action ?? "link"}
                            onChange={(event) =>
                              setHeaderState((current) => ({
                                ...current,
                                accountMenu: updateArrayItem(current.accountMenu, index, (menuItem) => ({ ...menuItem, action: event.target.value as HeaderAccountMenuItem["action"] })),
                              }))
                            }
                          >
                            <option value="link">link</option>
                            <option value="logout">logout</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </CollapsibleEditorCard>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setHeaderState((current) => ({
                      ...current,
                      accountMenu: [...current.accountMenu, { href: "/hesabim", label: "", icon: "user", action: "link" }],
                    }))
                  }
                >
                  Hesap öğesi ekle
                </Button>
              </div>

              <div className="grid gap-4">
                <SectionIntro title="Mobil alt navigasyon" description="Mobil alt menüde görünen öğeleri düzenle." />
                {headerState.mobileBottomNav.map((item, index) => (
                  <CollapsibleEditorCard
                    key={`mobile-nav-${index}`}
                    title={`Mobil öğe ${index + 1}`}
                    summary={`${item.label} • ${item.action}`}
                    icon={<QueueList className="h-4 w-4" />}
                    onRemove={() => setHeaderState((current) => ({ ...current, mobileBottomNav: removeArrayItem(current.mobileBottomNav, index) }))}
                  >
                    <div className="grid gap-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                          <Label>Etiket</Label>
                          <Input value={item.label} onChange={(event) => setHeaderState((current) => ({ ...current, mobileBottomNav: updateArrayItem(current.mobileBottomNav, index, (navItem) => ({ ...navItem, label: event.target.value })) }))} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Bağlantı</Label>
                          <Input value={item.href ?? ""} onChange={(event) => setHeaderState((current) => ({ ...current, mobileBottomNav: updateArrayItem(current.mobileBottomNav, index, (navItem) => ({ ...navItem, href: event.target.value })) }))} />
                        </div>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                          <Label>İkon</Label>
                          <select
                            className="h-10 rounded-xl border border-ui-border-base bg-ui-bg-field px-3 text-sm"
                            value={item.icon}
                            onChange={(event) =>
                              setHeaderState((current) => ({
                                ...current,
                                mobileBottomNav: updateArrayItem(current.mobileBottomNav, index, (navItem) => ({ ...navItem, icon: event.target.value as HeaderMobileNavItem["icon"] })),
                              }))
                            }
                          >
                            {["house", "layout-grid", "user", "shopping-bag"].map((icon) => (
                              <option key={icon} value={icon}>
                                {icon}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid gap-2">
                          <Label>Aksiyon</Label>
                          <select
                            className="h-10 rounded-xl border border-ui-border-base bg-ui-bg-field px-3 text-sm"
                            value={item.action}
                            onChange={(event) =>
                              setHeaderState((current) => ({
                                ...current,
                                mobileBottomNav: updateArrayItem(current.mobileBottomNav, index, (navItem) => ({ ...navItem, action: event.target.value as HeaderMobileNavItem["action"] })),
                              }))
                            }
                          >
                            <option value="link">link</option>
                            <option value="cart">cart</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </CollapsibleEditorCard>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setHeaderState((current) => ({
                      ...current,
                      mobileBottomNav: [...current.mobileBottomNav, { href: "/", label: "", icon: "house", action: "link" }],
                    }))
                  }
                >
                  Mobil öğe ekle
                </Button>
              </div>
            </div>
          </div>

          <StickySaveBar status={<StatusText state={headerStatus} />}>
            <Button onClick={() => void handleSave("header", headerState, setHeaderStatus, "Üst alan ayarları kaydedildi.")} disabled={isLoading || isSaving}>
              Üst alan ayarlarını kaydet
            </Button>
          </StickySaveBar>
        </Container>
      ) : null}

      {activeTab === "footer" ? (
        <Container>
          <div className="grid gap-6">
            <SectionIntro title="Alt bilgi ayarları" description="Alt bilgi metinlerini, sütunları ve ödeme görselini düzenle." />
            <div className="grid gap-2">
              <Label>Açıklama</Label>
              <Input value={footerState.description} onChange={(event) => setFooterState((current) => ({ ...current, description: event.target.value }))} />
            </div>

            <AssetField
              id="storefront-footer-payment-image"
              label="Ödeme görseli"
              src={footerState.paymentImage.src}
              alt={footerState.paymentImage.alt}
              onSrcChange={(value) => setFooterState((current) => ({ ...current, paymentImage: { ...current.paymentImage, src: value } }))}
              onAltChange={(value) => setFooterState((current) => ({ ...current, paymentImage: { ...current.paymentImage, alt: value } }))}
              srcPlaceholder="/credit-cards.webp veya yüklenen dosya"
              fileBaseName="storefront-footer-payment-image"
            />

            <div className="grid gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <Label>Telif metni</Label>
                <Input value={footerState.copyrightLabel} onChange={(event) => setFooterState((current) => ({ ...current, copyrightLabel: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Sağlayıcı adı</Label>
                <Input value={footerState.providerLabel} onChange={(event) => setFooterState((current) => ({ ...current, providerLabel: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Sağlayıcı bağlantısı</Label>
                <Input value={footerState.providerHref} onChange={(event) => setFooterState((current) => ({ ...current, providerHref: event.target.value }))} />
              </div>
            </div>

            <div className="grid gap-4">
              <SectionIntro title="Alt bilgi sütunları" description="Her sütun için başlık ve bağlantıları düzenle." />
              {footerState.columns.map((column, index) => (
                <CollapsibleEditorCard
                  key={`footer-column-${index}`}
                  title={`Sütun ${index + 1}`}
                  summary={`${column.title} • ${column.links.length} bağlantı`}
                  icon={<Link className="h-4 w-4" />}
                  onRemove={() => setFooterState((current) => ({ ...current, columns: removeArrayItem(current.columns, index) }))}
                >
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label>Sütun başlığı</Label>
                      <Input value={column.title} onChange={(event) => setFooterState((current) => ({ ...current, columns: updateArrayItem(current.columns, index, (currentColumn) => ({ ...currentColumn, title: event.target.value })) }))} />
                    </div>
                    {column.links.map((item, linkIndex) => (
                      <CollapsibleEditorCard
                        key={`footer-link-${index}-${linkIndex}`}
                        title={`Bağlantı ${linkIndex + 1}`}
                        summary={`${item.label} • ${item.href}`}
                        icon={<Link className="h-4 w-4" />}
                        onRemove={() => setFooterState((current) => ({ ...current, columns: updateArrayItem(current.columns, index, (currentColumn) => ({ ...currentColumn, links: removeArrayItem(currentColumn.links, linkIndex) })) }))}
                      >
                        <LinkFields
                          value={item}
                          onChange={(value) => setFooterState((current) => ({ ...current, columns: updateArrayItem(current.columns, index, (currentColumn) => ({ ...currentColumn, links: updateArrayItem(currentColumn.links, linkIndex, () => value) })) }))}
                        />
                      </CollapsibleEditorCard>
                    ))}
                    <Button type="button" variant="secondary" onClick={() => setFooterState((current) => ({ ...current, columns: updateArrayItem(current.columns, index, (currentColumn) => ({ ...currentColumn, links: [...currentColumn.links, { href: "/", label: "" }] })) }))}>
                      Bağlantı ekle
                    </Button>
                  </div>
                </CollapsibleEditorCard>
              ))}
              <Button type="button" variant="secondary" onClick={() => setFooterState((current) => ({ ...current, columns: [...current.columns, { title: "", links: [] }] }))}>
                Sütun ekle
              </Button>
            </div>
          </div>

          <StickySaveBar status={<StatusText state={footerStatus} />}>
            <Button onClick={() => void handleSave("footer", footerState, setFooterStatus, "Alt bilgi ayarları kaydedildi.")} disabled={isLoading || isSaving}>
              Alt bilgi ayarlarını kaydet
            </Button>
          </StickySaveBar>
        </Container>
      ) : null}

      {activeTab === "homepage" ? (
        <Container>
          <div className="grid gap-6">
            <SectionIntro title="Ana sayfa ayarları" description="Hero slider ve ürün bloklarını düzenle." />
            <div className="grid gap-4">
              <SectionIntro title="Hero slider" description="Slider içindeki slaytları yönet." />
              {homepageState.heroSlides.map((slide, index) => (
                <CollapsibleEditorCard
                  key={`hero-slide-${slide.id || index}`}
                  title={`Slayt ${index + 1}`}
                  summary={`${slide.categoryLabel} • ${slide.title}`}
                  icon={<Photo className="h-4 w-4" />}
                  onRemove={() => setHomepageState((current) => ({ ...current, heroSlides: removeArrayItem(current.heroSlides, index) }))}
                >
                  <div className="grid gap-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label>ID</Label>
                        <Input value={slide.id} onChange={(event) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, id: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Kategori etiketi</Label>
                        <Input value={slide.categoryLabel} onChange={(event) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, categoryLabel: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Kategori slug</Label>
                        <Input value={slide.categorySlug} onChange={(event) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, categorySlug: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Başlık</Label>
                        <Input value={slide.title} onChange={(event) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, title: event.target.value })) }))} />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label>Açıklama</Label>
                      <Input value={slide.description} onChange={(event) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, description: event.target.value })) }))} />
                    </div>
                    <LinkFields
                      value={slide.cta}
                      onChange={(value) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, cta: value })) }))}
                    />
                    <AssetField
                      id={`hero-slide-image-${index}`}
                      label="Slayt görseli"
                      src={slide.image}
                      alt={slide.imageAlt}
                      onSrcChange={(value) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, image: value })) }))}
                      onAltChange={(value) => setHomepageState((current) => ({ ...current, heroSlides: updateArrayItem(current.heroSlides, index, (item) => ({ ...item, imageAlt: value })) }))}
                      srcPlaceholder="/uploads/hero.webp veya yüklenen dosya"
                      fileBaseName={`storefront-hero-slide-${slide.id || index + 1}`}
                    />
                  </div>
                </CollapsibleEditorCard>
              ))}
              <Button type="button" variant="secondary" onClick={() => setHomepageState((current) => ({ ...current, heroSlides: [...current.heroSlides, { id: `hero-${current.heroSlides.length + 1}`, categoryLabel: "", categorySlug: "", title: "", description: "", cta: { href: "/", label: "" }, image: "", imageAlt: "" }] }))}>
                Slayt ekle
              </Button>
            </div>

            <div className="grid gap-4">
              <SectionIntro title="Ürün blokları" description="Ana sayfadaki kategori bloklarını yönet." />
              {homepageState.productCollectionBlocks.map((block, index) => (
                <CollapsibleEditorCard
                  key={`collection-block-${block.id || index}`}
                  title={`Blok ${index + 1}`}
                  summary={`${block.title} • ${block.categorySlugs.join(", ")}`}
                  icon={<QueueList className="h-4 w-4" />}
                  onRemove={() => setHomepageState((current) => ({ ...current, productCollectionBlocks: removeArrayItem(current.productCollectionBlocks, index) }))}
                >
                  <div className="grid gap-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label>ID</Label>
                        <Input value={block.id} onChange={(event) => setHomepageState((current) => ({ ...current, productCollectionBlocks: updateArrayItem(current.productCollectionBlocks, index, (item) => ({ ...item, id: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Eyebrow</Label>
                        <Input value={block.eyebrow} onChange={(event) => setHomepageState((current) => ({ ...current, productCollectionBlocks: updateArrayItem(current.productCollectionBlocks, index, (item) => ({ ...item, eyebrow: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Başlık</Label>
                        <Input value={block.title} onChange={(event) => setHomepageState((current) => ({ ...current, productCollectionBlocks: updateArrayItem(current.productCollectionBlocks, index, (item) => ({ ...item, title: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Ürün limiti</Label>
                        <Input type="number" value={String(block.limit)} onChange={(event) => setHomepageState((current) => ({ ...current, productCollectionBlocks: updateArrayItem(current.productCollectionBlocks, index, (item) => ({ ...item, limit: Number(event.target.value || 0) })) }))} />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label>Kategori slugları</Label>
                      <Input value={block.categorySlugs.join(", ")} onChange={(event) => setHomepageState((current) => ({ ...current, productCollectionBlocks: updateArrayItem(current.productCollectionBlocks, index, (item) => ({ ...item, categorySlugs: event.target.value.split(",").map((value) => value.trim()).filter(Boolean) })) }))} />
                    </div>
                    <LinkFields
                      value={block.cta}
                      onChange={(value) => setHomepageState((current) => ({ ...current, productCollectionBlocks: updateArrayItem(current.productCollectionBlocks, index, (item) => ({ ...item, cta: value })) }))}
                    />
                  </div>
                </CollapsibleEditorCard>
              ))}
              <Button type="button" variant="secondary" onClick={() => setHomepageState((current) => ({ ...current, productCollectionBlocks: [...current.productCollectionBlocks, { id: `block-${current.productCollectionBlocks.length + 1}`, eyebrow: "", title: "", cta: { href: "/", label: "" }, categorySlugs: [], limit: 4 }] }))}>
                Blok ekle
              </Button>
            </div>
          </div>

          <StickySaveBar status={<StatusText state={homepageStatus} />}>
            <Button onClick={() => void handleSave("homepage", homepageState, setHomepageStatus, "Ana sayfa ayarları kaydedildi.")} disabled={isLoading || isSaving}>
              Ana sayfa ayarlarını kaydet
            </Button>
          </StickySaveBar>
        </Container>
      ) : null}

      {activeTab === "checkout" ? (
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="grid gap-4">
              <SectionIntro title="Teslimat seçenekleri" description="Storefront üstündeki teslimat metinlerini düzenle." />
              {checkoutState.shippingOptionOverrides.map((item, index) => (
                <CollapsibleEditorCard
                  key={`shipping-override-${index}`}
                  title={`Teslimat ${index + 1}`}
                  summary={`${item.id} • ${item.label}`}
                  icon={<QueueList className="h-4 w-4" />}
                  onRemove={() => setCheckoutState((current) => ({ ...current, shippingOptionOverrides: removeArrayItem(current.shippingOptionOverrides, index) }))}
                >
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label>Option ID</Label>
                      <Input value={item.id} onChange={(event) => setCheckoutState((current) => ({ ...current, shippingOptionOverrides: updateArrayItem(current.shippingOptionOverrides, index, (currentItem) => ({ ...currentItem, id: event.target.value })) }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Etiket</Label>
                      <Input value={item.label} onChange={(event) => setCheckoutState((current) => ({ ...current, shippingOptionOverrides: updateArrayItem(current.shippingOptionOverrides, index, (currentItem) => ({ ...currentItem, label: event.target.value })) }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Açıklama</Label>
                      <Input value={item.description} onChange={(event) => setCheckoutState((current) => ({ ...current, shippingOptionOverrides: updateArrayItem(current.shippingOptionOverrides, index, (currentItem) => ({ ...currentItem, description: event.target.value })) }))} />
                    </div>
                  </div>
                </CollapsibleEditorCard>
              ))}
              <Button type="button" variant="secondary" onClick={() => setCheckoutState((current) => ({ ...current, shippingOptionOverrides: [...current.shippingOptionOverrides, { id: "", label: "", description: "" }] }))}>
                Teslimat override ekle
              </Button>
            </div>

            <div className="grid gap-4">
              <SectionIntro title="Ödeme yöntemleri" description="Storefront üstündeki ödeme metinlerini düzenle." />
              {checkoutState.paymentProviderOverrides.map((item, index) => (
                <CollapsibleEditorCard
                  key={`payment-override-${index}`}
                  title={`Ödeme ${index + 1}`}
                  summary={`${item.id} • ${item.label}`}
                  icon={<Plug className="h-4 w-4" />}
                  onRemove={() => setCheckoutState((current) => ({ ...current, paymentProviderOverrides: removeArrayItem(current.paymentProviderOverrides, index) }))}
                >
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label>Provider ID</Label>
                      <Input value={item.id} onChange={(event) => setCheckoutState((current) => ({ ...current, paymentProviderOverrides: updateArrayItem(current.paymentProviderOverrides, index, (currentItem) => ({ ...currentItem, id: event.target.value })) }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Etiket</Label>
                      <Input value={item.label} onChange={(event) => setCheckoutState((current) => ({ ...current, paymentProviderOverrides: updateArrayItem(current.paymentProviderOverrides, index, (currentItem) => ({ ...currentItem, label: event.target.value })) }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Açıklama</Label>
                      <Input value={item.description} onChange={(event) => setCheckoutState((current) => ({ ...current, paymentProviderOverrides: updateArrayItem(current.paymentProviderOverrides, index, (currentItem) => ({ ...currentItem, description: event.target.value })) }))} />
                    </div>
                  </div>
                </CollapsibleEditorCard>
              ))}
              <Button type="button" variant="secondary" onClick={() => setCheckoutState((current) => ({ ...current, paymentProviderOverrides: [...current.paymentProviderOverrides, { id: "", label: "", description: "" }] }))}>
                Ödeme override ekle
              </Button>
            </div>
          </div>

          <StickySaveBar status={<StatusText state={checkoutStatus} />}>
            <Button onClick={() => void handleSave("checkout-display", checkoutState, setCheckoutStatus, "Ödeme ayarları kaydedildi.")} disabled={isLoading || isSaving}>
              Ödeme ayarlarını kaydet
            </Button>
          </StickySaveBar>
        </Container>
      ) : null}

      {activeTab === "integrations" ? (
        <Container>
          <div className="grid gap-6 xl:grid-cols-3">
            <div className="grid gap-4 rounded-xl border border-ui-border-base p-4">
              <SectionIntro title="Google girişi" description="Storefront giriş formundaki Google butonunu yönet." />
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={googleState.enabled} onChange={(event) => setGoogleState((current) => ({ ...current, enabled: event.target.checked }))} />
                <Text>Google girişini aktif et</Text>
              </label>
              <div className="grid gap-2">
                <Label>Buton metni</Label>
                <Input value={googleState.buttonLabel} onChange={(event) => setGoogleState((current) => ({ ...current, buttonLabel: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Buton bağlantısı</Label>
                <Input value={googleState.buttonHref} onChange={(event) => setGoogleState((current) => ({ ...current, buttonHref: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Client ID</Label>
                <Input value={googleState.clientId} onChange={(event) => setGoogleState((current) => ({ ...current, clientId: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Client secret</Label>
                <Input value={googleState.clientSecret} onChange={(event) => setGoogleState((current) => ({ ...current, clientSecret: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Redirect URI</Label>
                <Input value={googleState.redirectUri} onChange={(event) => setGoogleState((current) => ({ ...current, redirectUri: event.target.value }))} />
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border border-ui-border-base p-4">
              <SectionIntro title="İyzico" description="Ödeme sayfasındaki kredi kartı akışı için ödeme ayarları." />
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={iyzicoState.enabled} onChange={(event) => setIyzicoState((current) => ({ ...current, enabled: event.target.checked }))} />
                <Text>İyzico entegrasyonunu aktif et</Text>
              </label>
              <div className="grid gap-2">
                <Label>Etiket</Label>
                <Input value={iyzicoState.label} onChange={(event) => setIyzicoState((current) => ({ ...current, label: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Provider ID</Label>
                <Input value={iyzicoState.providerId} onChange={(event) => setIyzicoState((current) => ({ ...current, providerId: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>API key</Label>
                <Input value={iyzicoState.apiKey} onChange={(event) => setIyzicoState((current) => ({ ...current, apiKey: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Secret key</Label>
                <Input value={iyzicoState.secretKey} onChange={(event) => setIyzicoState((current) => ({ ...current, secretKey: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>API URL</Label>
                <Input value={iyzicoState.uri} onChange={(event) => setIyzicoState((current) => ({ ...current, uri: event.target.value }))} />
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border border-ui-border-base p-4">
              <SectionIntro title="SMTP" description="Şifre sıfırlama ve sipariş mailleri için sunucu bilgileri." />
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={smtpState.secure} onChange={(event) => setSmtpState((current) => ({ ...current, secure: event.target.checked }))} />
                <Text>SSL / secure bağlantı kullan</Text>
              </label>
              <div className="grid gap-2">
                <Label>Host</Label>
                <Input value={smtpState.host} onChange={(event) => setSmtpState((current) => ({ ...current, host: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Port</Label>
                <Input type="number" value={String(smtpState.port)} onChange={(event) => setSmtpState((current) => ({ ...current, port: Number(event.target.value || 0) }))} />
              </div>
              <div className="grid gap-2">
                <Label>Kullanıcı</Label>
                <Input value={smtpState.user} onChange={(event) => setSmtpState((current) => ({ ...current, user: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Şifre</Label>
                <Input value={smtpState.pass} onChange={(event) => setSmtpState((current) => ({ ...current, pass: event.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Gönderen adresi</Label>
                <Input value={smtpState.from} onChange={(event) => setSmtpState((current) => ({ ...current, from: event.target.value }))} />
              </div>
            </div>
          </div>

          <StickySaveBar status={<StatusText state={integrationStatus} />}>
            <Button variant="secondary" onClick={() => void handleSave("google-oauth", googleState, setIntegrationStatus, "Google girişi ayarları kaydedildi.")} disabled={isLoading || isSaving}>
              Google girişi kaydet
            </Button>
            <Button variant="secondary" onClick={() => void handleSave("iyzico", iyzicoState, setIntegrationStatus, "İyzico ayarları kaydedildi.")} disabled={isLoading || isSaving}>
              İyzico kaydet
            </Button>
            <Button onClick={() => void handleSave("smtp", smtpState, setIntegrationStatus, "SMTP ayarları kaydedildi.")} disabled={isLoading || isSaving}>
              SMTP ayarlarını kaydet
            </Button>
          </StickySaveBar>
        </Container>
      ) : null}
    </div>
  )
}
