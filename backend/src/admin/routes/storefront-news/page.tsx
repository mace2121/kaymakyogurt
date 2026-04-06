"use client"

import { useEffect, useMemo, useState } from "react"
import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Newspaper, Photo } from "@medusajs/icons"
import { Button, Container, Heading, Input, Label, Text } from "@medusajs/ui"

import {
  AssetField,
  ClassicEditor,
  CollapsibleEditorCard,
  StickySaveBar,
  SummaryMetricCard,
} from "../../components/storefront-form-helpers"

type NewsSection = {
  title: string
  paragraphs: string[]
  bullets: string[]
  note: string
}

type NewsArticle = {
  slug: string
  category: string
  title: string
  excerpt: string
  publishedAt: string
  author: string
  readTime: string
  featuredImage: {
    src: string
    alt: string
  }
  sections: NewsSection[]
}

type NewsSidebarSettings = {
  latestArticlesEyebrow: string
  latestArticlesTitle: string
  latestArticlesDescription: string
  popularProductsEyebrow: string
  popularProductsTitle: string
  popularProductsDescription: string
}

type SettingsResponse = {
  settings: {
    news: Array<Partial<NewsArticle>>
    "news-sidebar": Partial<NewsSidebarSettings>
  }
}

type SaveState = {
  type: "idle" | "success" | "error"
  message: string
}

const emptyStatus = (): SaveState => ({ type: "idle", message: "" })

const emptyNewsArticle = (): NewsArticle => ({
  slug: "",
  category: "",
  title: "",
  excerpt: "",
  publishedAt: "",
  author: "",
  readTime: "",
  featuredImage: {
    src: "",
    alt: "",
  },
  sections: [],
})

const emptySidebarSettings = (): NewsSidebarSettings => ({
  latestArticlesEyebrow: "Son haberler",
  latestArticlesTitle: "Güncel başlıklar",
  latestArticlesDescription: "En son yayınlanan haber ve blog içeriklerini burada göster.",
  popularProductsEyebrow: "Popüler ürünler",
  popularProductsTitle: "Vitrindeki seçimler",
  popularProductsDescription: "Haber akışının yanında göstermek istediğin ürün alanı.",
})

function updateArrayItem<T>(items: T[], index: number, updater: (item: T) => T) {
  return items.map((item, itemIndex) => (itemIndex === index ? updater(item) : item))
}

function removeArrayItem<T>(items: T[], index: number) {
  return items.filter((_, itemIndex) => itemIndex !== index)
}

function serializeNewsSections(sections: NewsSection[]) {
  return sections
    .map((section) => {
      const blocks: string[] = []
      if (section.title) blocks.push(`## ${section.title}`)
      if (section.paragraphs.length) blocks.push(section.paragraphs.join("\n\n"))
      if (section.bullets.length) {
        blocks.push(section.bullets.map((bullet) => `- ${bullet}`).join("\n"))
      }
      if (section.note) blocks.push(`Not: ${section.note}`)
      return blocks.filter(Boolean).join("\n\n")
    })
    .filter(Boolean)
    .join("\n\n---\n\n")
}

function parseNewsEditorValue(value: string) {
  const trimmedValue = value.trim()
  if (!trimmedValue) return []

  return trimmedValue
    .split(/\n\s*---\s*\n/g)
    .map((sectionBlock) => {
      const section: NewsSection = { title: "", paragraphs: [], bullets: [], note: "" }
      const paragraphBuffer: string[] = []

      const flushParagraph = () => {
        const paragraph = paragraphBuffer.join(" ").trim()
        if (paragraph) section.paragraphs.push(paragraph)
        paragraphBuffer.length = 0
      }

      sectionBlock.split(/\r?\n/).forEach((rawLine) => {
        const line = rawLine.trim()
        if (!line) {
          flushParagraph()
          return
        }
        if (line.startsWith("## ")) {
          flushParagraph()
          section.title = line.replace(/^##\s*/, "").trim()
          return
        }
        if (line.startsWith("- ")) {
          flushParagraph()
          section.bullets.push(line.replace(/^-+\s*/, "").trim())
          return
        }
        if (/^not:/i.test(line)) {
          flushParagraph()
          section.note = line.replace(/^not:\s*/i, "").trim()
          return
        }
        paragraphBuffer.push(line)
      })

      flushParagraph()
      return section
    })
    .filter(
      (section) =>
        Boolean(section.title) ||
        Boolean(section.note) ||
        Boolean(section.paragraphs.length) ||
        Boolean(section.bullets.length),
    )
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

export const config = defineRouteConfig({
  label: "Storefront Haberler",
  icon: Newspaper,
  rank: 100.5,
})

export default function StorefrontNewsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [newsState, setNewsState] = useState<NewsArticle[]>([])
  const [sidebarState, setSidebarState] = useState<NewsSidebarSettings>(emptySidebarSettings())
  const [selectedNewsIndex, setSelectedNewsIndex] = useState(0)
  const [editorValue, setEditorValue] = useState("")
  const [status, setStatus] = useState<SaveState>(emptyStatus())

  const selectedNews = newsState[selectedNewsIndex] ?? emptyNewsArticle()

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/admin/storefront/settings", {
          credentials: "include",
          cache: "no-store",
        })
        if (!response.ok) throw new Error("Haber ayarları alınamadı.")
        const result = (await response.json()) as SettingsResponse

        const nextNews = (result.settings.news ?? []).map((item) => ({
          ...emptyNewsArticle(),
          ...item,
          featuredImage: {
            ...emptyNewsArticle().featuredImage,
            ...(item.featuredImage ?? {}),
          },
          sections: item.sections ?? [],
        }))

        setNewsState(nextNews)
        setSidebarState({
          ...emptySidebarSettings(),
          ...(result.settings["news-sidebar"] ?? {}),
        })
        setSelectedNewsIndex(0)
      } catch (error) {
        setStatus({
          type: "error",
          message: error instanceof Error ? error.message : "Haber ayarları alınamadı.",
        })
      } finally {
        setIsLoading(false)
      }
    }

    void load()
  }, [])

  useEffect(() => {
    setEditorValue(serializeNewsSections(selectedNews.sections ?? []))
  }, [selectedNewsIndex, selectedNews.slug, selectedNews.sections])

  const newsSummary = useMemo(
    () =>
      newsState.map((item, index) => ({
        item,
        index,
      })),
    [newsState],
  )

  function updateSelectedNews(updater: (item: NewsArticle) => NewsArticle) {
    setNewsState((current) =>
      updateArrayItem(current, selectedNewsIndex, (item) => updater(item ?? emptyNewsArticle())),
    )
  }

  async function handleSaveNews() {
    setIsSaving(true)
    setStatus(emptyStatus())
    try {
      await saveSetting("news", newsState)
      setStatus({ type: "success", message: "Haber içerikleri kaydedildi." })
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Haberler kaydedilemedi.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleSaveSidebar() {
    setIsSaving(true)
    setStatus(emptyStatus())
    try {
      await saveSetting("news-sidebar", sidebarState)
      setStatus({ type: "success", message: "Haber sidebar ayarları kaydedildi." })
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Sidebar ayarları kaydedilemedi.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-6">
      <Container>
        <div className="grid gap-2">
          <Heading level="h1">Storefront haberler</Heading>
          <Text className="text-ui-fg-subtle">
            Haber ve blog içeriklerini ayrı bir yönetim akışından düzenle.
          </Text>
        </div>
      </Container>

      <Container>
        <div className="grid gap-4 md:grid-cols-3">
          <SummaryMetricCard label="Haber" value={newsState.length} hint="Toplam içerik" icon={<Newspaper className="h-4 w-4" />} />
          <SummaryMetricCard label="Seçili haber" value={selectedNews.title || "Yok"} hint={selectedNews.slug || "Slug bekleniyor"} icon={<Newspaper className="h-4 w-4" />} />
          <SummaryMetricCard label="Görsel" value={selectedNews.featuredImage.src ? "Hazır" : "Eksik"} hint={selectedNews.featuredImage.src || "Görsel yok"} icon={<Photo className="h-4 w-4" />} />
        </div>
      </Container>

      <Container>
        <div className="grid gap-6">
          <div className="grid gap-1">
            <Heading level="h2">Haber sidebar ayarları</Heading>
            <Text className="text-ui-fg-subtle">
              Haber detay sayfasının sağ sidebar başlık ve açıklama alanlarını düzenle.
            </Text>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Son haberler eyebrow</Label>
              <Input value={sidebarState.latestArticlesEyebrow} onChange={(event) => setSidebarState((current) => ({ ...current, latestArticlesEyebrow: event.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Son haberler başlığı</Label>
              <Input value={sidebarState.latestArticlesTitle} onChange={(event) => setSidebarState((current) => ({ ...current, latestArticlesTitle: event.target.value }))} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Son haberler açıklaması</Label>
              <Input value={sidebarState.latestArticlesDescription} onChange={(event) => setSidebarState((current) => ({ ...current, latestArticlesDescription: event.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Popüler ürünler eyebrow</Label>
              <Input value={sidebarState.popularProductsEyebrow} onChange={(event) => setSidebarState((current) => ({ ...current, popularProductsEyebrow: event.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Popüler ürünler başlığı</Label>
              <Input value={sidebarState.popularProductsTitle} onChange={(event) => setSidebarState((current) => ({ ...current, popularProductsTitle: event.target.value }))} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Popüler ürünler açıklaması</Label>
              <Input value={sidebarState.popularProductsDescription} onChange={(event) => setSidebarState((current) => ({ ...current, popularProductsDescription: event.target.value }))} />
            </div>
          </div>
        </div>
      </Container>

      <Container>
        <div className="grid gap-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="grid min-w-[280px] flex-1 gap-2">
              <Label>Haber seç</Label>
              <select
                className="h-10 rounded-xl border border-ui-border-base bg-ui-bg-field px-3 text-sm"
                value={String(selectedNewsIndex)}
                onChange={(event) => setSelectedNewsIndex(Number(event.target.value))}
              >
                {newsState.map((item, index) => (
                  <option key={`${item.slug || index}`} value={index}>
                    {item.title || item.slug || `Haber ${index + 1}`}
                  </option>
                ))}
              </select>
            </div>
            <Button type="button" variant="secondary" onClick={() => { setNewsState((current) => [...current, emptyNewsArticle()]); setSelectedNewsIndex(newsState.length) }}>
              Yeni haber
            </Button>
            {newsState.length > 0 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setNewsState((current) => {
                    const next = removeArrayItem(current, selectedNewsIndex)
                    setSelectedNewsIndex(next.length === 0 ? 0 : Math.max(0, selectedNewsIndex - 1))
                    return next
                  })
                }
              >
                Haberi kaldır
              </Button>
            ) : null}
          </div>

          <div className="grid gap-4">
            {newsSummary.map(({ item, index }) => (
              <CollapsibleEditorCard
                key={`news-summary-${index}`}
                title={`Haber ${index + 1}`}
                summary={`${item.title} • ${item.category} • ${item.slug}`}
                icon={<Newspaper className="h-4 w-4" />}
                onEdit={() => setSelectedNewsIndex(index)}
              >
                <Text className="text-ui-fg-subtle">{item.excerpt || "Özet girilmedi."}</Text>
              </CollapsibleEditorCard>
            ))}
          </div>

          {newsState.length > 0 ? (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Slug</Label>
                  <Input value={selectedNews.slug} onChange={(event) => updateSelectedNews((item) => ({ ...item, slug: event.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Kategori</Label>
                  <Input value={selectedNews.category} onChange={(event) => updateSelectedNews((item) => ({ ...item, category: event.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Başlık</Label>
                  <Input value={selectedNews.title} onChange={(event) => updateSelectedNews((item) => ({ ...item, title: event.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Özet</Label>
                  <Input value={selectedNews.excerpt} onChange={(event) => updateSelectedNews((item) => ({ ...item, excerpt: event.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Yayın tarihi</Label>
                  <Input value={selectedNews.publishedAt} onChange={(event) => updateSelectedNews((item) => ({ ...item, publishedAt: event.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Yazar</Label>
                  <Input value={selectedNews.author} onChange={(event) => updateSelectedNews((item) => ({ ...item, author: event.target.value }))} />
                </div>
                <div className="grid gap-2">
                  <Label>Okuma süresi</Label>
                  <Input value={selectedNews.readTime} onChange={(event) => updateSelectedNews((item) => ({ ...item, readTime: event.target.value }))} />
                </div>
              </div>

              <AssetField
                id="storefront-news-image"
                label="Öne çıkan görsel"
                src={selectedNews.featuredImage.src}
                alt={selectedNews.featuredImage.alt}
                onSrcChange={(value) => updateSelectedNews((item) => ({ ...item, featuredImage: { ...item.featuredImage, src: value } }))}
                onAltChange={(value) => updateSelectedNews((item) => ({ ...item, featuredImage: { ...item.featuredImage, alt: value } }))}
                srcPlaceholder="/uploads/news.webp veya yüklenen dosya"
                fileBaseName={`storefront-news-${selectedNews.slug || selectedNewsIndex + 1}`}
              />

              <ClassicEditor
                id="storefront-news-editor"
                label="Haber içeriği"
                value={editorValue}
                onChange={(value) => {
                  setEditorValue(value)
                  updateSelectedNews((item) => ({ ...item, sections: parseNewsEditorValue(value) }))
                }}
                rows={24}
                hint="Başlık için ##, madde için -, not için Not: kullan. Yeni bölüm için --- ekle."
                actions={[
                  { label: "Ara başlık", snippet: "\n\n## Ara başlık\n" },
                  { label: "Paragraf", snippet: "\n\nYeni paragraf metni.\n" },
                  { label: "Madde listesi", snippet: "\n- İlk madde\n- İkinci madde\n" },
                  { label: "Not kutusu", snippet: "\n\nNot: Editör notu.\n" },
                  { label: "Bölüm ayır", snippet: "\n\n---\n\n" },
                ]}
              />
            </>
          ) : (
            <Text className="text-ui-fg-subtle">Düzenlemek için bir haber ekle.</Text>
          )}
        </div>
      </Container>

      <StickySaveBar status={<StatusText state={status} />}>
        <Button variant="secondary" onClick={() => void handleSaveSidebar()} disabled={isLoading || isSaving}>
          Sidebar ayarlarını kaydet
        </Button>
        <Button onClick={() => void handleSaveNews()} disabled={isLoading || isSaving}>
          Haberleri kaydet
        </Button>
      </StickySaveBar>
    </div>
  )
}
