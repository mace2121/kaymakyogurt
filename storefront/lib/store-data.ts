import type { Category, Product } from "@/lib/types";

export const categories: Category[] = [
  {
    slug: "yogurt",
    name: "Yoğurt",
    eyebrow: "Fermente",
    description: "Katkısız, kıvamlı ve günlük dolum yoğurtlar.",
  },
  {
    slug: "peynir",
    name: "Peynir",
    eyebrow: "Kahvaltılık",
    description: "Kahvaltı masasını taşıyan tuz dengesi iyi peynir çeşitleri.",
  },
  {
    slug: "sut",
    name: "Süt",
    eyebrow: "Günlük",
    description: "Günlük tüketim için sade ve güven veren süt ürünleri.",
  },
  {
    slug: "yumurta",
    name: "Yumurta",
    eyebrow: "Günlük mutfak",
    description: "Kahvaltıdan mutfağa uzanan günlük yumurta seçkisi.",
  },
  {
    slug: "tereyagi",
    name: "Tereyağı",
    eyebrow: "Mutfak",
    description: "Pişirme ve servis için güçlü tereyağı çeşitleri.",
  },
  {
    slug: "torak",
    name: "Torak",
    eyebrow: "Yakında",
    description: "Torak koleksiyonu için kategori yüzeyi hazır. Ürünler yakında eklenecek.",
  },
  {
    slug: "kahvalti",
    name: "Kahvaltı",
    eyebrow: "Set",
    description: "Tek tıkla masa kurmaya uygun kutu ve setler.",
  },
];

export const productGroups = [
  {
    slug: "diger-urunler",
    title: "Diğer ürünler",
    description: "Kahvaltılık ve mutfak tarafındaki tamamlayıcı ürün grubu.",
    categorySlugs: ["kahvalti", "tereyagi", "torak"],
  },
];

export const products: Product[] = [
  {
    id: "prd_1",
    slug: "keci-yogurdu",
    name: "Keçi Yoğurdu",
    category: "Yoğurt",
    categorySlug: "yogurt",
    shortDescription: "Kıvamı yüksek, temiz bitişli günlük keçi yoğurdu.",
    description:
      "Kaşıkta dağılmayan yapı, dengeli ekşilik ve günlük dolum. Ana ürün sayfası için güçlü bir başlangıç ürünü.",
    price: 210,
    compareAtPrice: 245,
    rating: 4.9,
    reviewCount: 118,
    badge: "Çok Satan",
    image: "/products/yogurt.svg",
    gallery: ["/products/yogurt.svg", "/products/yogurt-alt.svg", "/products/kahvalti.svg"],
    highlights: ["Günlük üretim", "Cam kavanoz", "Aynı gün teslimat"],
    details: [
      { label: "Menşei", value: "Diyarbakır" },
      { label: "Teslimat", value: "Aynı gün, seçili bölgeler" },
      { label: "İçerik", value: "Keçi sütü, maya" },
      { label: "Stok Kodu", value: "YGT-104" },
    ],
  },
  {
    id: "prd_2",
    slug: "suzme-yogurt",
    name: "Süzme Yoğurt",
    category: "Yoğurt",
    categorySlug: "yogurt",
    shortDescription: "Kahvaltı ve meze tabağı için yoğun dokulu süzme yoğurt.",
    description:
      "Daha tok kıvam, dengeli asidite ve sofrada doğrudan servis edilebilecek sade bir süzme yoğurt seçeneği.",
    price: 195,
    rating: 4.8,
    reviewCount: 64,
    badge: "Günlük Dolum",
    image: "/products/yogurt-alt.svg",
    gallery: ["/products/yogurt-alt.svg", "/products/yogurt.svg", "/products/kahvalti.svg"],
    highlights: ["Yoğun kıvam", "Doğrudan servis", "Kahvaltılık"],
    details: [
      { label: "Menşei", value: "Çiftlik üretimi" },
      { label: "Ağırlık", value: "700 g" },
      { label: "Teslimat", value: "Soğuk zincir" },
      { label: "Stok Kodu", value: "YGT-118" },
    ],
  },
  {
    id: "prd_3",
    slug: "manda-yogurdu",
    name: "Manda Yoğurdu",
    category: "Yoğurt",
    categorySlug: "yogurt",
    shortDescription: "Daha tok aromalı ve kaşıkta iz bırakan manda yoğurdu.",
    description:
      "Yoğun süt karakteri ve güçlü gövde yapısıyla öne çıkan geleneksel manda yoğurdu.",
    price: 235,
    rating: 4.9,
    reviewCount: 41,
    image: "/products/yogurt.svg",
    gallery: ["/products/yogurt.svg", "/products/yogurt-alt.svg", "/products/kaymak.svg"],
    highlights: ["Tok aroma", "Güçlü kıvam", "Geleneksel reçete"],
    details: [
      { label: "Menşei", value: "Bölgesel üretim" },
      { label: "Ağırlık", value: "800 g" },
      { label: "Teslimat", value: "Soğuk araç" },
      { label: "Stok Kodu", value: "YGT-126" },
    ],
  },
  {
    id: "prd_4",
    slug: "ev-yogurdu",
    name: "Ev Yoğurdu",
    category: "Yoğurt",
    categorySlug: "yogurt",
    shortDescription: "Geleneksel yapıda, sofraya direkt çıkacak ev yoğurdu.",
    description:
      "Sade içerik, doğal mayalanma ve günlük kullanım için yumuşak bitişli bir ev yoğurdu alternatifi.",
    price: 175,
    compareAtPrice: 199,
    rating: 4.7,
    reviewCount: 27,
    image: "/products/yogurt-alt.svg",
    gallery: ["/products/yogurt-alt.svg", "/products/yogurt.svg", "/products/kahvalti.svg"],
    highlights: ["Doğal maya", "Sofraya hazır", "Günlük kullanım"],
    details: [
      { label: "Menşei", value: "Günlük üretim" },
      { label: "Ağırlık", value: "650 g" },
      { label: "Teslimat", value: "Soğuk paket" },
      { label: "Stok Kodu", value: "YGT-140" },
    ],
  },
  {
    id: "prd_5",
    slug: "ezine-peyniri",
    name: "Ezine Peyniri",
    category: "Peynir",
    categorySlug: "peynir",
    shortDescription: "Dengeli tuzlu, kahvaltıya uygun beyaz peynir.",
    description:
      "Liste sayfasında kart ritmini taşıyan, ürün detayında da teknik bilgi ve hikaye alanları bulunan klasik beyaz peynir.",
    price: 185,
    compareAtPrice: 205,
    rating: 4.7,
    reviewCount: 52,
    badge: "Favori",
    image: "/products/peynir.svg",
    gallery: ["/products/peynir.svg", "/products/peynir-alt.svg", "/products/kahvalti.svg"],
    highlights: ["Orta tuzluluk", "Kahvaltılık", "Paketli sevkiyat"],
    details: [
      { label: "Menşei", value: "Ezine tipi" },
      { label: "Ambalaj", value: "Vakum paket" },
      { label: "Ağırlık", value: "600 g" },
      { label: "Stok Kodu", value: "PYN-044" },
    ],
  },
  {
    id: "prd_6",
    slug: "lor-peyniri",
    name: "Lor Peyniri",
    category: "Peynir",
    categorySlug: "peynir",
    shortDescription: "Yumuşak yapılı, börek ve kahvaltı için ideal lor.",
    description:
      "Görsel düzeni destekleyen, detay sayfasında teknik satır bilgisi sunan hafif peynir seçeneği.",
    price: 145,
    rating: 4.5,
    reviewCount: 19,
    image: "/products/peynir-alt.svg",
    gallery: ["/products/peynir-alt.svg", "/products/peynir.svg", "/products/kahvalti.svg"],
    highlights: ["Hafif tat", "Böreklik", "Kahvaltılık"],
    details: [
      { label: "Doku", value: "Yumuşak" },
      { label: "Ağırlık", value: "450 g" },
      { label: "Teslimat", value: "Soğuk paket" },
      { label: "Stok Kodu", value: "PYN-078" },
    ],
  },
  {
    id: "prd_7",
    slug: "koy-peyniri",
    name: "Köy Peyniri",
    category: "Peynir",
    categorySlug: "peynir",
    shortDescription: "Daha dolgun tatlı, kesme sunuma uygun köy peyniri.",
    description:
      "Kahvaltı tabaklarında güçlü duran, daha tok aromalı geleneksel peynir çeşidi.",
    price: 198,
    rating: 4.8,
    reviewCount: 33,
    badge: "Yeni",
    image: "/products/peynir.svg",
    gallery: ["/products/peynir.svg", "/products/peynir-alt.svg", "/products/kaymak.svg"],
    highlights: ["Tok aroma", "Kesme sunum", "Geleneksel üretim"],
    details: [
      { label: "Menşei", value: "Köy üretimi" },
      { label: "Ağırlık", value: "550 g" },
      { label: "Ambalaj", value: "Vakumlu" },
      { label: "Stok Kodu", value: "PYN-102" },
    ],
  },
  {
    id: "prd_8",
    slug: "tulum-peyniri",
    name: "Tulum Peyniri",
    category: "Peynir",
    categorySlug: "peynir",
    shortDescription: "Daha belirgin aromalı, kahvaltıya güçlü karakter katan tulum.",
    description:
      "Tok aroması ve ufalanan yapısıyla kahvaltı, salata ve sıcak tabaklarda rahat kullanılan peynir.",
    price: 225,
    compareAtPrice: 249,
    rating: 4.8,
    reviewCount: 29,
    image: "/products/peynir-alt.svg",
    gallery: ["/products/peynir-alt.svg", "/products/peynir.svg", "/products/kahvalti.svg"],
    highlights: ["Belirgin aroma", "Ufalanan yapı", "Güçlü kahvaltılık"],
    details: [
      { label: "Menşei", value: "Yayla üretimi" },
      { label: "Ağırlık", value: "500 g" },
      { label: "Teslimat", value: "Soğuk sevkiyat" },
      { label: "Stok Kodu", value: "PYN-118" },
    ],
  },
  {
    id: "prd_9",
    slug: "gunluk-sut",
    name: "Günlük Süt",
    category: "Süt",
    categorySlug: "sut",
    shortDescription: "Taze dolum, sade ambalaj ve güven veren süt ürünü.",
    description:
      "Kategori, liste ve checkout akışlarında tekrar kullanılan temel ürün kartı için güçlü bir örnek.",
    price: 95,
    rating: 4.6,
    reviewCount: 37,
    image: "/products/sut.svg",
    gallery: ["/products/sut.svg", "/products/sut-alt.svg", "/products/kahvalti.svg"],
    highlights: ["Günlük dolum", "Soğuk teslimat", "Minimal ambalaj"],
    details: [
      { label: "Menşei", value: "Günlük çiftlik sütü" },
      { label: "Hacim", value: "1 L" },
      { label: "Teslimat", value: "Soğuk araç" },
      { label: "Stok Kodu", value: "SUT-019" },
    ],
  },
  {
    id: "prd_10",
    slug: "cam-sise-sut",
    name: "Cam Şişe Süt",
    category: "Süt",
    categorySlug: "sut",
    shortDescription: "Günlük dolum ve cam şişe sunumuyla daha sade süt seçeneği.",
    description:
      "Ev teslimatına uygun, görsel vitrinde temiz duran ve günlük kullanım için hazırlanan cam şişe süt.",
    price: 110,
    compareAtPrice: 125,
    rating: 4.7,
    reviewCount: 21,
    badge: "Cam Şişe",
    image: "/products/sut-alt.svg",
    gallery: ["/products/sut-alt.svg", "/products/sut.svg", "/products/kahvalti.svg"],
    highlights: ["Cam şişe", "Günlük dolum", "Soğuk zincir"],
    details: [
      { label: "Menşei", value: "Çiftlik dolumu" },
      { label: "Hacim", value: "1 L" },
      { label: "Teslimat", value: "Soğuk araç" },
      { label: "Stok Kodu", value: "SUT-026" },
    ],
  },
  {
    id: "prd_11",
    slug: "manda-sutu",
    name: "Manda Sütü",
    category: "Süt",
    categorySlug: "sut",
    shortDescription: "Daha tok içimli ve yağ oranı yüksek manda sütü.",
    description:
      "Kaymak ve yoğurt üretimine de uygun, tok karakterli süt alternatifi.",
    price: 145,
    rating: 4.8,
    reviewCount: 16,
    image: "/products/sut.svg",
    gallery: ["/products/sut.svg", "/products/sut-alt.svg", "/products/kaymak.svg"],
    highlights: ["Tok içim", "Yüksek yağ oranı", "Soğuk zincir"],
    details: [
      { label: "Menşei", value: "Bölgesel üretim" },
      { label: "Hacim", value: "1 L" },
      { label: "Teslimat", value: "Soğuk paket" },
      { label: "Stok Kodu", value: "SUT-034" },
    ],
  },
  {
    id: "prd_12",
    slug: "pastorize-sut",
    name: "Pastörize Süt",
    category: "Süt",
    categorySlug: "sut",
    shortDescription: "Günlük mutfak için güven veren pastörize süt.",
    description:
      "Daha uzun kullanım aralığı sunan, sade etiketli ve günlük mutfağa uygun temel süt ürünü.",
    price: 89,
    compareAtPrice: 99,
    rating: 4.5,
    reviewCount: 14,
    image: "/products/sut-alt.svg",
    gallery: ["/products/sut-alt.svg", "/products/sut.svg", "/products/kahvalti.svg"],
    highlights: ["Mutfak temeli", "Günlük kullanım", "Sade ambalaj"],
    details: [
      { label: "Menşei", value: "Günlük dolum" },
      { label: "Hacim", value: "1 L" },
      { label: "Teslimat", value: "Soğuk sevkiyat" },
      { label: "Stok Kodu", value: "SUT-041" },
    ],
  },
  {
    id: "prd_13",
    slug: "yumurta-paketi",
    name: "Yumurta Paketi",
    category: "Yumurta",
    categorySlug: "yumurta",
    shortDescription: "Günlük mutfak için seçilmiş 15'li yumurta kolisi.",
    description:
      "Header'daki sepet butonu ve checkout özeti içinde en sık görülecek temel ürünlerden biri olarak hazırlandı.",
    price: 135,
    rating: 4.8,
    reviewCount: 44,
    image: "/products/yumurta.svg",
    gallery: ["/products/yumurta.svg", "/products/kahvalti.svg", "/products/sut.svg"],
    highlights: ["15'li koli", "Kırılma korumalı", "Hızlı sevk"],
    details: [
      { label: "Adet", value: "15" },
      { label: "Teslimat", value: "Koruyucu kutu" },
      { label: "Kullanım", value: "Kahvaltı ve mutfak" },
      { label: "Stok Kodu", value: "KHV-510" },
    ],
  },
  {
    id: "prd_14",
    slug: "gezen-tavuk-yumurtasi",
    name: "Gezen Tavuk Yumurtası",
    category: "Yumurta",
    categorySlug: "yumurta",
    shortDescription: "Serbest gezen tavuklardan günlük seçilen yumurta kolisi.",
    description:
      "Kahvaltı tabağından mutfak kullanımına kadar rahat taşıyan günlük yumurta grubu.",
    price: 160,
    compareAtPrice: 178,
    rating: 4.9,
    reviewCount: 32,
    badge: "Doğal Seçki",
    image: "/products/yumurta.svg",
    gallery: ["/products/yumurta.svg", "/products/sut.svg", "/products/kahvalti.svg"],
    highlights: ["Serbest gezen", "Günlük seçim", "Koruyucu koli"],
    details: [
      { label: "Adet", value: "15" },
      { label: "Teslimat", value: "Koruyucu kutu" },
      { label: "Kullanım", value: "Kahvaltılık" },
      { label: "Stok Kodu", value: "YMR-214" },
    ],
  },
  {
    id: "prd_15",
    slug: "koy-yumurtasi",
    name: "Köy Yumurtası",
    category: "Yumurta",
    categorySlug: "yumurta",
    shortDescription: "Mutfakta günlük kullanım için seçilen köy yumurtası.",
    description:
      "Daha belirgin sarı tonu ve kahvaltıda tok görünümüyle öne çıkan klasik yumurta seçeneği.",
    price: 148,
    rating: 4.7,
    reviewCount: 24,
    image: "/products/yumurta.svg",
    gallery: ["/products/yumurta.svg", "/products/kahvalti.svg", "/products/sut.svg"],
    highlights: ["Köy üretimi", "Tok görünüm", "Mutfak temeli"],
    details: [
      { label: "Adet", value: "12" },
      { label: "Teslimat", value: "Koruyucu kutu" },
      { label: "Kullanım", value: "Kahvaltı ve mutfak" },
      { label: "Stok Kodu", value: "YMR-226" },
    ],
  },
  {
    id: "prd_16",
    slug: "organik-yumurta",
    name: "Organik Yumurta",
    category: "Yumurta",
    categorySlug: "yumurta",
    shortDescription: "Sertifikalı üretimden gelen organik yumurta seçkisi.",
    description:
      "Temiz etiket ve güven veren üretim çizgisiyle kahvaltı ve günlük tüketim için öne çıkar.",
    price: 172,
    rating: 4.8,
    reviewCount: 18,
    image: "/products/yumurta.svg",
    gallery: ["/products/yumurta.svg", "/products/kahvalti.svg", "/products/sut.svg"],
    highlights: ["Organik üretim", "Temiz etiket", "Kahvaltılık"],
    details: [
      { label: "Adet", value: "10" },
      { label: "Teslimat", value: "Koruyucu koli" },
      { label: "Kullanım", value: "Günlük tüketim" },
      { label: "Stok Kodu", value: "YMR-241" },
    ],
  },
  {
    id: "prd_17",
    slug: "manda-kaymagi",
    name: "Manda Kaymağı",
    category: "Kahvaltı",
    categorySlug: "kahvalti",
    shortDescription: "Yoğun dokulu ve kahvaltı tabaklarına yakışan kaymak.",
    description:
      "Öne çıkan puanlama alanı ve sepet etkileşimi ile e-ticaret başlangıcı için ideal bir detay ürünü.",
    price: 325,
    rating: 4.8,
    reviewCount: 74,
    badge: "Yeni Seri",
    image: "/products/kaymak.svg",
    gallery: ["/products/kaymak.svg", "/products/kahvalti.svg", "/products/yogurt.svg"],
    highlights: ["Yüksek süt yağı", "Kahvaltı setleriyle uyumlu", "Soğuk zincir"],
    details: [
      { label: "Menşei", value: "Bölgesel üretim" },
      { label: "Teslimat", value: "Soğuk zincir" },
      { label: "Porsiyon", value: "350 g" },
      { label: "Stok Kodu", value: "KYM-201" },
    ],
  },
  {
    id: "prd_18",
    slug: "kahvalti-kutusu",
    name: "Kahvaltı Kutusu",
    category: "Kahvaltı",
    categorySlug: "kahvalti",
    shortDescription: "Yoğurt, peynir, tereyağı ve sürpriz eşlikçiler içeren set.",
    description:
      "Birden fazla parçayı tek ürün gibi sunan set ürünü. Ana sayfa kampanya blokları için de uygun.",
    price: 620,
    compareAtPrice: 690,
    rating: 5,
    reviewCount: 26,
    badge: "Set Ürün",
    image: "/products/kahvalti.svg",
    gallery: ["/products/kahvalti.svg", "/products/kaymak.svg", "/products/peynir.svg"],
    highlights: ["4-5 kişilik", "Hafta sonu seçkisi", "Hediye notu eklenebilir"],
    details: [
      { label: "İçerik", value: "Peynir, kaymak, yoğurt, tereyağı" },
      { label: "Teslimat", value: "Kutulu servis" },
      { label: "Porsiyon", value: "4-5 kişi" },
      { label: "Stok Kodu", value: "SET-812" },
    ],
  },
  {
    id: "prd_19",
    slug: "bal-kaymak-tabagi",
    name: "Bal Kaymak Tabağı",
    category: "Kahvaltı",
    categorySlug: "kahvalti",
    shortDescription: "Tek servislik, sofraya direkt çıkacak bal ve kaymak eşleşmesi.",
    description:
      "Kahvaltı vitrini içinde tamamlayıcı ürün olarak öne çıkan pratik ürün.",
    price: 255,
    rating: 4.7,
    reviewCount: 18,
    image: "/products/kaymak.svg",
    gallery: ["/products/kaymak.svg", "/products/kahvalti.svg", "/products/yogurt.svg"],
    highlights: ["Tek servis", "Hazır sunum", "Kahvaltı tamamlayıcı"],
    details: [
      { label: "İçerik", value: "Bal ve kaymak" },
      { label: "Teslimat", value: "Soğuk paket" },
      { label: "Porsiyon", value: "2 kişilik" },
      { label: "Stok Kodu", value: "KHV-228" },
    ],
  },
  {
    id: "prd_20",
    slug: "koy-tereyagi",
    name: "Köy Tereyağı",
    category: "Tereyağı",
    categorySlug: "tereyagi",
    shortDescription: "Tavada net koku veren, pişirmeye güçlü tereyağı.",
    description:
      "Sepete ekleme akışını ve fiyat katmanını öne çıkaran sade ama dolu bir ürün detay kurgusu için tasarlandı.",
    price: 270,
    rating: 4.9,
    reviewCount: 88,
    badge: "Şef Seçimi",
    image: "/products/tereyagi.svg",
    gallery: ["/products/tereyagi.svg", "/products/tereyagi-alt.svg", "/products/kahvalti.svg"],
    highlights: ["Yemeklik", "Kahvaltılık", "Yoğun aroma"],
    details: [
      { label: "Menşei", value: "Köy üretimi" },
      { label: "Kullanım", value: "Pişirme ve servis" },
      { label: "Ağırlık", value: "500 g" },
      { label: "Stok Kodu", value: "TRY-320" },
    ],
  },
];

export function getFeaturedProducts() {
  return products.slice(0, 4);
}

export function getBestSellerProducts() {
  return products.filter((product) => product.badge).slice(0, 4);
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getProductGroupBySlug(slug: string) {
  return productGroups.find((group) => group.slug === slug);
}

export function getProductsByCategory(slug: string) {
  return products.filter((product) => product.categorySlug === slug);
}

export function getProductsByCategorySlugs(categorySlugs: string[]) {
  return products.filter((product) => categorySlugs.includes(product.categorySlug));
}

export function getRelatedProducts(slug: string, categorySlug: string) {
  return products
    .filter((product) => product.categorySlug === categorySlug && product.slug !== slug)
    .slice(0, 4);
}
