"use client"

import { useEffect, useMemo, useState } from "react"
import { defineRouteConfig } from "@medusajs/admin-sdk"
import { CircleInfoSolid, DocumentText, QuestionMarkCircle, Share } from "@medusajs/icons"
import { Button, Container, Heading, Input, Label, Text } from "@medusajs/ui"

import {
  CollapsibleEditorCard,
  LinesField,
  StickySaveBar,
  SummaryMetricCard,
} from "../../components/storefront-form-helpers"

type ContactInfoItem = { label: string; value: string; href?: string; description?: string }
type ContactSocialLink = { label: string; href: string; icon: "instagram" | "facebook" | "youtube" }
type ContactSettings = {
  eyebrow: string
  title: string
  description: string
  infoItems: ContactInfoItem[]
  socials: ContactSocialLink[]
  whatsapp: { label: string; href: string }
  formTitle: string
  formDescription: string
  subjectOptions: string[]
  successMessage: string
}
type ContentPageCard = { meta?: string; title: string; description: string }
type ContentPageSection = {
  title: string
  description?: string
  paragraphs?: string[]
  bullets?: string[]
  note?: string
}
type ContentPageFaq = { question: string; answer: string }
type ContentPage = {
  slug: string
  eyebrow: string
  title: string
  description: string
  cta?: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
  cards?: ContentPageCard[]
  sections?: ContentPageSection[]
  faqs?: ContentPageFaq[]
}
type SettingsResponse = {
  settings: {
    contact: Partial<ContactSettings>
    pages: Record<string, Partial<ContentPage>>
  }
}
type SaveState = { type: "idle" | "success" | "error"; message: string }

const emptyStatus = (): SaveState => ({ type: "idle", message: "" })
const emptyContact = (): ContactSettings => ({
  eyebrow: "",
  title: "",
  description: "",
  infoItems: [],
  socials: [],
  whatsapp: { label: "", href: "" },
  formTitle: "",
  formDescription: "",
  subjectOptions: [],
  successMessage: "",
})
const emptyPage = (slug = ""): ContentPage => ({
  slug,
  eyebrow: "",
  title: "",
  description: "",
  cta: { label: "", href: "" },
  secondaryCta: { label: "", href: "" },
  cards: [],
  sections: [],
  faqs: [],
})

function updateArrayItem<T>(items: T[], index: number, updater: (item: T) => T) {
  return items.map((item, itemIndex) => (itemIndex === index ? updater(item) : item))
}

function removeArrayItem<T>(items: T[], index: number) {
  return items.filter((_, itemIndex) => itemIndex !== index)
}

async function saveSetting(key: "contact" | "pages", value: unknown) {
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

export const config = defineRouteConfig({
  label: "Storefront İçerik",
  icon: DocumentText,
  rank: 100,
})

export default function StorefrontContentPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [contactState, setContactState] = useState<ContactSettings>(emptyContact())
  const [pagesState, setPagesState] = useState<Record<string, ContentPage>>({})
  const [selectedPageSlug, setSelectedPageSlug] = useState("")
  const [contactStatus, setContactStatus] = useState<SaveState>(emptyStatus())
  const [pagesStatus, setPagesStatus] = useState<SaveState>(emptyStatus())

  const pageSlugs = useMemo(() => Object.keys(pagesState), [pagesState])
  const selectedPage = selectedPageSlug ? pagesState[selectedPageSlug] : undefined

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/admin/storefront/settings", {
          credentials: "include",
          cache: "no-store",
        })
        if (!response.ok) throw new Error("Storefront içerik ayarları alınamadı.")

        const result = (await response.json()) as SettingsResponse
        const nextPages = Object.fromEntries(
          Object.entries(result.settings.pages ?? {}).map(([slug, page]) => [
            slug,
            {
              ...emptyPage(slug),
              ...page,
              slug,
              cta: { ...emptyPage(slug).cta, ...(page.cta ?? {}) },
              secondaryCta: { ...emptyPage(slug).secondaryCta, ...(page.secondaryCta ?? {}) },
              cards: page.cards ?? [],
              sections: page.sections ?? [],
              faqs: page.faqs ?? [],
            },
          ]),
        ) as Record<string, ContentPage>

        setContactState({
          ...emptyContact(),
          ...(result.settings.contact ?? {}),
          infoItems: result.settings.contact.infoItems ?? [],
          socials: result.settings.contact.socials ?? [],
          whatsapp: { ...emptyContact().whatsapp, ...(result.settings.contact.whatsapp ?? {}) },
          subjectOptions: result.settings.contact.subjectOptions ?? [],
        })
        setPagesState(nextPages)
        setSelectedPageSlug(Object.keys(nextPages)[0] ?? "")
      } catch (error) {
        setPagesStatus({
          type: "error",
          message: error instanceof Error ? error.message : "Storefront içerik ayarları alınamadı.",
        })
      } finally {
        setIsLoading(false)
      }
    }

    void load()
  }, [])

  function updateSelectedPage(updater: (page: ContentPage) => ContentPage) {
    if (!selectedPageSlug) return
    setPagesState((current) => ({
      ...current,
      [selectedPageSlug]: updater(current[selectedPageSlug] ?? emptyPage(selectedPageSlug)),
    }))
  }

  async function handleSave(
    key: "contact" | "pages",
    value: unknown,
    setStatus: (value: SaveState) => void,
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
          <Heading level="h1">Storefront içerik</Heading>
          <Text className="text-ui-fg-subtle">
            İletişim sayfasını ve alt sayfa içeriklerini bu alandan yönet.
          </Text>
        </div>
      </Container>

      <Container>
        <div className="grid gap-4 md:grid-cols-3">
          <SummaryMetricCard label="Sayfa" value={pageSlugs.length} hint="Düzenlenebilir içerik sayfası" icon={<DocumentText className="h-4 w-4" />} />
          <SummaryMetricCard label="İletişim bilgisi" value={contactState.infoItems.length} hint="Adres, telefon ve e-posta alanı" icon={<CircleInfoSolid className="h-4 w-4" />} />
          <SummaryMetricCard label="SSS" value={selectedPage?.faqs?.length ?? 0} hint={selectedPage?.title || "Sayfa seç"} icon={<QuestionMarkCircle className="h-4 w-4" />} />
        </div>
      </Container>

      <Container>
        <div className="grid gap-6">
          <div className="grid gap-1">
            <Heading level="h2">İletişim ayarları</Heading>
            <Text className="text-ui-fg-subtle">İletişim sayfasının sol bilgi alanı ve form başlıkları.</Text>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Eyebrow</Label>
              <Input value={contactState.eyebrow} onChange={(event) => setContactState((current) => ({ ...current, eyebrow: event.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Başlık</Label>
              <Input value={contactState.title} onChange={(event) => setContactState((current) => ({ ...current, title: event.target.value }))} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Açıklama</Label>
              <Input value={contactState.description} onChange={(event) => setContactState((current) => ({ ...current, description: event.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Form başlığı</Label>
              <Input value={contactState.formTitle} onChange={(event) => setContactState((current) => ({ ...current, formTitle: event.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Başarı mesajı</Label>
              <Input value={contactState.successMessage} onChange={(event) => setContactState((current) => ({ ...current, successMessage: event.target.value }))} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Form açıklaması</Label>
              <Input value={contactState.formDescription} onChange={(event) => setContactState((current) => ({ ...current, formDescription: event.target.value }))} />
            </div>
          </div>

          <div className="grid gap-4">
            <Heading level="h3">İletişim bilgi kartları</Heading>
            {contactState.infoItems.map((item, index) => (
              <CollapsibleEditorCard
                key={`contact-info-${index}`}
                title={`Bilgi ${index + 1}`}
                summary={`${item.label} • ${item.value}`}
                icon={<CircleInfoSolid className="h-4 w-4" />}
                onRemove={() => setContactState((current) => ({ ...current, infoItems: removeArrayItem(current.infoItems, index) }))}
              >
                <div className="grid gap-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label>Etiket</Label>
                      <Input value={item.label} onChange={(event) => setContactState((current) => ({ ...current, infoItems: updateArrayItem(current.infoItems, index, (currentItem) => ({ ...currentItem, label: event.target.value })) }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Değer</Label>
                      <Input value={item.value} onChange={(event) => setContactState((current) => ({ ...current, infoItems: updateArrayItem(current.infoItems, index, (currentItem) => ({ ...currentItem, value: event.target.value })) }))} />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label>Bağlantı</Label>
                      <Input value={item.href ?? ""} onChange={(event) => setContactState((current) => ({ ...current, infoItems: updateArrayItem(current.infoItems, index, (currentItem) => ({ ...currentItem, href: event.target.value })) }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Açıklama</Label>
                      <Input value={item.description ?? ""} onChange={(event) => setContactState((current) => ({ ...current, infoItems: updateArrayItem(current.infoItems, index, (currentItem) => ({ ...currentItem, description: event.target.value })) }))} />
                    </div>
                  </div>
                </div>
              </CollapsibleEditorCard>
            ))}
            <Button type="button" variant="secondary" onClick={() => setContactState((current) => ({ ...current, infoItems: [...current.infoItems, { label: "", value: "", href: "", description: "" }] }))}>
              Bilgi kartı ekle
            </Button>
          </div>

          <div className="grid gap-4">
            <Heading level="h3">Sosyal bağlantılar ve WhatsApp</Heading>
            {contactState.socials.map((item, index) => (
              <CollapsibleEditorCard
                key={`contact-social-${index}`}
                title={`Sosyal bağlantı ${index + 1}`}
                summary={`${item.label} • ${item.icon}`}
                icon={<Share className="h-4 w-4" />}
                onRemove={() => setContactState((current) => ({ ...current, socials: removeArrayItem(current.socials, index) }))}
              >
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="grid gap-2">
                    <Label>Etiket</Label>
                    <Input value={item.label} onChange={(event) => setContactState((current) => ({ ...current, socials: updateArrayItem(current.socials, index, (currentItem) => ({ ...currentItem, label: event.target.value })) }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Bağlantı</Label>
                    <Input value={item.href} onChange={(event) => setContactState((current) => ({ ...current, socials: updateArrayItem(current.socials, index, (currentItem) => ({ ...currentItem, href: event.target.value })) }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label>İkon</Label>
                    <select
                      className="h-10 rounded-xl border border-ui-border-base bg-ui-bg-field px-3 text-sm"
                      value={item.icon}
                      onChange={(event) => setContactState((current) => ({ ...current, socials: updateArrayItem(current.socials, index, (currentItem) => ({ ...currentItem, icon: event.target.value as ContactSocialLink["icon"] })) }))}
                    >
                      {["instagram", "facebook", "youtube"].map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </CollapsibleEditorCard>
            ))}
            <Button type="button" variant="secondary" onClick={() => setContactState((current) => ({ ...current, socials: [...current.socials, { label: "", href: "", icon: "instagram" }] }))}>
              Sosyal bağlantı ekle
            </Button>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label>WhatsApp buton metni</Label>
                <Input value={contactState.whatsapp.label} onChange={(event) => setContactState((current) => ({ ...current, whatsapp: { ...current.whatsapp, label: event.target.value } }))} />
              </div>
              <div className="grid gap-2">
                <Label>WhatsApp bağlantısı</Label>
                <Input value={contactState.whatsapp.href} onChange={(event) => setContactState((current) => ({ ...current, whatsapp: { ...current.whatsapp, href: event.target.value } }))} />
              </div>
            </div>
            <LinesField id="contact-subject-options" label="Form konu seçenekleri" value={contactState.subjectOptions} onChange={(value) => setContactState((current) => ({ ...current, subjectOptions: value }))} rows={5} />
          </div>
        </div>

        <StickySaveBar status={<StatusText state={contactStatus} />}>
          <Button onClick={() => void handleSave("contact", contactState, setContactStatus, "İletişim ayarları kaydedildi.")} disabled={isLoading || isSaving}>
            İletişim ayarlarını kaydet
          </Button>
        </StickySaveBar>
      </Container>

      <Container>
        <div className="grid gap-6">
          <div className="grid gap-1">
            <Heading level="h2">Alt sayfa içerikleri</Heading>
            <Text className="text-ui-fg-subtle">
              Hakkımızda, iade bilgileri ve hesap sayfalarının başlık, açıklama ve bloklarını düzenle.
            </Text>
          </div>

          <div className="grid gap-2">
            <Label>Sayfa seç</Label>
            <select
              className="h-10 rounded-xl border border-ui-border-base bg-ui-bg-field px-3 text-sm"
              value={selectedPageSlug}
              onChange={(event) => setSelectedPageSlug(event.target.value)}
            >
              {pageSlugs.map((slug) => (
                <option key={slug} value={slug}>
                  {pagesState[slug]?.title || slug}
                </option>
              ))}
            </select>
          </div>

          {selectedPage ? (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Eyebrow</Label>
                  <Input value={selectedPage.eyebrow} onChange={(event) => updateSelectedPage((page) => ({ ...page, eyebrow: event.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Başlık</Label>
                  <Input value={selectedPage.title} onChange={(event) => updateSelectedPage((page) => ({ ...page, title: event.target.value }))} />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <Label>Açıklama</Label>
                  <Input value={selectedPage.description} onChange={(event) => updateSelectedPage((page) => ({ ...page, description: event.target.value }))} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-4 rounded-xl border border-ui-border-base p-4">
                  <Heading level="h3">Birincil CTA</Heading>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label>Metin</Label>
                      <Input value={selectedPage.cta?.label ?? ""} onChange={(event) => updateSelectedPage((page) => ({ ...page, cta: { ...(page.cta ?? { href: "", label: "" }), label: event.target.value } }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Bağlantı</Label>
                      <Input value={selectedPage.cta?.href ?? ""} onChange={(event) => updateSelectedPage((page) => ({ ...page, cta: { ...(page.cta ?? { href: "", label: "" }), href: event.target.value } }))} />
                    </div>
                  </div>
                </div>
                <div className="grid gap-4 rounded-xl border border-ui-border-base p-4">
                  <Heading level="h3">İkincil CTA</Heading>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label>Metin</Label>
                      <Input value={selectedPage.secondaryCta?.label ?? ""} onChange={(event) => updateSelectedPage((page) => ({ ...page, secondaryCta: { ...(page.secondaryCta ?? { href: "", label: "" }), label: event.target.value } }))} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Bağlantı</Label>
                      <Input value={selectedPage.secondaryCta?.href ?? ""} onChange={(event) => updateSelectedPage((page) => ({ ...page, secondaryCta: { ...(page.secondaryCta ?? { href: "", label: "" }), href: event.target.value } }))} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4">
                <Heading level="h3">Bilgi kartları</Heading>
                {(selectedPage.cards ?? []).map((card, index) => (
                  <CollapsibleEditorCard
                    key={`page-card-${index}`}
                    title={`Kart ${index + 1}`}
                    summary={`${card.meta ?? ""} ${card.title}`.trim()}
                    icon={<CircleInfoSolid className="h-4 w-4" />}
                    onRemove={() => updateSelectedPage((page) => ({ ...page, cards: removeArrayItem(page.cards ?? [], index) }))}
                  >
                    <div className="grid gap-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                          <Label>Meta</Label>
                          <Input value={card.meta ?? ""} onChange={(event) => updateSelectedPage((page) => ({ ...page, cards: updateArrayItem(page.cards ?? [], index, (currentCard) => ({ ...currentCard, meta: event.target.value })) }))} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Başlık</Label>
                          <Input value={card.title} onChange={(event) => updateSelectedPage((page) => ({ ...page, cards: updateArrayItem(page.cards ?? [], index, (currentCard) => ({ ...currentCard, title: event.target.value })) }))} />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label>Açıklama</Label>
                        <Input value={card.description} onChange={(event) => updateSelectedPage((page) => ({ ...page, cards: updateArrayItem(page.cards ?? [], index, (currentCard) => ({ ...currentCard, description: event.target.value })) }))} />
                      </div>
                    </div>
                  </CollapsibleEditorCard>
                ))}
                <Button type="button" variant="secondary" onClick={() => updateSelectedPage((page) => ({ ...page, cards: [...(page.cards ?? []), { meta: "", title: "", description: "" }] }))}>
                  Kart ekle
                </Button>
              </div>

              <div className="grid gap-4">
                <Heading level="h3">İçerik bölümleri</Heading>
                {(selectedPage.sections ?? []).map((section, index) => (
                  <CollapsibleEditorCard
                    key={`page-section-${index}`}
                    title={`Bölüm ${index + 1}`}
                    summary={section.title}
                    icon={<DocumentText className="h-4 w-4" />}
                    onRemove={() => updateSelectedPage((page) => ({ ...page, sections: removeArrayItem(page.sections ?? [], index) }))}
                  >
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <Label>Başlık</Label>
                        <Input value={section.title} onChange={(event) => updateSelectedPage((page) => ({ ...page, sections: updateArrayItem(page.sections ?? [], index, (currentSection) => ({ ...currentSection, title: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Kısa açıklama</Label>
                        <Input value={section.description ?? ""} onChange={(event) => updateSelectedPage((page) => ({ ...page, sections: updateArrayItem(page.sections ?? [], index, (currentSection) => ({ ...currentSection, description: event.target.value })) }))} />
                      </div>
                      <LinesField id={`page-section-paragraphs-${index}`} label="Paragraflar" value={section.paragraphs ?? []} onChange={(value) => updateSelectedPage((page) => ({ ...page, sections: updateArrayItem(page.sections ?? [], index, (currentSection) => ({ ...currentSection, paragraphs: value })) }))} rows={5} />
                      <LinesField id={`page-section-bullets-${index}`} label="Madde listesi" value={section.bullets ?? []} onChange={(value) => updateSelectedPage((page) => ({ ...page, sections: updateArrayItem(page.sections ?? [], index, (currentSection) => ({ ...currentSection, bullets: value })) }))} rows={5} />
                      <div className="grid gap-2">
                        <Label>Not</Label>
                        <Input value={section.note ?? ""} onChange={(event) => updateSelectedPage((page) => ({ ...page, sections: updateArrayItem(page.sections ?? [], index, (currentSection) => ({ ...currentSection, note: event.target.value })) }))} />
                      </div>
                    </div>
                  </CollapsibleEditorCard>
                ))}
                <Button type="button" variant="secondary" onClick={() => updateSelectedPage((page) => ({ ...page, sections: [...(page.sections ?? []), { title: "", description: "", paragraphs: [], bullets: [], note: "" }] }))}>
                  Bölüm ekle
                </Button>
              </div>

              <div className="grid gap-4">
                <Heading level="h3">SSS alanı</Heading>
                {(selectedPage.faqs ?? []).map((faq, index) => (
                  <CollapsibleEditorCard
                    key={`page-faq-${index}`}
                    title={`SSS ${index + 1}`}
                    summary={faq.question}
                    icon={<QuestionMarkCircle className="h-4 w-4" />}
                    onRemove={() => updateSelectedPage((page) => ({ ...page, faqs: removeArrayItem(page.faqs ?? [], index) }))}
                  >
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <Label>Soru</Label>
                        <Input value={faq.question} onChange={(event) => updateSelectedPage((page) => ({ ...page, faqs: updateArrayItem(page.faqs ?? [], index, (currentFaq) => ({ ...currentFaq, question: event.target.value })) }))} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Yanıt</Label>
                        <Input value={faq.answer} onChange={(event) => updateSelectedPage((page) => ({ ...page, faqs: updateArrayItem(page.faqs ?? [], index, (currentFaq) => ({ ...currentFaq, answer: event.target.value })) }))} />
                      </div>
                    </div>
                  </CollapsibleEditorCard>
                ))}
                <Button type="button" variant="secondary" onClick={() => updateSelectedPage((page) => ({ ...page, faqs: [...(page.faqs ?? []), { question: "", answer: "" }] }))}>
                  SSS ekle
                </Button>
              </div>
            </>
          ) : (
            <Text className="text-ui-fg-subtle">Düzenlemek için bir sayfa seç.</Text>
          )}
        </div>

        <StickySaveBar status={<StatusText state={pagesStatus} />}>
          <Button onClick={() => void handleSave("pages", pagesState, setPagesStatus, "Alt sayfa içerikleri kaydedildi.")} disabled={isLoading || isSaving}>
            Sayfa içeriklerini kaydet
          </Button>
        </StickySaveBar>
      </Container>
    </div>
  )
}
