"use client"

import { useRef, useState } from "react"
import type {
  ChangeEvent,
  Dispatch,
  ReactNode,
  SetStateAction,
  TextareaHTMLAttributes,
} from "react"
import { ChevronDownMini, ChevronUpMini } from "@medusajs/icons"
import { Button, Input, Label, Text, Textarea } from "@medusajs/ui"

async function uploadAssetFile(file: File, fileBaseName: string) {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Görsel boyutu 5 MB sınırını aşıyor.")
  }

  const response = await fetch("/admin/storefront/uploads", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "X-Upload-File-Name": encodeURIComponent(file.name),
      "X-Upload-Base-Name": encodeURIComponent(fileBaseName),
      "X-Upload-Size": String(file.size),
    },
    body: await file.arrayBuffer(),
  })

  const result = (await response.json().catch(() => null)) as
    | {
        src?: string
        message?: string
      }
    | null

  if (!response.ok || !result?.src) {
    throw new Error(result?.message ?? "Görsel yüklenemedi.")
  }

  return result.src
}

export function toLines(items?: string[]) {
  return (items ?? []).join("\n")
}

export function fromLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
}

type AssetFieldProps = {
  id: string
  label: string
  src: string
  alt: string
  onSrcChange: Dispatch<SetStateAction<string>> | ((value: string) => void)
  onAltChange: Dispatch<SetStateAction<string>> | ((value: string) => void)
  srcPlaceholder?: string
  altLabel?: string
  fileBaseName?: string
}

function resolvePreviewSource(src: string) {
  if (!src) {
    return src
  }

  if (
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  ) {
    return src
  }

  if (!src.startsWith("/") || typeof window === "undefined") {
    return src
  }

  const storefrontOrigin =
    (window as typeof window & { __STOREFRONT_ORIGIN__?: string }).__STOREFRONT_ORIGIN__ ??
    window.location.origin.replace(":9000", ":3000")

  return `${storefrontOrigin}${src}`
}

export function AssetField({
  id,
  label,
  src,
  alt,
  onSrcChange,
  onAltChange,
  srcPlaceholder,
  altLabel = "Görsel alt metni",
  fileBaseName,
}: AssetFieldProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    setUploadError("")
    setIsUploading(true)

    try {
      const uploadedSrc = await uploadAssetFile(file, fileBaseName ?? id)
      onSrcChange(uploadedSrc)

      if (!alt) {
        const plainName = file.name.replace(/\.[^/.]+$/, "")
        onAltChange(plainName)
      }
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Görsel yüklenirken bir sorun oluştu."
      )
    } finally {
      setIsUploading(false)
      event.target.value = ""
    }
  }

  return (
    <div className="grid gap-4 rounded-xl border border-ui-border-base p-4">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-src`}>{label}</Label>
        <Input
          id={`${id}-src`}
          placeholder={srcPlaceholder}
          value={src}
          onChange={(event) => {
            setUploadError("")
            onSrcChange(event.target.value)
          }}
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            id={`${id}-file`}
            type="file"
            accept="image/*"
            onChange={(event) => void handleFileChange(event)}
          />
          {src ? (
            <Button
              size="small"
              variant="secondary"
              type="button"
              onClick={() => {
                setUploadError("")
                onSrcChange("")
              }}
            >
              Görseli temizle
            </Button>
          ) : null}
        </div>
        <Text className="text-ui-fg-subtle">
          URL girebilir veya dosya yükleyebilirsin. Dosya yüklendiğinde storefront içindeki
          `uploads` klasörüne kaydedilir.
        </Text>
        {isUploading ? <Text className="text-ui-fg-subtle">Görsel yükleniyor...</Text> : null}
        {uploadError ? <Text className="text-rose-600">{uploadError}</Text> : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${id}-alt`}>{altLabel}</Label>
        <Input id={`${id}-alt`} value={alt} onChange={(event) => onAltChange(event.target.value)} />
      </div>

      {src ? (
        <div className="rounded-xl border border-ui-border-base bg-ui-bg-subtle p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={alt || "Görsel önizleme"}
            className="max-h-32 w-auto rounded-lg object-contain"
            src={resolvePreviewSource(src)}
          />
        </div>
      ) : null}
    </div>
  )
}

type CollapsibleEditorCardProps = {
  title: string
  summary?: string
  defaultOpen?: boolean
  children: ReactNode
  icon?: ReactNode
  onEdit?: () => void
  onRemove?: () => void
  removeLabel?: string
}

export function CollapsibleEditorCard({
  title,
  summary,
  defaultOpen = false,
  children,
  icon,
  onEdit,
  onRemove,
  removeLabel = "Kaldır",
}: CollapsibleEditorCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="rounded-xl border border-ui-border-base bg-ui-bg-base">
      <div className="flex items-start justify-between gap-4 p-4">
        <button
          type="button"
          className="flex flex-1 items-start gap-3 text-left"
          onClick={() => setIsOpen((current) => !current)}
        >
          {icon ? (
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ui-border-base bg-ui-bg-subtle text-ui-fg-subtle">
              {icon}
            </div>
          ) : null}
          <div className="grid gap-1">
            <Text weight="plus">{title}</Text>
            <Text className="text-sm text-ui-fg-subtle">
              {summary || "Detayları açmak için tıkla."}
            </Text>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2 self-center">
          {onRemove ? (
            <Button size="small" type="button" variant="secondary" onClick={onRemove}>
              {removeLabel}
            </Button>
          ) : null}
          <Button
            size="small"
            type="button"
            variant="secondary"
            onClick={() => {
              onEdit?.()
              setIsOpen((current) => !current)
            }}
          >
            <span className="flex items-center gap-2">
              {isOpen ? <ChevronUpMini /> : <ChevronDownMini />}
              {isOpen ? "Daralt" : "Düzenle"}
            </span>
          </Button>
        </div>
      </div>

      {isOpen ? <div className="border-t border-ui-border-base p-4">{children}</div> : null}
    </div>
  )
}

type SummaryMetricCardProps = {
  label: string
  value: string | number
  hint?: string
  icon?: ReactNode
}

export function SummaryMetricCard({
  label,
  value,
  hint,
  icon,
}: SummaryMetricCardProps) {
  return (
    <div className="rounded-xl border border-ui-border-base bg-ui-bg-base p-4">
      <div className="flex items-start gap-3">
        {icon ? (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ui-border-base bg-ui-bg-subtle text-ui-fg-subtle">
            {icon}
          </div>
        ) : null}
        <div className="grid gap-1">
          <Text className="text-xs uppercase tracking-[0.22em] text-ui-fg-subtle">{label}</Text>
          <Text weight="plus">{String(value)}</Text>
          {hint ? <Text className="text-sm text-ui-fg-subtle">{hint}</Text> : null}
        </div>
      </div>
    </div>
  )
}

export function StickySaveBar({
  status,
  children,
}: {
  status?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="sticky bottom-4 z-20 mt-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-ui-border-base bg-ui-bg-base/95 p-4 shadow-elevation-card backdrop-blur md:flex-row md:items-center md:justify-between">
        <div className="min-h-6">{status}</div>
        <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>
      </div>
    </div>
  )
}

type SimpleListEditorProps<T> = {
  items: T[]
  label: string
  emptyText: string
  onAdd: () => void
  children: (item: T, index: number) => ReactNode
}

export function SimpleListEditor<T>({
  items,
  label,
  emptyText,
  onAdd,
  children,
}: SimpleListEditorProps<T>) {
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-4">
        <Label>{label}</Label>
        <Button size="small" type="button" variant="secondary" onClick={onAdd}>
          Yeni ekle
        </Button>
      </div>

      {items.length === 0 ? (
        <Text className="text-ui-fg-subtle">{emptyText}</Text>
      ) : (
        <div className="grid gap-4">{items.map((item, index) => children(item, index))}</div>
      )}
    </div>
  )
}

type LinesFieldProps = {
  id: string
  label: string
  value: string[]
  onChange: (value: string[]) => void
  rows?: number
}

export function LinesField({ id, label, value, onChange, rows = 4 }: LinesFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={rows}
        value={toLines(value)}
        onChange={(event) => onChange(fromLines(event.target.value))}
      />
    </div>
  )
}

type ClassicEditorAction = {
  label: string
  snippet: string
}

type ClassicEditorProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
  rows?: number
  actions?: ClassicEditorAction[]
  textareaProps?: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "value" | "onChange">
}

export function ClassicEditor({
  id,
  label,
  value,
  onChange,
  hint,
  rows = 18,
  actions = [],
  textareaProps,
}: ClassicEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function insertSnippet(snippet: string) {
    const textarea = textareaRef.current

    if (!textarea) {
      onChange(value ? `${value}\n${snippet}` : snippet)
      return
    }

    const start = textarea.selectionStart ?? value.length
    const end = textarea.selectionEnd ?? value.length
    const nextValue = `${value.slice(0, start)}${snippet}${value.slice(end)}`

    onChange(nextValue)

    requestAnimationFrame(() => {
      textarea.focus()
      const nextCursor = start + snippet.length
      textarea.setSelectionRange(nextCursor, nextCursor)
    })
  }

  return (
    <div className="grid gap-3 rounded-xl border border-ui-border-base bg-ui-bg-base p-4">
      <div className="grid gap-1">
        <Label htmlFor={id}>{label}</Label>
        {hint ? <Text className="text-sm text-ui-fg-subtle">{hint}</Text> : null}
      </div>

      {actions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {actions.map((action) => (
            <Button
              key={action.label}
              size="small"
              type="button"
              variant="secondary"
              onClick={() => insertSnippet(action.snippet)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}

      <Textarea
        {...textareaProps}
        id={id}
        ref={textareaRef}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
