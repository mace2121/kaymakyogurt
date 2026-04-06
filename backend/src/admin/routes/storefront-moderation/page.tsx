"use client"

import { useEffect, useMemo, useState } from "react"
import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChatBubbleLeftRight } from "@medusajs/icons"
import { Button, Container, Heading, Label, Text, Textarea } from "@medusajs/ui"

type ContactRequest = {
  id: string
  name: string
  phone: string
  email: string
  subject: string
  order_number?: string | null
  message: string
  source: string
  status: string
  created_at?: string
}

type ReturnRequest = {
  id: string
  customerName: string
  customerEmail: string
  orderDisplayId?: string
  type: string
  typeLabel: string
  subject: string
  message: string
  status: string
  statusLabel: string
  createdAt: string
  adminReply?: {
    author: string
    body: string
    createdAt: string
  }
}

type ProductReview = {
  id: string
  productSlug: string
  author: string
  authorEmail: string
  rating: number
  title?: string
  body: string
  status: string
  verifiedPurchase: boolean
  createdAt: string
  reply?: {
    author: string
    body: string
    createdAt: string
  }
}

type ContactRequestsResponse = {
  contactRequests?: ContactRequest[]
}

type ReturnRequestsResponse = {
  returnRequests?: ReturnRequest[]
}

type ProductReviewsResponse = {
  reviews?: ProductReview[]
}

export const config = defineRouteConfig({
  label: "Storefront Moderasyon",
  icon: ChatBubbleLeftRight,
  rank: 101,
})

function formatDate(value?: string) {
  if (!value) {
    return "-"
  }

  return new Date(value).toLocaleString("tr-TR")
}

export default function StorefrontModerationPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([])
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>([])
  const [reviews, setReviews] = useState<ProductReview[]>([])
  const [returnReplyDrafts, setReturnReplyDrafts] = useState<Record<string, string>>({})
  const [reviewReplyDrafts, setReviewReplyDrafts] = useState<Record<string, string>>({})

  const pageSummary = useMemo(
    () => ({
      title: "Storefront moderasyonu",
      description:
        "Iade ve sorun taleplerini, iletisim mesajlarini ve urun yorumlarini tek ekrandan yonet.",
    }),
    []
  )

  async function loadData() {
    setLoadError("")

    try {
      const [returnsResponse, contactResponse, reviewsResponse] = await Promise.all([
        fetch("/admin/storefront/return-requests", {
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/admin/storefront/contact-requests", {
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/admin/storefront/product-reviews", {
          credentials: "include",
          cache: "no-store",
        }),
      ])

      if (!returnsResponse.ok || !contactResponse.ok || !reviewsResponse.ok) {
        throw new Error("Moderasyon verileri alinamadi.")
      }

      const returnsResult = (await returnsResponse.json()) as ReturnRequestsResponse
      const contactResult = (await contactResponse.json()) as ContactRequestsResponse
      const reviewsResult = (await reviewsResponse.json()) as ProductReviewsResponse

      setReturnRequests(returnsResult.returnRequests ?? [])
      setContactRequests(contactResult.contactRequests ?? [])
      setReviews(reviewsResult.reviews ?? [])
      setReturnReplyDrafts(
        Object.fromEntries(
          (returnsResult.returnRequests ?? []).map((request) => [
            request.id,
            request.adminReply?.body ?? "",
          ])
        )
      )
      setReviewReplyDrafts(
        Object.fromEntries(
          (reviewsResult.reviews ?? []).map((review) => [review.id, review.reply?.body ?? ""])
        )
      )
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Moderasyon verileri alinamadi.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  async function updateReturnRequest(id: string, status: string) {
    setIsSaving(true)

    try {
      const response = await fetch(`/admin/storefront/return-requests/${id}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          adminReply: returnReplyDrafts[id] ?? "",
        }),
      })

      if (!response.ok) {
        throw new Error("Iade talebi guncellenemedi.")
      }

      await loadData()
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Iade talebi guncellenemedi.")
    } finally {
      setIsSaving(false)
    }
  }

  async function updateContactRequest(id: string, status: string) {
    setIsSaving(true)

    try {
      const response = await fetch(`/admin/storefront/contact-requests/${id}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error("Iletisim talebi guncellenemedi.")
      }

      await loadData()
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Iletisim talebi guncellenemedi.")
    } finally {
      setIsSaving(false)
    }
  }

  async function updateReview(id: string, status?: string) {
    setIsSaving(true)

    try {
      const response = await fetch(`/admin/storefront/product-reviews/${id}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          replyBody: reviewReplyDrafts[id] ?? "",
          replyAuthor: "Kaymak Yogurt",
        }),
      })

      if (!response.ok) {
        throw new Error("Yorum guncellenemedi.")
      }

      await loadData()
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Yorum guncellenemedi.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-6">
      <Container>
        <div className="flex flex-col gap-y-2">
          <Heading level="h1">{pageSummary.title}</Heading>
          <Text className="text-ui-fg-subtle">{pageSummary.description}</Text>
          {loadError ? <Text className="text-rose-600">{loadError}</Text> : null}
        </div>
      </Container>

      <Container>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Heading level="h2">Iade ve sorun talepleri</Heading>
            <Text className="text-ui-fg-subtle">
              Musteri hesabindan olusturulan iade ve teslimat taleplerini buradan yonet.
            </Text>
          </div>
          <Text className="text-ui-fg-subtle">{returnRequests.length} kayit</Text>
        </div>

        <div className="mt-6 flex flex-col gap-y-4">
          {returnRequests.map((request) => (
            <div key={request.id} className="rounded-xl border border-ui-border-base p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <Heading level="h3">{request.subject}</Heading>
                  <Text className="text-ui-fg-subtle">
                    {request.customerName} | {request.customerEmail}
                  </Text>
                  <Text className="text-ui-fg-subtle">
                    Tur: {request.typeLabel} | Tarih: {formatDate(request.createdAt)}
                  </Text>
                  {request.orderDisplayId ? (
                    <Text className="text-ui-fg-subtle">
                      Siparis no: #{request.orderDisplayId}
                    </Text>
                  ) : null}
                </div>

                <Text className="rounded-full border border-ui-border-base px-3 py-1 text-sm">
                  {request.statusLabel}
                </Text>
              </div>

              <Text className="mt-4 whitespace-pre-wrap text-ui-fg-base">
                {request.message}
              </Text>

              <div className="mt-4 grid gap-2">
                <Label htmlFor={`return-reply-${request.id}`}>Musteriye yanit</Label>
                <Textarea
                  id={`return-reply-${request.id}`}
                  rows={4}
                  value={returnReplyDrafts[request.id] ?? ""}
                  onChange={(event) =>
                    setReturnReplyDrafts((current) => ({
                      ...current,
                      [request.id]: event.target.value,
                    }))
                  }
                />
                {request.adminReply ? (
                  <Text className="text-ui-fg-subtle">
                    Son yanit: {request.adminReply.author} | {formatDate(request.adminReply.createdAt)}
                  </Text>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="small"
                  variant={request.status === "new" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReturnRequest(request.id, "new")}
                >
                  Yeni
                </Button>
                <Button
                  size="small"
                  variant={request.status === "in_review" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReturnRequest(request.id, "in_review")}
                >
                  Incelemede
                </Button>
                <Button
                  size="small"
                  variant={request.status === "waiting_customer" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReturnRequest(request.id, "waiting_customer")}
                >
                  Musteri bekleniyor
                </Button>
                <Button
                  size="small"
                  variant={request.status === "approved" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReturnRequest(request.id, "approved")}
                >
                  Onayla
                </Button>
                <Button
                  size="small"
                  variant={request.status === "resolved" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReturnRequest(request.id, "resolved")}
                >
                  Cozuldu
                </Button>
                <Button
                  size="small"
                  variant={request.status === "rejected" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReturnRequest(request.id, "rejected")}
                >
                  Reddet
                </Button>
              </div>
            </div>
          ))}

          {!returnRequests.length ? (
            <Text className="text-ui-fg-subtle">
              Henuz kayitli iade veya sorun talebi bulunmuyor.
            </Text>
          ) : null}
        </div>
      </Container>

      <Container>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Heading level="h2">Iletisim talepleri</Heading>
            <Text className="text-ui-fg-subtle">
              Gelen mesajlari durumuna gore takip et.
            </Text>
          </div>
          <Text className="text-ui-fg-subtle">{contactRequests.length} kayit</Text>
        </div>

        <div className="mt-6 flex flex-col gap-y-4">
          {contactRequests.map((request) => (
            <div key={request.id} className="rounded-xl border border-ui-border-base p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <Heading level="h3">{request.subject}</Heading>
                  <Text className="text-ui-fg-subtle">
                    {request.name} | {request.email} | {request.phone}
                  </Text>
                  <Text className="text-ui-fg-subtle">
                    Kaynak: {request.source} | Tarih: {formatDate(request.created_at)}
                  </Text>
                  {request.order_number ? (
                    <Text className="text-ui-fg-subtle">
                      Siparis no: {request.order_number}
                    </Text>
                  ) : null}
                </div>

                <Text className="rounded-full border border-ui-border-base px-3 py-1 text-sm">
                  {request.status}
                </Text>
              </div>

              <Text className="mt-4 whitespace-pre-wrap text-ui-fg-base">
                {request.message}
              </Text>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="small"
                  variant={request.status === "new" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateContactRequest(request.id, "new")}
                >
                  Yeni
                </Button>
                <Button
                  size="small"
                  variant={request.status === "in_review" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateContactRequest(request.id, "in_review")}
                >
                  Incelemede
                </Button>
                <Button
                  size="small"
                  variant={request.status === "resolved" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateContactRequest(request.id, "resolved")}
                >
                  Cozuldu
                </Button>
                <Button
                  size="small"
                  variant={request.status === "archived" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateContactRequest(request.id, "archived")}
                >
                  Arsivle
                </Button>
              </div>
            </div>
          ))}

          {!contactRequests.length ? (
            <Text className="text-ui-fg-subtle">
              Henuz kayitli iletisim talebi bulunmuyor.
            </Text>
          ) : null}
        </div>
      </Container>

      <Container>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Heading level="h2">Yorum ve degerlendirmeler</Heading>
            <Text className="text-ui-fg-subtle">
              Yorumlari yayinla, reddet ve musteriye yanit ver.
            </Text>
          </div>
          <Text className="text-ui-fg-subtle">{reviews.length} kayit</Text>
        </div>

        <div className="mt-6 flex flex-col gap-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-xl border border-ui-border-base p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <Heading level="h3">
                    {review.title || `${review.productSlug} urunu icin yorum`}
                  </Heading>
                  <Text className="text-ui-fg-subtle">
                    {review.author} | {review.authorEmail} | {review.rating}/5
                  </Text>
                  <Text className="text-ui-fg-subtle">
                    Urun: {review.productSlug} | Tarih: {formatDate(review.createdAt)}
                  </Text>
                </div>

                <Text className="rounded-full border border-ui-border-base px-3 py-1 text-sm">
                  {review.status}
                </Text>
              </div>

              <Text className="mt-4 whitespace-pre-wrap text-ui-fg-base">
                {review.body}
              </Text>

              <div className="mt-4 grid gap-2">
                <Label htmlFor={`reply-${review.id}`}>Yanit</Label>
                <Textarea
                  id={`reply-${review.id}`}
                  rows={4}
                  value={reviewReplyDrafts[review.id] ?? ""}
                  onChange={(event) =>
                    setReviewReplyDrafts((current) => ({
                      ...current,
                      [review.id]: event.target.value,
                    }))
                  }
                />
                {review.reply ? (
                  <Text className="text-ui-fg-subtle">
                    Son yanit: {review.reply.author} | {formatDate(review.reply.createdAt)}
                  </Text>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="small"
                  variant={review.status === "pending" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReview(review.id, "pending")}
                >
                  Beklemede
                </Button>
                <Button
                  size="small"
                  variant={review.status === "published" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReview(review.id, "published")}
                >
                  Yayinla
                </Button>
                <Button
                  size="small"
                  variant={review.status === "rejected" ? "primary" : "secondary"}
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReview(review.id, "rejected")}
                >
                  Reddet
                </Button>
                <Button
                  size="small"
                  variant="secondary"
                  disabled={isLoading || isSaving}
                  onClick={() => void updateReview(review.id, review.status)}
                >
                  Yaniti kaydet
                </Button>
              </div>
            </div>
          ))}

          {!reviews.length ? (
            <Text className="text-ui-fg-subtle">Henuz kayitli yorum bulunmuyor.</Text>
          ) : null}
        </div>
      </Container>
    </div>
  )
}
