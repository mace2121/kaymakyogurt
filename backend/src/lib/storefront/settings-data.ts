export const storefrontHeaderSettings = {
  topAnnouncement: "Köyden sofranıza uzanan doğal tatlar.",
  supportLine: "Destek hattı: 0505 811 08 21",
  navigation: [
    { href: "/kategori/yogurt", label: "Yoğurt" },
    { href: "/kategori/peynir", label: "Peynir" },
    { href: "/kategori/sut", label: "Süt" },
    { href: "/kategori/yumurta", label: "Yumurta" },
    { href: "/kategori/tereyagi", label: "Tereyağı" },
    { href: "/kategori/torak", label: "Torak" },
  ],
  accountMenu: [
    { href: "/hesabim", label: "Hesabım", icon: "user" },
    { href: "/hesabim/siparisler", label: "Siparişlerim", icon: "package" },
    { href: "/hesabim/odeme-yontemleri", label: "Ödeme yöntemleri", icon: "credit-card" },
    { href: "/hesabim/adresler", label: "Adreslerim", icon: "map-pin" },
    { href: "/hesabim/cikis", label: "Çıkış yap", icon: "log-out" },
  ],
  mobileBottomNav: [
    { href: "/", label: "Ana Sayfa", icon: "house", action: "link" },
    { href: "/urunler", label: "Ürünler", icon: "layout-grid", action: "link" },
    { href: "/hesabim", label: "Hesabım", icon: "user", action: "link" },
    { label: "Sepet", icon: "shopping-bag", action: "cart" },
  ],
}

export const storefrontFooterSettings = {
  description:
    "Doğal üretim anlayışımızla, bu toprakların gerçek lezzetini sofralarınıza taşıyoruz.",
  columns: [
    {
      title: "Alışveriş bilgileri",
      links: [
        { href: "/hesabim", label: "Hesabım" },
        { href: "/hesabim/siparisler", label: "Sipariş Takibi" },
        { href: "/hesabim/iade-taleplerim", label: "İade Taleplerim" },
        { href: "/hesabim/odeme-yontemleri", label: "Ödeme Seçenekleri" },
      ],
    },
    {
      title: "Müşteri Hizmetleri",
      links: [
        { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi" },
        { href: "/sikca-sorulan-sorular", label: "Sıkça Sorulan Sorular" },
        { href: "/gizlilik-ve-kullanim-sartlari", label: "Gizlilik ve Kullanım Şartları" },
        { href: "/iade-bilgileri", label: "İade Bilgileri" },
      ],
    },
    {
      title: "Kurumsal",
      links: [
        { href: "/hakkimizda", label: "Hakkımızda" },
        { href: "/haberler", label: "Haberler" },
        { href: "/iletisim", label: "İletişim" },
      ],
    },
  ],
  paymentImage: {
    src: "/credit-cards.webp",
    alt: "Visa, Mastercard, American Express ve PayPal",
  },
  copyrightLabel: "© Kaymak Yoğurt 2026 | Provided by",
  providerLabel: "Macework",
  providerHref: "https://macework.net",
}

export const storefrontHomepageSettings = {
  heroSlides: [
    {
      id: "hero-yogurt",
      categoryLabel: "Yoğurt",
      categorySlug: "yogurt",
      title: "Yoğurt seçkisiyle sofraya taze bir başlangıç yapın.",
      description:
        "Günlük dolum, güçlü kıvam ve doğal içerikle hazırlanan yoğurt ürünlerini tek alanda inceleyin.",
      cta: { label: "Ürünleri İncele", href: "/kategori/yogurt" },
      image: "/products/yogurt.svg",
      imageAlt: "Yoğurt seçkisi",
    },
    {
      id: "hero-peynir",
      categoryLabel: "Peynir",
      categorySlug: "peynir",
      title: "Peynir rafını kahvaltıya uygun güçlü tatlarla kurun.",
      description: "Ezine, lor ve köy peyniri gibi temel ürünleri sade bir vitrin içinde görün.",
      cta: { label: "Ürünleri İncele", href: "/kategori/peynir" },
      image: "/products/peynir.svg",
      imageAlt: "Peynir seçkisi",
    },
  ],
  productCollectionBlocks: [
    {
      id: "collection-yogurt",
      eyebrow: "Öne çıkan ürünler",
      title: "Yoğurt",
      cta: { label: "Tüm ürünleri gör", href: "/kategori/yogurt" },
      categorySlugs: ["yogurt"],
      limit: 4,
    },
    {
      id: "collection-peynir",
      eyebrow: "Öne çıkan ürünler",
      title: "Peynir",
      cta: { label: "Tüm ürünleri gör", href: "/kategori/peynir" },
      categorySlugs: ["peynir"],
      limit: 4,
    },
    {
      id: "collection-sut",
      eyebrow: "Öne çıkan ürünler",
      title: "Süt",
      cta: { label: "Tüm ürünleri gör", href: "/kategori/sut" },
      categorySlugs: ["sut"],
      limit: 4,
    },
    {
      id: "collection-yumurta",
      eyebrow: "Öne çıkan ürünler",
      title: "Yumurta",
      cta: { label: "Tüm ürünleri gör", href: "/kategori/yumurta" },
      categorySlugs: ["yumurta"],
      limit: 4,
    },
    {
      id: "collection-diger",
      eyebrow: "Öne çıkan ürünler",
      title: "Diğer ürünler",
      cta: { label: "Tüm ürünleri gör", href: "/urunlergroup=diger-urunler" },
      categorySlugs: ["kahvalti", "tereyagi", "torak"],
      limit: 4,
    },
  ],
}

export const storefrontContactSettings = {
  eyebrow: "İletişim",
  title: "Sipariş ve destek için bize ulaşın",
  description:
    "Sipariş, teslimat, ürün içeriği ve kurumsal talepler için mesajlarınızı tek form üzerinden iletebilirsiniz.",
  infoItems: [
    {
      label: "Adres",
      value: "Diyarbakır merkez operasyon bölgesi",
      description: "Günlük sevkiyat planına göre hazırlık ve teslimat çıkışı bu merkezden yönetilir.",
    },
    {
      label: "Telefon",
      value: "0505 811 08 21",
      href: "tel:05058110821",
      description: "Sipariş ve teslimat soruları için hızlı destek hattı.",
    },
    {
      label: "E-posta",
      value: "destek@kaymakyogurt.com",
      href: "mailto:destek@kaymakyogurt.com",
      description: "Kurumsal talepler ve yazılı geri dönüş gereken konular için.",
    },
  ],
  socials: [
    { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
    { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
    { label: "YouTube", href: "https://youtube.com", icon: "youtube" },
  ],
  whatsapp: {
    href: "https://wa.me/905058110821",
    label: "WhatsApp ile iletişime geç",
  },
  formTitle: "Mesaj gönder",
  formDescription:
    "Bu form Medusa panelinde saklanacak iletişim kayıtlarına göre çalışır. Sipariş numarası varsa eklemeniz süreci hızlandırır.",
  subjectOptions: [
    "Sipariş desteği",
    "Teslimat sorusu",
    "Ürün içeriği",
    "İade / eksik ürün",
    "Kurumsal iş birliği",
  ],
  successMessage: "Mesajınız alındı. Destek akışında incelemeye alınacak.",
}

export const storefrontCheckoutDisplaySettings = {
  shippingOptionOverrides: [],
  paymentProviderOverrides: [
    {
      id: "pp_system_default",
      label: "Kart ile ödeme",
      description: "Aktif ödeme altyapınız üzerinden güvenli ödeme alınır.",
    },
  ],
}

export const storefrontProductDetailSettings = {
  globalSellingPoints: [
    "Sadece Diyarbakır İçi Aynı Gün Teslimat",
    "%100 Doğal & Katkısız Ürünler",
    "Günlük Üretim – Hızlı Teslimat",
  ],
  perProductSellingPoints: {},
}

export const storefrontSubpageSidebarSettings = {
  groups: [
    {
      items: [
        { href: "/hesabim", label: "Hesabım" },
        { href: "/hesabim/siparisler", label: "Sipariş Takibi" },
        { href: "/hesabim/iade-taleplerim", label: "İade Taleplerim" },
        { href: "/hesabim/odeme-yontemleri", label: "Ödeme Seçenekleri" },
      ],
    },
    {
      items: [
        { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi" },
        { href: "/sikca-sorulan-sorular", label: "Sıkça Sorulan Sorular" },
        { href: "/gizlilik-ve-kullanim-sartlari", label: "Gizlilik ve Kullanım Şartları" },
        { href: "/iade-bilgileri", label: "İade Bilgileri" },
      ],
    },
    {
      items: [
        { href: "/hakkimizda", label: "Hakkımızda" },
        { href: "/haberler", label: "Haberler" },
        { href: "/iletisim", label: "İletişim" },
      ],
    },
  ],
}

export const storefrontAccountSettings = {
  eyebrow: "Hesabım",
  title: "Siparişlerini ve ayarlarını tek alandan yönet",
  description:
    "Profil bilgileri, sipariş geçmişi, adresler ve ödeme tercihleri aynı panel içinde yönetilebilir.",
  navigation: [
    { href: "/hesabim", label: "Profil ve hesap", icon: "user" },
    { href: "/hesabim/siparisler", label: "Siparişlerim", icon: "package" },
    { href: "/hesabim/iade-taleplerim", label: "İade taleplerim", icon: "rotate-ccw" },
    { href: "/hesabim/adresler", label: "Adreslerim", icon: "map-pin" },
    { href: "/hesabim/odeme-yontemleri", label: "Ödeme yöntemleri", icon: "credit-card" },
    { href: "/hesabim/cikis", label: "Çıkış yap", icon: "log-out" },
  ],
  supportTitle: "Desteğe mi ihtiyacın var",
  supportDescription:
    "Sipariş, teslimat veya iade süreçlerinde hızlı yönlendirme için destek alanına geçebilirsin.",
  supportLink: {
    href: "/iletisim",
    label: "İletişime git",
  },
}

export const storefrontContentPages = {
  hakkimizda: {
    slug: "hakkimizda",
    eyebrow: "Kurumsal",
    title: "Hakkımızda",
    description:
      "Kaymak Yoğurt, günlük üretim disiplini ve doğal içerik yaklaşımıyla sofralara gerçek süt ürünlerini ulaştırmak için kuruldu.",
    cta: { href: "/urunler", label: "Ürünleri gör" },
    secondaryCta: { href: "/iletisim", label: "İletişime geç" },
    sections: [
      {
        title: "Nasıl başladık",
        paragraphs: [
          "Markanın çıkış noktası, şehirde doğal ürün arayan kullanıcıyla köy üretiminin gerçek lezzetini buluşturmak oldu.",
          "Bugün vitrin, kategori ve ürün detay yüzeyleri aynı güven duygusunu destekleyecek şekilde kurgulanıyor.",
        ],
      },
      {
        title: "Üretim yaklaşımımız",
        bullets: [
          "Mümkün olan en sade içerikle üretmek",
          "Günlük dolum ve kontrollü tazelik penceresiyle çalışmak",
          "Ürünün kaynağını ve teslimat şartını açık anlatmak",
        ],
      },
    ],
  },
  "mesafeli-satis-sozlesmesi": {
    slug: "mesafeli-satis-sozlesmesi",
    eyebrow: "Müşteri Hizmetleri",
    title: "Mesafeli Satış Sözleşmesi",
    description:
      "Siparişin kurulması, ödeme, teslimat ve cayma hakkı istisnaları gibi başlıkların yasal çerçevesi bu sayfada yer alır.",
    cta: { href: "/urunler", label: "Ürünlere dön" },
    secondaryCta: { href: "/iletisim", label: "İletişime git" },
    sections: [
      {
        title: "Taraflar ve konu",
        paragraphs: [
          "Bu metin, tüketici ile satıcı arasında elektronik ortamda kurulan mesafeli satış ilişkisinin ana çerçevesini tanımlar.",
        ],
      },
      {
        title: "Teslimat ve bozulabilir ürün şartları",
        paragraphs: [
          "Soğuk zincire tabi ürünlerde teslimat zamanlaması ve ürünün alıcı tarafından gecikmeden kontrol edilmesi önemlidir.",
        ],
        note: "Nihai yasal metin hukuk kontrolü sonrası güncellenecektir.",
      },
    ],
  },
  "sikca-sorulan-sorular": {
    slug: "sikca-sorulan-sorular",
    eyebrow: "Müşteri Hizmetleri",
    title: "Sıkça Sorulan Sorular",
    description:
      "Teslimat, saklama, sipariş ve ödeme süreçlerinde kullanıcıların en çok ihtiyaç duyduğu kısa cevaplar burada toplanır.",
    cta: { href: "/iletisim", label: "Destek al" },
    secondaryCta: { href: "/urunler", label: "Ürünleri gör" },
    faqs: [
      {
        question: "Siparişim ne zaman hazırlanır",
        answer: "Siparişler operasyon yoğunluğuna göre aynı gün veya planlanan ilk gönderi penceresinde hazırlanır.",
      },
      {
        question: "Soğuk zincir ürünler nasıl teslim edilir",
        answer: "Ürünler koruyucu paketleme ile çıkarılır ve teslimata kadar ısı hassasiyeti gözetilerek hazırlanır.",
      },
      {
        question: "İade süreci hangi durumlarda açılır",
        answer: "Bozulabilir ürünlerde ürün niteliği ve teslimat durumu birlikte değerlendirilir.",
      },
    ],
  },
  "gizlilik-ve-kullanim-sartlari": {
    slug: "gizlilik-ve-kullanim-sartlari",
    eyebrow: "Müşteri Hizmetleri",
    title: "Gizlilik ve Kullanım Şartları",
    description:
      "Kullanıcı verilerinin toplanması, işlenmesi, saklanması ve site kullanım esaslarına dair temel çerçeve bu sayfada yer alır.",
    cta: { href: "/iletisim", label: "İletişime git" },
    secondaryCta: { href: "/urunler", label: "Ürünleri gör" },
    sections: [
      {
        title: "Toplanan veriler",
        bullets: [
          "Ad, soyad ve iletişim bilgileri",
          "Teslimat adresi ve sipariş detayları",
          "Site kullanım davranışına ilişkin temel analitik veriler",
        ],
      },
      {
        title: "Veri kullanım amaçları",
        bullets: [
          "Siparişi oluşturmak ve teslimatı tamamlamak",
          "Destek taleplerini yönetmek",
          "Mağaza deneyimini iyileştirmek",
        ],
      },
    ],
  },
  "iade-bilgileri": {
    slug: "iade-bilgileri",
    eyebrow: "Müşteri Hizmetleri",
    title: "İade Bilgileri",
    description:
      "Eksik, hasarlı veya teslimat koşuluna uymayan siparişlerde izlenecek temel iade ve destek adımları burada özetlenir.",
    cta: { href: "/hesabim/iade-taleplerim", label: "İade taleplerime git" },
    secondaryCta: { href: "/sikca-sorulan-sorular", label: "SSS sayfası" },
    sections: [
      {
        title: "İade süreci nasıl başlar",
        bullets: [
          "Sipariş numarası ve yaşanan durum kısa biçimde paylaşılır.",
          "Eksik veya hasarlı ürünlerde mümkünse teslimat günü bildirim yapılır.",
          "Operasyon ekibi ürün ve teslimat koşulunu değerlendirerek geri dönüş sağlar.",
        ],
      },
      {
        title: "Bozulabilir ürünler için not",
        paragraphs: [
          "Gıda ürünlerinde iade süreçleri ürünün niteliği, teslimat koşulu ve mevzuattaki istisnalar dikkate alınarak değerlendirilir.",
        ],
      },
    ],
  },
  "hesabim-profil": {
    slug: "hesabim-profil",
    eyebrow: "Hesabım",
    title: "Hesap bilgilerini güncel tut",
    description:
      "Profil, iletişim ve fatura bilgilerini bu alandan yönetebilirsin.",
    cards: [
      {
        meta: "Özet",
        title: "Toplam sipariş",
        description: "Bu kart müşterinin şimdiye kadar verdiği sipariş toplamını gösterir.",
      },
      {
        meta: "Özet",
        title: "Kayıtlı adres",
        description: "Bu kart müşteriye bağlı teslimat ve fatura adresi sayısını gösterir.",
      },
      {
        meta: "Özet",
        title: "Hesap durumu",
        description: "Bu kart müşterinin hesap durumunu ve üyelik erişimini gösterir.",
      },
    ],
  },
  "hesabim-siparisler": {
    slug: "hesabim-siparisler",
    eyebrow: "Sipariş geçmişi",
    title: "Son siparişlerini takip et",
    description:
      "Tamamlanan ve bekleyen siparişlerini bu alandan izleyebilirsin.",
  },
  "hesabim-adresler": {
    slug: "hesabim-adresler",
    eyebrow: "Adresler",
    title: "Teslimat adreslerini yönet",
    description:
      "Kayıtlı adreslerini ekle, düzenle, sil ve varsayılan seçimlerini güncelle.",
  },
  "hesabim-odeme-yontemleri": {
    slug: "hesabim-odeme-yontemleri",
    eyebrow: "Ödeme yöntemleri",
    title: "Checkout tercihlerini yönet",
    description:
      "Varsayılan ödeme sağlayıcını ve fatura adresi seçimini bu alandan belirleyebilirsin.",
    cards: [
      {
        meta: "Tercihler",
        title: "Varsayılan ödeme seçimi",
        description:
          "Aktif sağlayıcılar arasından varsayılan ödeme tercihini belirleyebilirsin.",
      },
      {
        meta: "Kayıtlı yöntemler",
        title: "Müşteriye bağlı ödeme durumu",
        description:
          "Kayıtlı kart veya vault destekli sağlayıcılar burada listelenir.",
      },
    ],
    sections: [
      {
        title: "Kullanım notu",
        paragraphs: [
          "Bu alandaki seçimler checkout sırasında varsayılan ödeme sağlayıcısı ve fatura adresi olarak kullanılır.",
        ],
      },
      {
        title: "Ek bilgi",
        paragraphs: [
          "Vault destekli bir sağlayıcı bağlandığında kayıtlı kartlar bu panelde ayrı olarak listelenir.",
        ],
      },
    ],
  },
  "hesabim-iade-talepleri": {
    slug: "hesabim-iade-talepleri",
    eyebrow: "İade talepleri",
    title: "Açık ve geçmiş talepleri izle",
    description: "İade ve destek taleplerinin durumunu bu panelden takip edebilirsin.",
    cards: [
      {
        meta: "Süreç",
        title: "Talep alınır",
        description:
          "Talep sipariş numarası ve ürün bilgisiyle birlikte destek kaydına dönüşür.",
      },
      {
        meta: "Süreç",
        title: "Operasyon değerlendirir",
        description:
          "Ürün tipi ve teslimat koşulu operasyon ekibi tarafından incelenir.",
      },
      {
        meta: "Süreç",
        title: "Sonuç paylaşılır",
        description:
          "Uygun durumda telafi sevkiyatı, iade veya bilgilendirme kararı müşteriyle paylaşılır.",
      },
    ],
  },
  sepet: {
    slug: "sepet",
    eyebrow: "Sepet",
    title: "Sepetini gözden geçir",
    description:
      "Sepetindeki ürünleri kontrol et, adet güncelle ve ödeme öncesi son düzenlemeleri yap.",
    sections: [
      {
        title: "Sepetin boş",
        paragraphs: [
          "Ürün eklediğinde sepet akışı burada listelenecek ve ödemeye hazır hale gelecek.",
        ],
      },
    ],
  },
  "sidebar-sepet": {
    slug: "sidebar-sepet",
    eyebrow: "Sidebar Sepet",
    title: "Sepetim",
    description:
      "Ürün kartlarından veya detay sayfasından sepeti doldurmaya başlayabilirsin.",
  },
  odeme: {
    slug: "odeme",
    eyebrow: "Teslimat ve ödeme",
    title: "Ödeme sayfası",
    description:
      "Teslimat adresi, kargo seçimi ve ödeme adımlarını bu ekrandan tamamla.",
    cards: [
      {
        meta: "Müşteri hesabı",
        title: "Giriş yap",
        description:
          "Kayıtlı adreslerini, siparişlerini ve yorumlarını tek hesapta yönet.",
      },
      {
        meta: "Misafir ödeme",
        title: "Misafir olarak devam et",
        description:
          "Hesap açmadan teslimat ve ödeme bilgilerini girerek siparişini tamamla.",
      },
      {
        meta: "Teslimat kaydı",
        title: "Teslimat bilgilerini sepete kaydet",
        description:
          "Adres kaydedildikten sonra uygun kargo seçenekleri Medusa tarafında hesaplanır.",
      },
      {
        meta: "Başarı",
        title: "Siparişin başarıyla alındı",
        description:
          "Sipariş numaran {{orderId}}. Ekip ürünlerini hazırlayıp kısa süre içinde teslimat sürecine alacak.",
      },
    ],
    sections: [
      {
        title: "Misafir olarak devam ediyorsun",
        paragraphs: [
          "Siparişini hesap olmadan tamamlayabilirsin. Dilersen giriş yaparak devam et.",
        ],
      },
      {
        title: "Kayıtlı adresler",
        paragraphs: [
          "Varsayılan veya kayıtlı adreslerinden birini seçebilir, sonra alanları elle düzenleyebilirsin.",
        ],
      },
      {
        title: "Teslimat seçenekleri",
        paragraphs: [
          "Henüz tanımlı bir teslimat seçeneği yok. Adres kaydı yapıldıktan sonra kargo seçenekleri burada listelenir.",
        ],
      },
      {
        title: "Ödeme yöntemi",
        paragraphs: [
          "Bu bölgede aktif bir ödeme sağlayıcısı bulunmuyor. Medusa admin tarafında sağlayıcı bağlandığında ödeme adımı buradan devam edecek.",
        ],
      },
      {
        title: "Sipariş özeti",
        paragraphs: [
          "Teslimat, ödeme ve toplam tutarı bu alandan son kez kontrol ederek siparişi tamamlayabilirsin.",
        ],
      },
      {
        title: "Ödeme için sepette ürün olmalı",
        paragraphs: [
          "Gerçek teslimat ve ödeme akışına geçmek için önce sepete ürün eklemen gerekiyor.",
        ],
      },
    ],
  },
}

export const storefrontNewsArticles = [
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
        bullets: [
          "Daha yoğun aromalı seçenekler",
          "Daha yumuşak dokuya sahip günlük ürünler",
          "İndirimli vitrin kullanımına uygun kampanyalı girişler",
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
          "Cam şişe ve günlük dolum ürünleri hem liste sayfasında hem ana sayfa bloklarında daha görünür hale geldi.",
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
        title: "Yeni kontrol başlıkları",
        bullets: [
          "Kutu içi ürün yerleşimi",
          "Teslimat öncesi son sıcaklık kontrolü",
          "Hasar riskine göre rota içi ayrım",
        ],
      },
    ],
  },
]

export const storefrontAuthSettings = {
  socialButtons: [
    {
      provider: "google",
      label: "Google ile giriş yap",
      href: "/api/auth/google",
      enabled: false,
    },
  ],
}

export const storefrontNewsSidebarSettings = {
  latestArticlesEyebrow: "Son haberler",
  latestArticlesTitle: "Güncel başlıklar",
  latestArticlesDescription:
    "En son yayınlanan haber ve blog içeriklerini bu alanda öne çıkar.",
  popularProductsEyebrow: "Popüler ürünler",
  popularProductsTitle: "Vitrindeki seçimler",
  popularProductsDescription:
    "Haber akışıyla birlikte öne çıkarmak istediğin ürünleri bu blokta göster.",
}

export const storefrontGoogleOAuthSettings = {
  enabled: false,
  buttonLabel: "Google ile giriş yap",
  buttonHref: "/api/auth/google",
  clientId: "",
  clientSecret: "",
  redirectUri: "",
  scope: "openid email profile",
  prompt: "select_account",
  hostedDomain: "",
}

export const storefrontIyzicoSettings = {
  enabled: false,
  label: "Kredi karti ile ode",
  providerId: "pp_system_default",
  apiKey: "",
  secretKey: "",
  uri: "https://sandbox-api.iyzipay.com",
  locale: "tr",
  installment: 1,
  basketIdPrefix: "KYMK",
  requireIdentityNumber: true,
}

export const storefrontSmtpSettings = {
  host: "",
  port: 587,
  secure: false,
  user: "",
  pass: "",
  from: "Kaymak Yoğurt <no-reply@kaymakyogurt.com>",
  replyTo: "destek@kaymakyogurt.com",
  adminTo: "destek@kaymakyogurt.com",
  orderAdminTo: "",
}

export const storefrontPublicSettingDefaults = {
  header: storefrontHeaderSettings,
  footer: storefrontFooterSettings,
  homepage: storefrontHomepageSettings,
  "checkout-display": storefrontCheckoutDisplaySettings,
  contact: storefrontContactSettings,
  "product-detail": storefrontProductDetailSettings,
  "subpage-sidebar": storefrontSubpageSidebarSettings,
  account: storefrontAccountSettings,
  pages: storefrontContentPages,
  news: storefrontNewsArticles,
  "news-sidebar": storefrontNewsSidebarSettings,
  auth: storefrontAuthSettings,
} as const

export const storefrontPrivateSettingDefaults = {
  "google-oauth": storefrontGoogleOAuthSettings,
  iyzico: storefrontIyzicoSettings,
  smtp: storefrontSmtpSettings,
} as const

export const storefrontSettingDefaults = {
  ...storefrontPublicSettingDefaults,
  ...storefrontPrivateSettingDefaults,
} as const

export type StorefrontSettingKey = keyof typeof storefrontSettingDefaults
export type PublicStorefrontSettingKey = keyof typeof storefrontPublicSettingDefaults
