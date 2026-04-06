"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { LogIn, MessageSquareMore, ShieldCheck, Star } from "lucide-react";

import { buttonStyles, Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  StorefrontProductReview,
  StorefrontProductReviewSession,
  StorefrontProductReviewSummary,
} from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type TabId = "description" | "details" | "shipping" | "reviews";

type ProductTabsProps = {
  productName: string;
  productSlug: string;
  description: string;
  details: Array<{ label: string; value: string }>;
  reviews: StorefrontProductReview[];
  reviewSummary: StorefrontProductReviewSummary;
  reviewSession: StorefrontProductReviewSession;
};

type SubmitFeedback = {
  tone: "success" | "error";
  message: string;
};

function formatReviewDate(date: string) {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return date;
  }
}

export function ProductTabs({
  productName,
  productSlug,
  description,
  details,
  reviews,
  reviewSummary,
  reviewSession,
}: ProductTabsProps) {
  const [tab, setTab] = useState<TabId>("description");
  const [draftRating, setDraftRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<SubmitFeedback | null>(null);

  const reviewDistribution = [...reviewSummary.distribution].sort((left, right) => right.rating - left.rating);
  const highestDistributionCount = Math.max(1, ...reviewDistribution.map((item) => item.count));
  const loginHref =
    reviewSession.loginHref ||
    `/giris?returnTo=${encodeURIComponent(`/urun/${productSlug}#yorumlar`)}`;

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#yorumlar") {
      setTab("reviews");
    }
  }, []);

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draftBody.trim()) {
      setSubmitFeedback({
        tone: "error",
        message: "Yorum alanını doldurman gerekiyor.",
      });

      return;
    }

    setIsSubmitting(true);
    setSubmitFeedback(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productSlug,
          rating: draftRating,
          title: draftTitle.trim() || undefined,
          body: draftBody.trim(),
        }),
      });

      const result = (await response.json().catch(() => null)) as
        | { message?: string; mode?: string }
        | null;

      if (!response.ok || result?.mode === "setup") {
        setSubmitFeedback({
          tone: "error",
          message:
            result?.message ??
            "Yorum sistemi Medusa tarafında açıldığında gönderim aktif olacak.",
        });

        return;
      }

      setDraftRating(5);
      setDraftTitle("");
      setDraftBody("");
      setSubmitFeedback({
        tone: "success",
        message:
          result?.message ??
          "Yorumun alındı. Yayınlanmadan önce yönetici onayından geçebilir.",
      });
    } catch {
      setSubmitFeedback({
        tone: "error",
        message: "Yorum gönderilirken bir sorun oluştu. Lütfen tekrar dene.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-background p-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "description", label: "Açıklama" },
          { id: "details", label: "Detaylar" },
          { id: "shipping", label: "Teslimat" },
          { id: "reviews", label: "Yorum yap" },
        ].map((item) => (
          <button
            key={item.id}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-medium transition",
              tab === item.id ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
            )}
            onClick={() => {
              setTab(item.id as TabId);

              if (typeof window !== "undefined") {
                if (item.id === "reviews") {
                  window.history.replaceState(null, "", "#yorumlar");
                } else if (window.location.hash === "#yorumlar") {
                  window.history.replaceState(
                    null,
                    "",
                    `${window.location.pathname}${window.location.search}`,
                  );
                }
              }
            }}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "description" ? (
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{description}</p>
        ) : null}

        {tab === "details" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {details.map((detail) => (
              <div key={detail.label} className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {detail.label}
                </p>
                <p className="mt-2 font-medium">{detail.value}</p>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "shipping" ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Teslimat</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Diyarbakır içi siparişlerde aynı gün teslimat planı öncelikli çalışır.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Soğuk zincir
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Süt ürünleri sevkiyat boyunca koruyucu paketleme ve kontrollü akışla hazırlanır.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Destek</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Sipariş sonrası destek ve teslimat notları için iletişim kanalları hazırdır.
              </p>
            </div>
          </div>
        ) : null}

        {tab === "reviews" ? (
          <div id="yorumlar" className="space-y-6 scroll-mt-28">
            <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Müşteri değerlendirmeleri
                </p>
                <div className="mt-4 flex items-end gap-4">
                  <strong className="font-serif text-5xl font-semibold leading-none">
                    {reviewSummary.averageRating.toFixed(1)}
                  </strong>
                  <div className="space-y-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }, (_, index) => {
                        const score = index + 1;
                        const isFilled = reviewSummary.averageRating >= score - 0.25;

                        return (
                          <Star
                            key={score}
                            className={cn(
                              "size-4",
                              isFilled
                                ? "fill-amber-500 text-amber-500"
                                : "text-muted-foreground/30",
                            )}
                          />
                        );
                      })}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {reviewSummary.reviewCount > 0
                        ? `${reviewSummary.reviewCount} yorum ve değerlendirme`
                        : `${productName} için ilk yorumu sen bırak`}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  {reviewDistribution.map((item) => (
                    <div
                      key={item.rating}
                      className="grid grid-cols-[44px_1fr_40px] items-center gap-3"
                    >
                      <span className="text-sm font-medium">{item.rating} yıldız</span>
                      <div className="h-2 overflow-hidden rounded-xl bg-background">
                        <div
                          className="h-full rounded-xl bg-foreground transition-[width]"
                          style={{ width: `${(item.count / highestDistributionCount) * 100}%` }}
                        />
                      </div>
                      <span className="text-right text-sm text-muted-foreground">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {reviewSession.isAuthenticated ? (
                <form
                  className="rounded-xl border border-border bg-card p-5"
                  onSubmit={handleReviewSubmit}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Değerlendir
                  </p>
                  <h3 className="mt-3 font-serif text-3xl font-semibold leading-none">
                    Deneyimini paylaş
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                    Puanını ver, kısa bir başlık ekle ve ürün deneyimini yaz. Gönderilen yorumlar
                    yönetici ekranından takip edilip gerekirse yanıtlanabilir.
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1;
                      const isActive = value <= (hoveredRating || draftRating);

                      return (
                        <button
                          key={value}
                          className="rounded-xl p-2 text-muted-foreground transition hover:bg-background"
                          onClick={() => setDraftRating(value)}
                          onMouseEnter={() => setHoveredRating(value)}
                          onMouseLeave={() => setHoveredRating(0)}
                          type="button"
                        >
                          <Star
                            className={cn(
                              "size-5",
                              isActive
                                ? "fill-amber-500 text-amber-500"
                                : "text-muted-foreground/30",
                            )}
                          />
                        </button>
                      );
                    })}
                    <span className="text-sm text-muted-foreground">{draftRating}/5</span>
                  </div>

                  <div className="mt-5 grid gap-3">
                    <Input
                      onChange={(event) => setDraftTitle(event.target.value)}
                      placeholder="Başlık ekle"
                      value={draftTitle}
                    />
                    <Textarea
                      onChange={(event) => setDraftBody(event.target.value)}
                      placeholder={`${productName} için deneyimini yaz`}
                      value={draftBody}
                    />
                  </div>

                  {submitFeedback ? (
                    <p
                      className={cn(
                        "mt-4 text-sm",
                        submitFeedback.tone === "success"
                          ? "text-emerald-600"
                          : "text-rose-600",
                      )}
                    >
                      {submitFeedback.message}
                    </p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">
                      {reviewSession.customerName
                        ? `${reviewSession.customerName} hesabıyla gönderilecek.`
                        : "Yorumun gönderildikten sonra onaya düşebilir."}
                    </p>
                    <Button disabled={isSubmitting} type="submit">
                      {isSubmitting ? "Gönderiliyor..." : "Yorumu gönder"}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-card p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Giriş gerekli
                  </p>
                  <h3 className="mt-3 font-serif text-3xl font-semibold leading-none">
                    Yorum bırakmak için giriş yap
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                    Ürüne yıldız verip yorum paylaşmak için müşteri hesabınla giriş yapman
                    gerekiyor. Giriş sonrası bu alan otomatik olarak yorum formuna dönüşecek.
                  </p>
                  <Link
                    className={buttonStyles({
                      className: "mt-5 w-full sm:w-auto",
                    })}
                    href={loginHref}
                  >
                    <LogIn className="size-4" />
                    Giriş yap
                  </Link>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-border bg-card p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">{review.author}</p>
                          {review.verifiedPurchase ? (
                            <span className="inline-flex items-center gap-1 rounded-xl bg-background px-2 py-1 text-xs font-medium text-muted-foreground">
                              <ShieldCheck className="size-3.5" />
                              Doğrulanmış alışveriş
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-2 flex items-center gap-1">
                          {Array.from({ length: 5 }, (_, index) => {
                            const value = index + 1;

                            return (
                              <Star
                                key={value}
                                className={cn(
                                  "size-4",
                                  review.rating >= value
                                    ? "fill-amber-500 text-amber-500"
                                    : "text-muted-foreground/30",
                                )}
                              />
                            );
                          })}
                        </div>
                      </div>
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        {formatReviewDate(review.createdAt)}
                      </p>
                    </div>

                    {review.title ? (
                      <p className="mt-4 font-serif text-2xl font-semibold leading-none">
                        {review.title}
                      </p>
                    ) : null}

                    <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
                      {review.body}
                    </p>

                    {review.reply ? (
                      <div className="mt-4 rounded-xl border border-border bg-background p-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                          <MessageSquareMore className="size-4" />
                          {review.reply.author}
                        </div>
                        <p className="mt-2 text-sm leading-7 text-muted-foreground">
                          {review.reply.body}
                        </p>
                        <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                          {formatReviewDate(review.reply.createdAt)}
                        </p>
                      </div>
                    ) : null}
                  </article>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-card p-5 text-sm leading-7 text-muted-foreground">
                  Henüz yayınlanmış bir değerlendirme bulunmuyor. İlk yorumu bırakan kişi sen
                  olabilirsin.
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
