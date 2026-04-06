import { getMedusaBackendUrl, hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaNewsArticleResponse,
  StorefrontNewsArticle,
  StorefrontNewsArticleSection,
} from "@/lib/medusa/types";
import { resolveManagedImageSource } from "@/lib/utils";

const DEFAULT_NEWS_ARTICLES: StorefrontNewsArticle[] = [
  {
    slug: "ilkbahar-sevk-plani-guncellendi",
    category: "Operasyon",
    title: "İlkbahar sevk planı güncellendi",
    excerpt:
      "Diyarbakır içi aynı gün teslimat akışında saat aralıkları sadeleştirildi ve günlük üretim planı yeniden düzenlendi.",
    publishedAt: "2026-04-01",
    author: "Kaymak Yoğurt Ekibi",
    readTime: "3 dk",
    featuredImage: {
      src: "/products/yogurt.svg",
      alt: "İlkbahar sevk planı",
      width: 1200,
      height: 760,
    },
    sections: [
      {
        title: "Teslimat pencereleri sadeleşti",
        paragraphs: [
          "Yoğun sipariş saatlerinde operasyonu daha öngörülebilir hale getirmek için teslimat pencereleri iki ana blok altında toplandı.",
          "Bu düzenleme sayesinde hem müşteri tarafındaki bekleme süresi daha net görülebiliyor hem de günlük rota planı daha tutarlı ilerliyor.",
        ],
      },
      {
        title: "Üretim ve paketleme eş zamanlı ilerleyecek",
        paragraphs: [
          "Yoğurt, süt ve peynir grubunda sabah dolumu ile paketleme ekibi arasındaki geçiş yeniden tasarlandı.",
        ],
        bullets: [
          "Öncelik aynı gün teslim edilecek siparişlerde olacak.",
          "Soğuk zincir ürünleri rota çıkışından hemen önce hazırlanacak.",
          "Özellikle kahvaltılık setlerde paket bütünlüğü için ek kontrol uygulanacak.",
        ],
      },
      {
        title: "Müşteriye ne yansıyacak",
        paragraphs: [
          "Sipariş ekranında görünen teslimat bilgilendirmeleri bu yeni akışa göre güncellenecek.",
          "Destek taleplerinde sipariş numarası paylaşılması hâlinde ekip daha hızlı aksiyon alabilecek.",
        ],
      },
    ],
  },
  {
    slug: "peynir-grubuna-yeni-urunler-eklendi",
    category: "Ürün",
    title: "Peynir grubuna yeni ürünler eklendi",
    excerpt:
      "Kahvaltı ve mutfak kullanımına uygun yeni peynir seçenekleri vitrine eklendi; ürün detay sayfaları da buna göre güncellendi.",
    publishedAt: "2026-03-27",
    author: "Kaymak Yoğurt Ekibi",
    readTime: "4 dk",
    featuredImage: {
      src: "/products/peynir.svg",
      alt: "Yeni peynir ürünleri",
      width: 1200,
      height: 760,
    },
    sections: [
      {
        title: "Yeni ürün seçkisi",
        paragraphs: [
          "Yeni peynir grubunda sabah kahvaltısına ve sıcak mutfak kullanımına uygun daha dengeli bir çeşitlilik hedeflendi.",
        ],
        bullets: [
          "Daha yoğun aromalı seçenekler",
          "Daha yumuşak dokuya sahip günlük ürünler",
          "İndirimli vitrin kullanımına uygun kampanyalı girişler",
        ],
      },
      {
        title: "Vitrin düzeni yeniden kurgulandı",
        paragraphs: [
          "Ana sayfa ve kategori yüzeylerinde peynir ürünleri artık daha net gruplar halinde gösteriliyor.",
          "Öne çıkan ürün kartlarında indirimli fiyat, kampanya rozeti ve hızlı sepete ekleme alanı korunuyor.",
        ],
      },
    ],
  },
  {
    slug: "kurumsal-icerik-alani-yayinlandi",
    category: "Kurumsal",
    title: "Kurumsal içerik alanı yayına alındı",
    excerpt:
      "Hakkımızda, sözleşmeler, SSS ve iade bilgileri gibi içerik sayfaları yeni düzenle canlıya geçti.",
    publishedAt: "2026-03-21",
    author: "Kaymak Yoğurt Ekibi",
    readTime: "3 dk",
    featuredImage: {
      src: "/products/kahvalti.svg",
      alt: "Kurumsal içerik alanı",
      width: 1200,
      height: 760,
    },
    sections: [
      {
        title: "Tek tip içerik dili",
        paragraphs: [
          "Kurumsal sayfalarda daha okunabilir bir tipografi ve düzenli blok yapısı tercih edildi.",
          "İçerikler hem kullanıcı deneyimini destekleyecek hem de ileride Medusa panelden düzenlenebilecek biçimde ayrıştırıldı.",
        ],
      },
      {
        title: "Neler değişti",
        bullets: [
          "Yan menü ile alt sayfalar arasında daha net geçiş",
          "Yasal içeriklerde sade blok yapısı",
          "İletişim sayfasında form odaklı düzen",
        ],
      },
    ],
  },
  {
    slug: "sut-kategorisinde-cam-sise-vurgusu",
    category: "Ürün",
    title: "Süt kategorisinde cam şişe vurgusu",
    excerpt:
      "Süt kategorisindeki ürün kartları ve detay yüzeyleri cam şişe seçkisini daha net öne çıkaracak şekilde güncellendi.",
    publishedAt: "2026-03-16",
    author: "Kaymak Yoğurt Ekibi",
    readTime: "2 dk",
    featuredImage: {
      src: "/products/sut-alt.svg",
      alt: "Cam şişe süt seçkisi",
      width: 1200,
      height: 760,
    },
    sections: [
      {
        title: "Kategori içinde net ayrım",
        paragraphs: [
          "Cam şişe ve günlük dolum ürünleri artık hem liste sayfasında hem de ana sayfa bloklarında daha görünür hale geldi.",
        ],
      },
      {
        title: "Detay sayfası güncellemesi",
        paragraphs: [
          "Ürün başlığı, fiyat alanı ve satın alma paneli daha sıkı bir ölçeğe getirildi.",
        ],
      },
    ],
  },
  {
    slug: "hafta-sonu-kahvalti-setleri-yenilendi",
    category: "Kampanya",
    title: "Hafta sonu kahvaltı setleri yenilendi",
    excerpt:
      "Kahvaltı setlerinde içerik dağılımı ve sunum dili güncellendi; vitrin bloklarında daha sade bir yapı benimsendi.",
    publishedAt: "2026-03-10",
    author: "Kaymak Yoğurt Ekibi",
    readTime: "3 dk",
    featuredImage: {
      src: "/products/kaymak.svg",
      alt: "Hafta sonu kahvaltı setleri",
      width: 1200,
      height: 760,
    },
    sections: [
      {
        title: "Set içeriği yeniden dengelendi",
        paragraphs: [
          "Kaymak, peynir, yoğurt ve tereyağı dağılımı daha net tüketim senaryolarına göre revize edildi.",
        ],
      },
      {
        title: "Vitrin kullanım notu",
        bullets: [
          "Kampanya dönemi boyunca ana sayfada öne çıkacak",
          "Kategori bloklarında ilgili ürün gruplarıyla birlikte listelenecek",
          "Detay sayfasında teslimat notu sabit olarak gösterilecek",
        ],
      },
    ],
  },
  {
    slug: "paketleme-standardi-guclendirildi",
    category: "Operasyon",
    title: "Paketleme standardı güçlendirildi",
    excerpt:
      "Soğuk zincir ürünlerinde paketleme sırası ve kutu içi denge noktaları yeniden tanımlandı.",
    publishedAt: "2026-03-04",
    author: "Kaymak Yoğurt Ekibi",
    readTime: "2 dk",
    featuredImage: {
      src: "/products/tereyagi.svg",
      alt: "Paketleme standardı",
      width: 1200,
      height: 760,
    },
    sections: [
      {
        title: "Neden güncelleme yapıldı",
        paragraphs: [
          "Yoğurt, süt ve tereyağı gibi hassas ürünlerde taşınma anındaki dengeyi korumak için paketleme standardı gözden geçirildi.",
        ],
      },
      {
        title: "Yeni kontrol başlıkları",
        bullets: [
          "Kutu içi ürün yerleşimi",
          "Teslimat öncesi son sıcaklık kontrolü",
          "Hasar riskine göre rota içi ayrım",
        ],
      },
    ],
  },
];

const MEDUSA_NEWS_PATH = process.env.MEDUSA_NEWS_PATH ?? "/store/storefront/news";

const FALLBACK_FEATURED_IMAGE = {
  src: "/products/kahvalti.svg",
  alt: "Kaymak Yoğurt haber görseli",
  width: 1200,
  height: 760,
} as const;

function sortNewsArticles(items: StorefrontNewsArticle[]) {
  return [...items].sort(
    (left, right) => new Date(right.publishedAt).getTime() - new Date(left.publishedAt).getTime(),
  );
}

function normalizeImage(
  image: MedusaNewsArticleResponse["featuredImage"],
  fallback: StorefrontNewsArticle["featuredImage"],
) {
  if (!image?.src || !image.alt) {
    return fallback;
  }

  return {
    src: resolveManagedImageSource(image.src, getMedusaBackendUrl()),
    alt: image.alt,
    width: image.width ?? fallback.width,
    height: image.height ?? fallback.height,
  };
}

function normalizeSections(
  sections: MedusaNewsArticleResponse["sections"],
  fallback: StorefrontNewsArticleSection[],
) {
  if (!sections?.length) {
    return fallback;
  }

  const normalized = sections
    .filter((section): section is NonNullable<typeof section> => Boolean(section.title))
    .map((section) => ({
      title: section.title!,
      paragraphs: section.paragraphs?.filter(Boolean),
      bullets: section.bullets?.filter(Boolean),
      note: section.note,
    }));

  return normalized.length > 0 ? normalized : fallback;
}

function normalizeArticle(
  slug: string,
  response: MedusaNewsArticleResponse | null,
): StorefrontNewsArticle | undefined {
  const fallback = DEFAULT_NEWS_ARTICLES.find((article) => article.slug === slug);

  if (!fallback && !response) {
    return undefined;
  }

  if (!response) {
    return fallback;
  }

  return {
    slug,
    category: response.category ?? fallback?.category ?? "Kurumsal",
    title: response.title ?? fallback?.title ?? "Kaymak Yoğurt haberi",
    excerpt: response.excerpt ?? fallback?.excerpt ?? "",
    publishedAt: response.publishedAt ?? fallback?.publishedAt ?? new Date().toISOString(),
    author: response.author ?? fallback?.author ?? "Kaymak Yoğurt Ekibi",
    readTime: response.readTime ?? fallback?.readTime ?? "3 dk",
    featuredImage: normalizeImage(
      response.featuredImage,
      fallback?.featuredImage ?? FALLBACK_FEATURED_IMAGE,
    ),
    sections: normalizeSections(response.sections, fallback?.sections ?? []),
  };
}

function normalizeArticleList(response: MedusaNewsArticleResponse[] | null) {
  if (!response?.length) {
    return [];
  }

  const normalized = response
    .filter((article): article is NonNullable<typeof article> => Boolean(article?.slug))
    .map((article) => normalizeArticle(article.slug!, article))
    .filter((article): article is StorefrontNewsArticle => Boolean(article));

  return normalized.length > 0 ? sortNewsArticles(normalized) : [];
}

export async function getStorefrontNewsArticles() {
  if (!hasMedusaBackend()) {
    return sortNewsArticles(DEFAULT_NEWS_ARTICLES);
  }

  const response = await medusaFetch<MedusaNewsArticleResponse[]>(MEDUSA_NEWS_PATH, {
    cache: "no-store",
  });

  return normalizeArticleList(response);
}

export async function getStorefrontNewsArticle(slug: string) {
  if (!hasMedusaBackend()) {
    return DEFAULT_NEWS_ARTICLES.find((article) => article.slug === slug);
  }

  const response = await medusaFetch<MedusaNewsArticleResponse>(`${MEDUSA_NEWS_PATH}/${slug}`, {
    cache: "no-store",
  });

  if (!response) {
    return undefined;
  }

  return normalizeArticle(slug, response);
}

export async function getRecentStorefrontNews(limit: number, excludeSlug: string) {
  const articles = await getStorefrontNewsArticles();

  return articles.filter((article) => article.slug !== excludeSlug).slice(0, limit);
}
