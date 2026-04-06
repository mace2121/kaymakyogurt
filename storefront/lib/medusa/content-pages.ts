import { hasMedusaBackend, medusaFetch } from "@/lib/medusa/client";
import type {
  MedusaContentPageResponse,
  StorefrontContentPage,
  StorefrontContentPageCard,
  StorefrontContentPageHighlight,
  StorefrontContentPageSection,
  StorefrontFaqItem,
  StorefrontLink,
} from "@/lib/medusa/types";

const DEFAULT_CONTENT_PAGES: Record<string, StorefrontContentPage> = {
  "hakkimizda": {
    slug: "hakkimizda",
    eyebrow: "Kurumsal",
    title: "Hakkımızda",
    description:
      "Kaymak Yoğurt, günlük üretim disiplini ve doğal içerik yaklaşımıyla sofralara gerçek süt ürünlerini ulaştırmak için kuruldu.",
    cta: { href: "/urunler", label: "Ürünleri gör" },
    secondaryCta: { href: "/iletisim", label: "İletişime geç" },
    highlights: [
      { label: "Günlük üretim", value: "Her gün taze dolum" },
      { label: "Soğuk zincir", value: "Siparişten teslimata koruma" },
      { label: "Doğal içerik", value: "Sade reçete yaklaşımı" },
    ],
    cards: [
      {
        meta: "01",
        title: "Süt seçimi",
        description: "Ürün gamının temeli günlük ve izlenebilir süt tedarikiyle başlar.",
      },
      {
        meta: "02",
        title: "Mayalama disiplini",
        description: "Yoğurt, peynir ve kahvaltılık ürünlerde standart lezzet için kontrollü üretim uygulanır.",
      },
      {
        meta: "03",
        title: "Teslimat ritmi",
        description: "Sipariş sonrası bekleme süresi kısaltılır, ürünler soğuk zincirle hazırlanır.",
      },
    ],
    sections: [
      {
        title: "Nasıl başladık",
        paragraphs: [
          "Markanın çıkış noktası, şehirde doğal ürün arayan kullanıcıyla köy üretiminin gerçek lezzetini buluşturmak oldu.",
          "Bugün storefront tarafında gördüğünüz yapı; ürünün hikâyesini, tazeliğini ve teslimat disiplinini açık biçimde anlatmak için kuruldu.",
        ],
      },
      {
        title: "Üretim yaklaşımımız",
        description: "Her ürün grubunda aynı üç ilkeye odaklanıyoruz.",
        bullets: [
          "Mümkün olan en sade içerikle üretmek",
          "Günlük dolum veya kontrollü tazelik penceresiyle çalışmak",
          "Kullanıcıya ürünün kaynağını, kullanım biçimini ve teslimat şartını net anlatmak",
        ],
      },
      {
        title: "Sofraya uzanan zincir",
        paragraphs: [
          "Ürün kalitesi yalnızca üretimle değil, paketleme, depolama ve teslimat akışıyla tamamlanır.",
          "Bu yüzden içerik dili, kategori vitrini ve ürün detay sayfası aynı çatı altında ürünün güven duygusunu destekler.",
        ],
      },
    ],
  },
  "iletisim": {
    slug: "iletisim",
    eyebrow: "Kurumsal",
    title: "İletişim",
    description:
      "Sipariş, teslimat, ürün içeriği ve kurumsal iş birlikleri için ihtiyaç duyduğunuz temel iletişim kanalları burada yer alır.",
    cta: { href: "tel:05058110821", label: "Destek hattını ara" },
    secondaryCta: { href: "/sikca-sorulan-sorular", label: "SSS sayfasını aç" },
    highlights: [
      { label: "Destek hattı", value: "0505 811 08 21" },
      { label: "Yanıt süresi", value: "Aynı gün geri dönüş" },
      { label: "Destek konusu", value: "Sipariş, teslimat, ürün bilgisi" },
    ],
    cards: [
      {
        meta: "Telefon",
        title: "Sipariş ve destek",
        description: "Hafta içi ve yoğun gönderim günlerinde doğrudan destek hattı üzerinden hızlı iletişim kurulabilir.",
      },
      {
        meta: "E-posta",
        title: "Kurumsal talepler",
        description: "Toplu alım, iş birliği ve operasyon soruları için yazılı geri dönüş akışı planlanabilir.",
      },
      {
        meta: "Teslimat",
        title: "Gönderi notları",
        description: "Sipariş teslimat saatleri, bölge kapsamı ve soğuk zincir koşulları sipariş öncesinde netleştirilir.",
      },
    ],
    sections: [
      {
        title: "Hangi konularda destek alabilirsiniz",
        bullets: [
          "Ürün içerikleri ve saklama koşulları",
          "Sipariş teslimat zamanı ve kargo durumu",
          "İade, eksik ürün veya hasarlı paket bildirimi",
          "Toplu sipariş ve kurumsal iş birliği talepleri",
        ],
      },
      {
        title: "İletişim akışı",
        paragraphs: [
          "Destek taleplerinde sipariş numarası, ürün adı ve kısa bir açıklama paylaşıldığında çözüm süreci hızlanır.",
          "Teslimatla ilgili başvurularda mümkünse aynı gün içinde iletişime geçilmesi operasyon ekibinin hızlı aksiyon almasını sağlar.",
        ],
      },
    ],
    faqs: [
      {
        question: "Sipariş sonrası destek için hangi bilgileri paylaşmalıyım",
        answer:
          "Sipariş numarası, ulaşılan ürün ve yaşanan durumu kısa biçimde yazmanız yeterlidir.",
      },
      {
        question: "Toplu alım için ayrı iletişim süreci var mı",
        answer:
          "Evet, kurumsal veya toplu alım talepleri için ayrı planlama yapılabilir; iletişim sayfası bu ilk temas noktası olarak kullanılır.",
      },
    ],
  },
  "haberler": {
    slug: "haberler",
    eyebrow: "Kurumsal",
    title: "Haberler",
    description:
      "Kampanya, yeni ürün ve üretim dönemine ait güncellemeler bu alanda düzenli bloklar halinde paylaşılır.",
    cta: { href: "/urunler", label: "Ürün kataloğunu aç" },
    secondaryCta: { href: "/hakkimizda", label: "Markayı tanı" },
    cards: [
      {
        meta: "Nisan 2026",
        title: "Yoğurt ve kahvaltılık grubunda yeni vitrin düzeni",
        description: "Ana sayfa blokları kategori bazlı kurgulanarak öne çıkan ürünler yeniden sıralandı.",
      },
      {
        meta: "Mart 2026",
        title: "Soğuk zincir teslimat akışı sadeleştirildi",
        description: "Paketleme ve sevkiyat notları ürün detay sayfasında daha görünür hale getirildi.",
      },
      {
        meta: "Şubat 2026",
        title: "Peynir ve süt kategorisi için yeni ürün girişleri",
        description: "Kategori vitrini genişletildi ve ürün kartlarında kampanya görünümü güncellendi.",
      },
    ],
    sections: [
      {
        title: "Bu alanda neler yer alacak",
        bullets: [
          "Yeni ürün duyuruları",
          "Sezonluk kampanyalar",
          "Teslimat ve operasyon güncellemeleri",
          "Üretim ve tedarik sürecine dair kısa notlar",
        ],
      },
      {
        title: "Neden haber alanı önemli",
        paragraphs: [
          "Storefront tarafında haber bölümü, kullanıcıya yalnızca satış değil güven ve süreklilik mesajı da verir.",
          "Özellikle doğal ürün ve kısa raf ömrü olan kategorilerde operasyonel güncellemeler satın alma kararını doğrudan etkiler.",
        ],
      },
    ],
  },
  "mesafeli-satis-sozlesmesi": {
    slug: "mesafeli-satis-sozlesmesi",
    eyebrow: "Müşteri Hizmetleri",
    title: "Mesafeli Satış Sözleşmesi",
    description:
      "Bu sayfa, siparişin kurulması, ödeme, teslimat ve cayma hakkı istisnaları gibi başlıklar için ön içerik yapısını taşır.",
    cta: { href: "/urunler", label: "Ürünlere dön" },
    secondaryCta: { href: "/iletisim", label: "İletişime git" },
    highlights: [
      { label: "Kapsam", value: "Sipariş ve teslimat süreci" },
      { label: "Not", value: "Son metin hukuk onayıyla güncellenir" },
      { label: "İstisna", value: "Bozulabilir ürün özel koşulları" },
    ],
    sections: [
      {
        title: "Taraflar ve konu",
        paragraphs: [
          "Bu metin, tüketici ile satıcı arasında elektronik ortamda kurulan mesafeli satış ilişkisinin ana çerçevesini tanımlar.",
          "Kesin ve yayınlanacak sözleşme metni, şirket bilgileri ve operasyon şartları netleştiğinde Medusa içerik yönetimi üzerinden güncellenebilir.",
        ],
      },
      {
        title: "Siparişin kurulması",
        bullets: [
          "Ürün, fiyat ve teslimat bilgileri sipariş tamamlanmadan önce kullanıcıya sunulur.",
          "Sipariş onayı ile birlikte ödeme ve teslimat hazırlığı başlar.",
          "Stok veya operasyon kaynaklı zorunlu değişikliklerde kullanıcı bilgilendirilir.",
        ],
      },
      {
        title: "Teslimat ve bozulabilir ürün şartları",
        paragraphs: [
          "Soğuk zincire tabi ürünlerde teslimat zamanlaması ve ürünün alıcı tarafından gecikmeden kontrol edilmesi önemlidir.",
          "Bozulabilir gıda niteliği taşıyan ürünler için cayma hakkı ve iade kapsamı yürürlükteki mevzuat ve ürün niteliğine göre ayrıca değerlendirilir.",
        ],
        note: "Bu içerik ön yapıdır; nihai yasal metin yayımlanmadan önce hukuk kontrolünden geçirilmelidir.",
      },
      {
        title: "Uyuşmazlık ve başvuru",
        bullets: [
          "Siparişe ilişkin ilk başvuru kanalı müşteri destek hattıdır.",
          "Çözüm sağlanamayan durumlarda yürürlükteki mevzuatta belirtilen başvuru yolları esas alınır.",
        ],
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
    highlights: [
      { label: "Ana başlık", value: "Teslimat ve ürün bilgisi" },
      { label: "Kullanım", value: "Sipariş öncesi hızlı kontrol" },
      { label: "Güncelleme", value: "Medusa panelinden yönetilebilir" },
    ],
    faqs: [
      {
        question: "Siparişim ne zaman hazırlanır",
        answer:
          "Siparişler operasyon yoğunluğuna göre aynı gün veya planlanan ilk gönderi penceresinde hazırlanır.",
      },
      {
        question: "Soğuk zincir ürünler nasıl teslim edilir",
        answer:
          "Ürünler koruyucu paketleme ile çıkarılır ve teslimata kadar ısı hassasiyeti gözetilerek hazırlanır.",
      },
      {
        question: "Ürünleri nasıl saklamalıyım",
        answer:
          "Her ürün detay sayfasındaki saklama notu esas alınmalıdır; özellikle yoğurt, süt ve peynir grubunda soğuk dolap önerilir.",
      },
      {
        question: "Sepete eklediğim ürün tükenirse ne olur",
        answer:
          "Stok senkronizasyonu son aşamada yeniden kontrol edilir; gerekli durumda kullanıcıya alternatif veya bilgilendirme sunulur.",
      },
      {
        question: "Kapıda ödeme var mı",
        answer:
          "Mevcut ödeme yöntemleri checkout ekranında gösterilir; operasyon bölgesine göre kapıda ödeme seçeneği açılabilir.",
      },
      {
        question: "İade süreci hangi durumlarda açılır",
        answer:
          "Bozulabilir ürünlerde ürün niteliği ve teslimat durumu birlikte değerlendirilir; hasarlı veya eksik teslimatlar için destek kaydı açılabilir.",
      },
    ],
  },
  "gizlilik-ve-kullanim-sartlari": {
    slug: "gizlilik-ve-kullanim-sartlari",
    eyebrow: "Müşteri Hizmetleri",
    title: "Gizlilik ve Kullanım Şartları",
    description:
      "Kullanıcı verilerinin toplanması, işlenmesi, saklanması ve site kullanım esaslarına dair temel içerik çerçevesi bu sayfada yer alır.",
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
          "Kullanıcı destek taleplerini yönetmek",
          "Mağaza deneyimini ve operasyon akışını iyileştirmek",
        ],
      },
      {
        title: "Kullanım şartları",
        paragraphs: [
          "Site üzerinde sunulan içerik, görsel ve ürün açıklamaları mağaza deneyiminin bir parçasıdır ve güncellenebilir.",
          "Kullanıcı hesabı, sipariş akışı ve kampanya alanları kötüye kullanım tespit edildiğinde sınırlandırılabilir.",
        ],
      },
      {
        title: "Haklar ve başvurular",
        paragraphs: [
          "Kişisel veriler ve kullanım şartlarına ilişkin tüm başvurular iletişim kanalları üzerinden alınabilir.",
          "Bu içerik nihai KVKK ve yasal metin yönetimiyle birlikte Medusa üzerinden güncellenebilir.",
        ],
      },
    ],
  },
  "iade-bilgileri": {
    slug: "iade-bilgileri",
    eyebrow: "Müşteri Hizmetleri",
    title: "İade Bilgileri",
    description:
      "Eksik, hasarlı veya teslimat koşuluna uymayan siparişlerde izlenecek temel iade ve destek adımları bu sayfada özetlenir.",
    cta: { href: "/hesabim/iade-taleplerim", label: "İade taleplerime git" },
    secondaryCta: { href: "/sikca-sorulan-sorular", label: "SSS sayfası" },
    highlights: [
      { label: "İlk adım", value: "Destek kaydı oluştur" },
      { label: "Kontrol", value: "Sipariş numarası ile bildir" },
      { label: "Not", value: "Bozulabilir ürün istisnaları geçerli" },
    ],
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
        title: "Hangi durumlar değerlendirilir",
        bullets: [
          "Eksik teslimat",
          "Paket hasarı",
          "Teslimat sırasında bozulma şüphesi",
          "Siparişle uyumsuz ürün gönderimi",
        ],
      },
      {
        title: "Bozulabilir ürünler için not",
        paragraphs: [
          "Gıda ürünlerinde iade süreçleri ürünün niteliği, teslimat koşulu ve mevzuattaki istisnalar dikkate alınarak değerlendirilir.",
          "Bu nedenle iade kararından önce ürün tipi ve teslimat anındaki durum bir arada incelenir.",
        ],
      },
    ],
  },
  "hesabim-profil": {
    slug: "hesabim-profil",
    eyebrow: "Hesabım",
    title: "Hesap bilgilerini güncel tut",
    description: "Profil, iletişim ve fatura bilgilerini bu alandan yönetebilirsin.",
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
    description: "Tamamlanan ve bekleyen siparişlerini bu alandan izleyebilirsin.",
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
};

const MEDUSA_CONTENT_PAGES_PATH =
  process.env.MEDUSA_CONTENT_PAGES_PATH ?? "/store/storefront/pages";

function normalizeLink(
  link: Partial<StorefrontLink> | undefined,
  fallback?: StorefrontLink,
) {
  if (!link?.href || !link.label) {
    return fallback;
  }

  return {
    href: link.href,
    label: link.label,
  };
}

function normalizeHighlights(
  highlights: MedusaContentPageResponse["highlights"],
  fallback: StorefrontContentPageHighlight[] | undefined,
) {
  if (!highlights?.length) {
    return fallback;
  }

  const normalized = highlights
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.label && item.value))
    .map((item) => ({
      label: item.label!,
      value: item.value!,
    }));

  return normalized.length > 0 ? normalized : fallback;
}

function normalizeCards(
  cards: MedusaContentPageResponse["cards"],
  fallback: StorefrontContentPageCard[] | undefined,
) {
  if (!cards?.length) {
    return fallback;
  }

  const normalized = cards
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.title && item.description))
    .map((item) => ({
      title: item.title!,
      description: item.description!,
      meta: item.meta,
    }));

  return normalized.length > 0 ? normalized : fallback;
}

function normalizeSections(
  sections: MedusaContentPageResponse["sections"],
  fallback: StorefrontContentPageSection[] | undefined,
) {
  if (!sections?.length) {
    return fallback;
  }

  const normalized = sections
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.title))
    .map((item) => ({
      title: item.title!,
      description: item.description,
      paragraphs: item.paragraphs?.filter(Boolean),
      bullets: item.bullets?.filter(Boolean),
      note: item.note,
    }));

  return normalized.length > 0 ? normalized : fallback;
}

function normalizeFaqs(
  faqs: MedusaContentPageResponse["faqs"],
  fallback: StorefrontFaqItem[] | undefined,
) {
  if (!faqs?.length) {
    return fallback;
  }

  const normalized = faqs
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.question && item.answer))
    .map((item) => ({
      question: item.question!,
      answer: item.answer!,
    }));

  return normalized.length > 0 ? normalized : fallback;
}

function normalizeContentPage(
  slug: string,
  response: MedusaContentPageResponse | null,
): StorefrontContentPage {
  const fallback = DEFAULT_CONTENT_PAGES[slug];

  if (!response || !fallback) {
    return fallback;
  }

  return {
    slug,
    eyebrow: response.eyebrow ?? fallback.eyebrow,
    title: response.title ?? fallback.title,
    description: response.description ?? fallback.description,
    cta: normalizeLink(response.cta, fallback.cta),
    secondaryCta: normalizeLink(response.secondaryCta, fallback.secondaryCta),
    highlights: normalizeHighlights(response.highlights, fallback.highlights),
    cards: normalizeCards(response.cards, fallback.cards),
    sections: normalizeSections(response.sections, fallback.sections),
    faqs: normalizeFaqs(response.faqs, fallback.faqs),
  };
}

export async function getStorefrontContentPage(slug: keyof typeof DEFAULT_CONTENT_PAGES) {
  if (!hasMedusaBackend()) {
    return DEFAULT_CONTENT_PAGES[slug];
  }

  const response = await medusaFetch<MedusaContentPageResponse>(
    `${MEDUSA_CONTENT_PAGES_PATH}/${slug}`,
    {
      cache: "no-store",
    },
  );

  return normalizeContentPage(slug, response);
}
