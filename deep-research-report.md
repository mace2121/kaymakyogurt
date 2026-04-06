# Kaymak Yoğurt WooCommerce → MedusaJS Geçişi İçin Sadece Frontend Tasarımı ve Fazlı Teslimatlar

## Yönetici özeti

Bu rapor, mevcut Kaymak Yoğurt sitesinin **yalnızca frontend’de görülebilen** öğelerini (rota/slug yapısı, sayfa şablonları, ürün-kategori listeleme, sepet/hesap akışları, medya URL şeması ve erişilebilirlik sinyalleri) **sadece site incelemesine dayanarak** çıkarır ve buna uyumlu olacak şekilde **Next.js tabanlı storefront** tasarımını fazlara böler. Mevcut sitede ana ürün rotaları `/urun/<slug>/` ve kategori rotaları `/urun-kategori/<slug>/` biçimindedir. citeturn1view0turn0view1

Önerilen yaklaşımın ana hedefi, SEO riskini azaltmak ve yönlendirme ihtiyacını minimuma indirmek için **URL/handle (slug) koruması**dır: yeni Next.js rotaları, mümkün olduğunca mevcut rotalarla **bire bir** örtüşecek şekilde tasarlanır. Bunun kritik bir örneği, aynı isimli ürünlerde slug çakışmasının “-2” ile çözülmüş olmasıdır (örn. yoğurt tarafında `...-2`, süt tarafında `...`); bu durum taşınırken **aynı slug’ın korunmasını** zorunlu kılar. citeturn20view1turn21view1turn20view5turn8view2

Frontend kapsamındaki fazlar:  
- **Faz A (Denetim + Tasarım Sistemi + Rota İskeleti)**: mevcut ekranların bileşenleştirilmesi ve URL stratejisinin sabitlenmesi.  
- **Faz B (Katalog Deneyimi)**: ana sayfa + kategori listeleri + ürün detay şablonu.  
- **Faz C (Sepet + Ödeme)**: sepet state’i, checkout sayfası (mevcut sitede `/odeme/` davranışı netleşmediği için tasarımda “belirsiz” kalır). citeturn0view4turn1view1turn9view0  
- **Faz D (Hesap + Sipariş ekranları)**: `/hesabim/` ve alt rotalar. citeturn1view2turn2view0turn2view1  
- **Faz E (SEO + Performans + Test)**: yönlendirmeler, meta/structured data üretimi, görsel optimizasyonu, E2E/erişilebilirlik testleri.

Bu raporun sonunda Antigravity uyumlu üç dosya (agent.md, task.md, implementation.md) **yalnızca frontend** kapsamıyla, fazlara bölünmüş şekilde verilir.

## Frontend denetimi: mevcut rotalar, şablonlar ve medya

**Global iskelet (header/nav/footer) — gözlemlenenler**

- Tüm ana sayfalarda “Gezinmeye geç” ve “İçeriğe atla” kısa yolları bulunuyor; bu, erişilebilirlik açısından bir “skip link” yaklaşımının mevcut olduğunu gösterir. citeturn19view0turn1view0turn1view1turn1view2  
- Üst bölümde “Sepet”, iletişim telefonu (“0505 811 08 21”), “Hesabım” linki ve kategori menüsü yer alıyor. citeturn19view0turn1view0  
- Menüdeki ana kategoriler: “Yoğurt, Peynir, Süt, Yumurta, Tereyağı, Torak”. citeturn19view0  
- Footer’da “Alışveriş Bilgileri / Müşteri Hizmetleri / Kurumsal” blokları ve şu link metinleri görülüyor: “Sipariş Takibi”, “İade Taleplerim”, “Ödeme Seçenekleri”, “Mesafeli Satış Sözleşmesi”, “Sıkça Sorulan Sorular”, “Gizlilik ve Kullanım Şartları”, “İade Bilgileri”, “Hakkımızda”, “Haberler”, “İletişim”. citeturn19view0  
- Footer’da “Provided by Macework” ibaresi görünüyor. citeturn0view0turn1view0  

**Rotalar/slug desenleri — gözlemlenenler (bazısı içerik olarak alınamadı)**

Aşağıdaki tablo **mevcut frontend rotalarını** ve önerilen Next.js karşılıklarını tek yerde toplar. (İçerik çekilemeyen sayfalar “içerik belirsiz” olarak işaretlenmiştir.)

| İşlev | Mevcut rota (Woo tarafı) | Kanıt (erişilebilirlik/içerik) | Önerilen Next.js rota | Not |
|---|---|---|---|---|
| Ana sayfa | `/` | Ana sayfa ürün bölümleri ve footer blokları görünür. citeturn19view0 | `/` | SSR/ISR kararı Faz B’de finalize. |
| Kategori listesi | `/urun-kategori/yogurt/` | Kategori açıklaması + sıralama + “7 sonucun tümü…” vb. citeturn0view1turn15view2 | `/urun-kategori/[handle]/` | Handle korunmalı (örn. `yogurt`). |
| Kategori listesi | `/urun-kategori/peynir/` | “4 sonucun…” ürün grid’i. citeturn4view0 | `/urun-kategori/[handle]/` | Handle korunmalı (`peynir`). |
| Kategori listesi | `/urun-kategori/sut/` | “7 sonucun…” ürün grid’i. citeturn4view1 | `/urun-kategori/[handle]/` | Handle korunmalı (`sut`). |
| Kategori listesi | `/urun-kategori/torak/` | “Tek bir sonuç…” ürün grid’i. citeturn5view0turn15view5 | `/urun-kategori/[handle]/` | Handle korunmalı (`torak`). |
| Kategori listesi | `/urun-kategori/yumurta/` | İçerik alınamadı (timeout). citeturn6view0 | `/urun-kategori/[handle]/` | Handle korunmalı (`yumurta`), içerik belirsiz. |
| Kategori listesi | `/urun-kategori/tereyagi/` | İçerik alınamadı (timeout). citeturn6view1 | `/urun-kategori/[handle]/` | Handle korunmalı (`tereyagi`), içerik belirsiz. |
| Ürün detay | `/urun/keci-yogurdu/` | Ürün şablonu (galeri+fiyat+tablar+ek bilgi+SKU). citeturn1view0turn25view0 | `/urun/[handle]/` | Handle korunmalı (`keci-yogurdu`). |
| Ürün detay (süt) | `/urun/koyun-sutu/` | Şablon + SKU `SUT-004`. citeturn7view2turn25view1 | `/urun/[handle]/` | Handle korunmalı (`koyun-sutu`). |
| Ürün detay (yumurta) | `/urun/yalin-yumurta/` | Şablon + SKU `YMR-003`. citeturn8view0turn25view2 | `/urun/[handle]/` | Handle korunmalı (`yalin-yumurta`). |
| Ürün detay (torak) | `/urun/koyun-cokelegi/` | Şablon + SKU `COK-001`. citeturn7view3turn25view5 | `/urun/[handle]/` | Handle korunmalı (`koyun-cokelegi`). |
| Sepet | `/sepet/` | Sepet boşken “Your cart is currently empty!” görünüyor. citeturn1view1turn15view3 | `/sepet/` | Per-user state → SSR/CSR. |
| Ödeme | `/odeme/` | Açık erişimde `/sepet/`’e yönleniyor (en azından mevcut incelemede). citeturn0view4 | `/odeme/` | Checkout ekranı içerik olarak belirsiz; Faz C’de netleşmeli. |
| Hesap | `/hesabim/` | Login + kayıt formu. citeturn1view2turn15view4 | `/hesabim/` | Per-user state. |
| Siparişler | `/hesabim/siparisler/` | Login ekranına düşüyor (oturum yokken). citeturn2view0 | `/hesabim/siparisler/` | Auth guard gerekli. |
| Ödeme yöntemleri | `/hesabim/odeme-yontemi/` | Login ekranına düşüyor (oturum yokken). citeturn2view1 | `/hesabim/odeme-yontemi/` | Auth guard gerekli. |
| SSS | `/sik-sorulan-sorular/` | İçerik alınamadı (timeout) ama rota doğrulandı. citeturn11view0 | `/sik-sorulan-sorular/` | İçerik belirsiz; statik sayfa olarak tasarlanmalı. |
| Mesafeli satış | `/mesafeli-satis-sozlesmesi/` | İçerik alınamadı (timeout) ama rota doğrulandı. citeturn12view1 | `/mesafeli-satis-sozlesmesi/` | Statik sayfa. |
| Gizlilik | `/gizlilik-ilkesi/` | İçerik alınamadı (timeout) ama rota doğrulandı; kayıt formu “gizlilik ilkesi” linki içeriyor. citeturn12view2turn1view2 | `/gizlilik-ilkesi/` | Statik sayfa. |
| Hakkımızda | `/hakkimizda/` | İçerik alınamadı (timeout) ama rota doğrulandı. citeturn12view3 | `/hakkimizda/` | Statik sayfa. |
| Haberler | `/blog/` | İçerik alınamadı (timeout) ama rota doğrulandı. citeturn12view4 | `/blog/` | Blog/CMS stratejisi belirsiz (frontend-only notu). |
| İletişim | `/iletisim/` | İçerik alınamadı (timeout) ama rota doğrulandı; footer’daki “İade Bilgileri” linkiyle URL çakışması görülüyor. citeturn12view0turn19view0 | `/iletisim/` | İçerik belirsiz. |

**Ürün detay sayfası şablonu — gözlemlenen alanlar**

Örnek ürünler (yoğurt, süt, yumurta, torak) aynı temel şablonu paylaşıyor:

- Breadcrumb: “Ana Sayfa / <Kategori> / <Ürün>”. citeturn1view0turn7view2turn8view0turn7view3  
- Galeri: en az 2 görsel (biri büyük, biri küçük thumbnail gibi). citeturn1view0turn16view0turn16view1  
- Ürün adı (H1) + fiyat. citeturn1view0turn7view2turn8view0turn7view3  
- Sepete ekleme: adet seçimi ve “Sepete Ekle” aksiyonu. citeturn25view0turn25view1turn25view2turn25view5  
- Teslimat uyarısı: “Sadece Diyarbakır İçi Aynı Gün Teslimat”. citeturn25view0turn25view1turn25view2turn25view5  
- Badge/ikon listesi: “%100 Doğal & Katkısız Ürünler”, “Günlük Üretim – Hızlı Teslimat”. citeturn25view0  
- Tab yapısı: “Açıklama” ve “Ek bilgi”. citeturn1view0turn25view5  
- Ek bilgi: “Menşei: Diyarbakır”, “Teslimat: Sadece Diyarbakır içi – Aynı gün teslimat”, “Stok kodu: …”, “Kategoriler: …”. citeturn25view0turn25view1turn25view2turn25view5  
- “İlgili ürünler” bölümü (bazı ürünlerde). citeturn1view0turn7view2turn8view0turn23view2  

Teslimat metinlerinde geçen şehir, bu raporda bir kez yer olarak işaretlenmiştir: entity["city","Diyarbakır","diyarbakir, turkey"]. citeturn25view0

**Kategori sayfası şablonu — gözlemlenen alanlar**

Kategori sayfalarında ortak görülen yapı:

- H1 kategori adı ve açıklama paragrafı. citeturn0view1turn4view0turn5view0  
- “Filtreleri Göster” CTA’sı ve “Varsayılan Sıralama / en çok satılan / puan / en yeni / fiyat…” gibi bir sıralama seçeneği listesi. citeturn0view1turn5view0  
- Ürün sayısı metni (“7 sonucun tümü gösteriliyor”, “4 sonucun…”, “Tek bir sonuç gösteriliyor”). citeturn0view1turn4view0turn5view0  
- Ürün kartlarında kategori label + ürün adı + fiyat + “Sepete Ekle”. citeturn0view1turn4view0turn5view0  
- Sağ/alt alanda “Ürün kategorileri” listesi görünüyor; “Ürün etiketleri” başlığı var ama içerik gözlemlenemedi (boş olabilir). citeturn4view0turn5view0  

**Sepet ve ödeme akışı — gözlemlenen sınırlar**

- Sepet sayfası boşken İngilizce mesajlar içeriyor: “Your cart is currently empty!” ve “New in store”. citeturn1view1turn15view3  
- `/odeme/` rotası bu incelemede `/sepet/`’e yönlendi. Bu davranış “sepet boş/oturum yok” durumuna bağlı olabilir; ancak içerik doğrulanamadığı için checkout form alanları **belirsiz** kabul edilmelidir. citeturn0view4turn1view1  
- “Sepete Ekle” linkleri query param ile çalışıyor (`?add-to-cart=<id>`). Ürün sayfası üzerinden denemelerde bu URL kalıbı doğrulandı (örn. `.../urun/keci-yogurdu/?add-to-cart=7312`). citeturn9view0  
- robots.txt’de `add-to-cart` içeren URL’ler taramaya kapatılmış. citeturn1view3  

**Medya (ürün görselleri) URL şeması — gözlemlenenler**

Ürün görselleri WordPress uploads altında, yıl/ay klasörüyle ve WebP formatında geliyor. Örnekler:

- `/wp-content/uploads/2026/02/keci-yogurdu-800x800.webp` ve thumbnail `/...-150x150.webp`. citeturn16view0turn16view1  
- `/wp-content/uploads/2026/02/yalin-yumurta-800x800.webp`. citeturn16view2  
- Bazı dosya adlarında büyük harf kullanımı var (`Koyun-Sutu-800x800.webp`); bu, yeni altyapıda case-sensitive dosya sistemlerinde “404 görsel” riskini artırır. citeturn16view3  

## Next.js storefront mimarisi ve sayfa bileşen tasarımı

Bu bölüm, **mevcut sayfa şablonlarını** bire bir karşılayacak şekilde Next.js tabanlı bir storefront önerir. Medusa entegrasyonu tarafında frontend’in doğrudan Admin API kullanması önerilmez; bunun yerine Store API (public) + gerektiğinde Next.js Route Handler “BFF” katmanı ile cookie/session yönetimi yapılır. (Bu bir tasarım kararıdır; site incelemesinden değil, mimari gerekliliklerden doğar.)

**Önerilen Next.js dizin yapısı (App Router)**

Aşağıdaki route yapısı, mevcut URL’leri korumaya odaklanır:

- `app/page.tsx` → ana sayfa  
- `app/urun/[handle]/page.tsx` → ürün detay  
- `app/urun-kategori/[handle]/page.tsx` → kategori liste  
- `app/sepet/page.tsx` → sepet  
- `app/odeme/page.tsx` → ödeme/checkout  
- `app/hesabim/page.tsx` → giriş/üye ol  
- `app/hesabim/siparisler/page.tsx` → siparişler (auth zorunlu)  
- `app/hesabim/odeme-yontemi/page.tsx` → ödeme yöntemleri (auth zorunlu)  
- `app/sik-sorulan-sorular/page.tsx`, `app/mesafeli-satis-sozlesmesi/page.tsx`, `app/gizlilik-ilkesi/page.tsx`, `app/hakkimizda/page.tsx`, `app/blog/page.tsx`, `app/iletisim/page.tsx` → statik içerik sayfaları (bu sayfalarda mevcut içerik **belirsiz** olduğu için placeholder + CMS entegrasyonu opsiyonu).

**Veri getirme stratejisi (ISR/SSG/SSR seçimi) — sayfa bazında**

- Ana sayfa, kategori sayfaları ve ürün detayları: **ISR (Incremental Static Regeneration)** veya “SSG + revalidate” önerilir. Gerekçe: katalog içeriği sık değişmeyebilir; performans ve SEO için statik render avantajlıdır.  
- Sepet ve checkout: **SSR veya client-side** (per-user state). Gerekçe: sepet state’i kullanıcıya özel; ayrıca mevcut sitede `add-to-cart` query paramı kullanımı var. citeturn9view0turn1view3  
- Hesap ve siparişler: **SSR/CSR + auth guard**. Mevcut sitede hesabım sayfası login/register formu gösteriyor; siparişler sayfası oturum yokken aynı forma düşüyor. citeturn1view2turn2view0turn2view1  

**Bileşen hiyerarşisi ve prop sözleşmeleri**

Mevcut sayfa şablonlarını karşılamak için önerilen ana bileşenler:

```mermaid
flowchart TB
  Layout[RootLayout]
  Layout --> Header
  Layout --> PageSlot[Page Content Slot]
  Layout --> Footer

  PageSlot --> HomePage
  PageSlot --> CategoryPage
  PageSlot --> ProductPage
  PageSlot --> CartPage
  PageSlot --> CheckoutPage
  PageSlot --> AccountPage

  HomePage --> ProductCarousel
  CategoryPage --> CategoryHeader
  CategoryPage --> SortBar
  CategoryPage --> ProductGrid
  ProductGrid --> ProductCard

  ProductPage --> Breadcrumbs
  ProductPage --> ImageGallery
  ProductPage --> ProductSummary
  ProductSummary --> PriceBlock
  ProductSummary --> AddToCartForm
  ProductPage --> ProductTabs
  ProductTabs --> DescriptionTab
  ProductTabs --> ExtraInfoTab
  ProductPage --> RelatedProducts
```

Aşağıdaki TypeScript arayüzleri, mevcut ekranda gördüğümüz alanları kapsayacak minimum prop setini tanımlar (özellikle “Ek bilgi” tabındaki menşei/teslimat/SKU ve “İlgili ürünler”). citeturn25view0turn25view1turn25view2turn25view5

```ts
// types/storefront.ts
export type Money = {
  currency: "TRY";
  amount: number; // storefront'ta görüntüleme için number; formatlama ayrı
};

export type ProductExtraInfo = {
  origin?: string;      // "Menşei: Diyarbakır" gibi (kaynak: ürün Ek bilgi)
  delivery?: string;    // "Sadece Diyarbakır içi – Aynı gün teslimat" gibi
  sku?: string;         // "Stok kodu: YGT-004" gibi
  categories?: Array<{ handle: string; title: string }>;
};

export type ProductImage = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
};

export type ProductCardModel = {
  id: string;
  handle: string;       // /urun/<handle> URL üretimi için
  title: string;
  price: Money;
  primaryImage?: ProductImage;
  categoryLabel?: string; // kart üstünde görünen kategori etiketi (Yoğurt/Peynir gibi)
};

export type ProductDetailModel = ProductCardModel & {
  descriptionHtml?: string;   // Açıklama tabı
  extraInfo?: ProductExtraInfo;
  images: ProductImage[];     // galeri
  relatedProducts: ProductCardModel[];
};

export type CategoryModel = {
  id: string;
  handle: string; // /urun-kategori/<handle>
  title: string;
  description?: string;
  productCount?: number; // "7 sonucun..." gibi metin üretimi için
};
```

**Sayfa şablonlarının mevcut site ile eşleşmesi (kritik UI ayrıntıları)**

- Ürün sayfasında “Açıklama / Ek bilgi” tabları, aynı bölümde “Menşei / Teslimat / Stok kodu / Kategoriler” alanları; sayfa üstünde “Sadece Diyarbakır İçi Aynı Gün Teslimat” vurgusu. citeturn25view0  
- Kategori sayfasında: kategori açıklaması, “Filtreleri Göster”, sıralama seçenekleri, ürün sayısı metni ve ürün kartı düzeni. citeturn15view2turn4view0turn15view5  
- Sepet sayfasında: boş sepet mesajı ve “New in store” ürün önerileri. citeturn15view3  
- Hesap sayfasında: giriş ve üye ol formları aynı sayfada; “Parolanızı mı unuttunuz?” linki; kayıt formunda “gizlilik ilkesi” bağlantısı. citeturn1view2  

**Erişilebilirlik ve responsive kararları**

- Mevcut sitedeki “Gezinmeye geç / İçeriğe atla” kısa yolları korunmalı ve Next.js layout’ta `skip-to-content` pattern’i uygulanmalı. citeturn19view0  
- Önerilen breakpoint seti (tasarım kararı): 360 / 480 / 768 / 1024 / 1280 / 1536.  
- Form alanlarında (hesap, checkout) label/aria ilişkisi, hata mesajı bağlama (`aria-describedby`) ve klavye navigasyonu zorunlu kabul kriteri olmalı.  
- Sepette mevcut İngilizce metinler (empty cart) Türkçe’ye normalize edilmeli veya i18n stratejisi tanımlanmalı. citeturn15view3  

## URL/redirect ve SEO koruma planı

**Slug koruması (en yüksek öncelik)**

Site gözleminde şu kritik durumlar var:

- Katalog rotaları: `/urun-kategori/<slug>/` ve `/urun/<slug>/`. citeturn0view1turn1view0  
- Slug çakışmaları: aynı isimli ürünlerde slug’a “-2” eklenmiş görünüyor. Örnek:  
  - Yoğurt: `keci-inek-karisik-2`, `koyun-inek-karisik-2`, `manda-inek-karisik-2` (içerikleri çekilemedi ama URL kalıbı doğrulandı). citeturn20view1turn20view3turn20view5  
  - Süt: `keci-inek-karisik`, `koyun-inek-karisik`, `manda-inek-karisik` (içerik ve şablon doğrulandı). citeturn21view1turn21view3turn22view1  

Bu nedenle Medusa’ya taşınan ürünlerde `handle` alanı, WordPress’teki slug ile **bire bir** set edilmelidir; aksi durumda 301 yönlendirme sayısı artar ve “-2” gibi çakışma çözümleri bozulabilir.

**Mevcut → hedef rota karşılaştırma tablosu (özet)**

| Mevcut rota | Hedef rota | Strateji |
|---|---|---|
| `/urun/<slug>/` | `/urun/<slug>/` | Bire bir koruma (önerilen). |
| `/urun-kategori/<slug>/` | `/urun-kategori/<slug>/` | Bire bir koruma (önerilen). |
| `/sepet/` | `/sepet/` | Bire bir koruma. |
| `/odeme/` | `/odeme/` | Bire bir koruma; mevcut davranış belirsiz olduğu için UI+guard Faz C’de. citeturn0view4 |
| `/hesabim/*` | `/hesabim/*` | Bire bir koruma + auth guard. citeturn2view0turn2view1 |
| Footer statik sayfalar | Aynı slug ile | İçerik belirsiz; placeholder + CMS opsiyonu. citeturn12view1turn12view2turn12view3turn12view4turn12view0 |

**Redirect gerektiren durumlar (tasarım kuralı)**

- Eğer teknik gerekçelerle yeni rotalar farklı olacaksa (örn. `/products/<slug>`), mutlaka `/urun/<slug>` → `/products/<slug>` 301 yapılmalı. Ancak mevcut sitede `/urun/` deseni çok net olduğu için önerilen yaklaşım bunun hiç yapılmamasıdır. citeturn1view0  
- “İade Bilgileri” link metni mevcut ama aynı ID üzerinden `/iletisim/`’e gittiği gözlemlendi; bu, bilgi mimarisinde çakışma/yanlış link olabilir. Bu sayfa için redirect haritası çıkarırken “metin→URL” ilişkisi ayrıca manuel doğrulanmalı. citeturn12view0turn19view0  

**SEO meta/structured data — mevcut durum ve belirsizlikler**

Bu araçla yapılan inceleme, sayfa `<head>` içindeki meta tag’leri (canonical, OG, JSON-LD) görünür biçimde çıkarmadı; dolayısıyla mevcut meta/structured data seti **belirsiz** kabul edilmelidir. Buna rağmen sayfa başlıkları (“Keçi Yoğurdu – Kaymak Yoğurt” gibi) görünür. citeturn1view0turn0view1  

robots.txt’de `add-to-cart` query’li URL’lerin engellendiği görülüyor; yeni sistemde de “state değiştirici” URL’lerin indekslenmesini önlemek için aynı mantık korunmalıdır. citeturn1view3turn9view0  

## Performans, caching ve görsel optimizasyon stratejisi

**Görsel stratejisi (mevcut uploads şemasına uyum)**

Mevcut sitede görseller `/wp-content/uploads/<YYYY>/<MM>/...webp` altında ve aynı görselin farklı boyutları mevcut (`800x800`, `150x150`). citeturn16view0turn16view1turn16view2 Bu durum frontend’de iki pratik seçenek doğurur:

1) **Geçiş döneminde görselleri mevcut domain’den tüketmek**: Next.js `Image` optimizasyonu için allowlist/remotePatterns tanımlanır ve görseller lazy-load edilir.  
2) **Görselleri Medusa’ya/objeye (S3/MinIO) taşıyıp CDN ile servis etmek**: Ancak URL’leri değiştirmek SEO ve içerik tutarlılığı açısından riskli olabilir; mümkünse CDN’de eski path yapısı taklit edilir (örn. `/wp-content/uploads/...` yolunu CDN origin’de de üretmek).

Önemli risk: dosya adlarında büyük-küçük harf farkı var (`Koyun-Sutu-800x800.webp`). Yeni storage/CDN katmanı case-sensitive ise URL aynen korunmazsa görsel 404 riski oluşur. citeturn16view3  

**Seçili cache katmanları (tasarım kararı)**

- Katalog (ürün/kategori) fetch’leri: server-side cache + TTL (ISR).  
- Sepet state’i: client-side cache (SWR/React Query) + optimistic update (Sepete Ekle). Mevcut sitede “Sepete Ekle” query param ile çalıştığı için yeni sistemde bunu UI seviyesinde button action’a taşımak ve URL’yi “state-free” tutmak önerilir. citeturn9view0turn1view3  

**SWR örneği (tasarım şablonu)**

```ts
import useSWR from "swr";

const fetcher = (url: string) => fetch(url, { credentials: "include" }).then(r => r.json());

export function useCart() {
  const { data, error, mutate, isLoading } = useSWR("/api/cart", fetcher, {
    revalidateOnFocus: true,
    dedupingInterval: 2000,
  });

  return { cart: data, error, mutate, isLoading };
}

// "Sepete Ekle" optimistic örneği:
export async function addToCart(productId: string, quantity: number) {
  // UI'da optimistic state, sonra POST
}
```

## Test, doğrulama ve fazlı zaman çizelgesi

**Test kapsamı (frontend-only)**

- **E2E**: ana sayfa → kategori → ürün → sepete ekle → sepet → ödeme (checkout) akışı. Checkout ekranı mevcut sitede içerik olarak doğrulanamadığı için “minimum smoke” senaryoları Faz C’de finalize edilir. citeturn0view4turn1view1turn9view0  
- **Görsel regresyon**: ürün grid ve ürün detay layout’ı (galeri + tablar + related products). citeturn1view0turn0view1  
- **Erişilebilirlik**: skip link, klavye navigasyonu, form label’ları (hesabım). citeturn19view0turn1view2  
- **SEO doğrulama**: URL’lerin 200/301 durumu, `add-to-cart` gibi non-indexable pattern’lerin robots/canonical ile kontrolü. citeturn1view3turn9view0  
- **Medya doğrulama**: örnek görsellerde 200 ve doğru render; özellikle büyük/küçük harf duyarlılığı. citeturn16view3turn16view0  

**Frontend fazları için Mermaid Gantt (öneri takvim)**

```mermaid
gantt
  dateFormat  YYYY-MM-DD
  title       Frontend Faz Planı (Öneri)
  excludes    weekends

  section Faz A: Denetim + İskelet
  Rota/slug envanteri + redirect taslağı   :a1, 2026-04-02, 3d
  Design system + component scaffolding    :a2, after a1, 4d

  section Faz B: Katalog
  Home + Category page (ISR/SSG)           :b1, 2026-04-11, 5d
  Product page (galeri/tab/related)        :b2, after b1, 5d

  section Faz C: Sepet + Ödeme
  Cart state + UI + i18n düzeltmeleri      :c1, 2026-04-23, 4d
  Checkout UI + API entegrasyonları        :c2, after c1, 5d

  section Faz D: Hesap
  Login/Register ekranı                    :d1, 2026-05-05, 3d
  Account subpages + auth guard            :d2, after d1, 4d

  section Faz E: SEO/Perf/Test
  Redirects + meta + structured data       :e1, 2026-05-14, 4d
  E2E/Visual/A11y testleri + CI            :e2, after e1, 5d
```

## Antigravity dosyaları: agent.md, task.md, implementation.md

Aşağıdaki üç dosya, **yalnızca frontend** kapsamı için hazırlanmıştır ve fazlara bölünmüş teslimat/acceptance kriterleri içerir.

```md
# agent.md — Frontend Migration Agent (Storefront)

## Misyon
WooCommerce frontend deneyimini (rota/slug, sayfa şablonları, görsel yapı, SEO görünür davranışlar) koruyarak Next.js tabanlı yeni storefront’u inşa etmek.
Kapsam dışı: backend migration, ödeme sağlayıcı backend entegrasyonu (yalnızca frontend yüzü ve çağrıları).

## Sorumluluklar

### Frontend Lead (Owner: @frontend_lead)
- URL/slug koruma stratejisini “source of truth” olarak yönetir.
- Next.js route mimarisi ve render stratejisini (SSR/ISR/CSR) belirler.
- Product/Category/Cart/Checkout/Account sayfalarının bileşen sözleşmelerini tanımlar.

### UI/UX Engineer (Owner: @uiux)
- Responsive grid ve breakpoint sistemini çıkarır.
- Ürün kartı, ürün detayı (tablar + galeri) ve form tasarımlarını standardize eder.
- Sepette görülen dil uyumsuzluklarını (EN/TR) normalize eder.

### QA (Owner: @qa_frontend)
- E2E senaryolarını yazar ve çalıştırır.
- Görsel regresyon ve erişilebilirlik kontrollerini koşar.
- SEO doğrulama checklist’ini uygular.

### DevOps (Owner: @devops_frontend)
- Frontend CI/CD ve preview environment’ları kurar.
- CDN/asset allowlist ve cache header stratejilerini uygular.
- Redirect/middleware kurallarının deploy sürecini yönetir.

## Yetkiler / Erişim İhtiyaçları
- Medusa Store API base URL (read).
- (Opsiyonel) Medusa auth/cookie mekanizması için frontend BFF route handler’lara erişim.
- DNS / reverse proxy / CDN ayarlarına deploy opsiyonu (redirect ve asset stratejisi için).

## İzleme Hook’ları (Frontend)
- 404 oranı ve en çok 404 alan URL listesi (özellikle /urun ve /urun-kategori).
- LCP/CLS metrikleri (ürün sayfaları).
- Görsel 404 oranı (özellikle case-sensitive dosya adları).
- Checkout route error oranı (Faz C sonrası).
```

```md
# task.md — Frontend Phased Task Plan

| Faz | İş | Owner | Input | Output | Effort (saat) | Acceptance |
|---|---|---|---|---|---:|---|
| Faz A | Mevcut rota/slug envanteri (urun/urun-kategori/hesabim/sepet) | @frontend_lead | Site rota listesi | routes.json | 6 | routes.json: tüm gözlenen rotalar + “belirsiz” işaretleri |
| Faz A | Slug çakışmalarını tespit (örn. -2) ve handle kuralı | @frontend_lead | Ürün URL örnekleri | slug_rules.md | 4 | “-2” gibi suffix’ler korunacak kuralı yazılı |
| Faz A | RootLayout + Header/Footer skeleton | @frontend_lead + @uiux | UI audit | çalışan layout | 8 | Header’da menü+sepet+hesap; footer link blokları render |
| Faz A | Skip-link ve temel a11y altyapısı | @uiux | Mevcut skip-link davranışı | a11y_baseline.md | 4 | Klavye ile “içeriğe atla” çalışır |
| Faz B | Home page: kategori bölümleri + ürün listeleri | @frontend_lead | Home içerik yapısı | /app/page.tsx | 10 | Home’da ürün grid/CTA görünür, mobil uyumlu |
| Faz B | Category page: açıklama + sort bar + grid | @frontend_lead + @uiux | Kategori sayfa yapısı | /app/urun-kategori/[handle] | 12 | Sort seçenekleri UI’da; ürün grid render |
| Faz B | Product page: galeri + tablar + ek bilgi | @frontend_lead + @uiux | Ürün sayfaları | /app/urun/[handle] | 16 | “Açıklama/Ek bilgi” tabları; Menşei/Teslimat/SKU gösterimi |
| Faz B | Related products bileşeni | @frontend_lead | Ürün sayfası örnekleri | RelatedProducts component | 6 | Ürün sayfalarında ilgili ürünler render |
| Faz C | Cart: state yönetimi + boş sepet ekranı | @frontend_lead | Sepet sayfası davranışı | /app/sepet | 12 | Boş sepet metinleri TR’ye normalize; ürün önerileri görünür |
| Faz C | Checkout: UI + form bileşenleri (alanlar belirsiz → placeholder) | @frontend_lead + @uiux | Mevcut checkout belirsizliği | /app/odeme | 14 | Minimum checkout shell + validation altyapısı |
| Faz D | Account: login/register formu | @frontend_lead + @uiux | Hesabım ekranı | /app/hesabim | 10 | Form alanları, hata mesajları, gizlilik linki |
| Faz D | Account subpages + auth guard | @frontend_lead | /hesabim/* rotaları | /app/hesabim/siparisler + /odeme-yontemi | 10 | Oturum yoksa login’e yönlendirme |
| Faz E | Redirect haritası + middleware | @frontend_lead + @devops_frontend | routes.json | middleware.ts + redirects | 8 | Kritik rotalar 200/301; 404 düşüşü |
| Faz E | SEO: metadata generator + canonical/OG/JSON-LD şablonları | @frontend_lead | Ürün/kategori modelleri | seo.ts | 12 | Ürün ve kategori sayfaları meta üretir |
| Faz E | Görsel stratejisi: remotePatterns + lazy loading | @frontend_lead + @devops_frontend | uploads path örnekleri | next.config.js | 6 | WebP görseller sorunsuz render, LCP iyileşir |
| Faz E | Test: E2E + a11y + visual | @qa_frontend | Staging | test raporu | 16 | E2E pass; a11y kritik hata yok; görsel snapshot stabil |

## Global Acceptance Kriterleri
- /urun/* ve /urun-kategori/* URL’leri bire bir korunur.
- “-2” ile ayrışan slug’lar bozulmaz.
- Sepet boş ekranı Türkçe ve tutarlı.
- Görseller 404 üretmez (özellikle büyük/küçük harf duyarlılığı).
```

```md
# implementation.md — Frontend Implementation Guide (Next.js Storefront)

## Repo ve Komutlar (Örnek)
- Node.js: 20+
- Paket yöneticisi: pnpm

```bash
pnpm install
pnpm dev
pnpm lint
pnpm test:e2e
```

## Ortam Değişkenleri
```bash
# Medusa Store API (public)
NEXT_PUBLIC_MEDUSA_STORE_URL=https://api.example.com

# Opsiyonel: Next.js BFF route handler secret
STOREFRONT_SESSION_SECRET=change-me

# Opsiyonel: Görsel kaynakları (geçiş dönemi)
NEXT_PUBLIC_ASSET_ORIGIN=https://kaymakyogurt.com
```

## Next.js Route Dosyaları (İskelet)

### app/urun/[handle]/page.tsx
```tsx
import { notFound } from "next/navigation";

type Props = { params: { handle: string } };

export const revalidate = 60; // ISR örneği

export default async function ProductPage({ params }: Props) {
  const { handle } = params;

  const res = await fetch(`${process.env.NEXT_PUBLIC_MEDUSA_STORE_URL}/store/products?handle=${handle}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) notFound();
  const data = await res.json();

  // TODO: map -> ProductDetailModel
  return (
    <main id="content">
      {/* Breadcrumbs, ImageGallery, ProductSummary, Tabs, RelatedProducts */}
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </main>
  );
}
```

### app/urun-kategori/[handle]/page.tsx
```tsx
type Props = { params: { handle: string }; searchParams: { sort?: string } };

export const revalidate = 120;

export default async function CategoryPage({ params, searchParams }: Props) {
  // TODO: category + products fetch
  return <main id="content">Category: {params.handle} Sort: {searchParams.sort}</main>;
}
```

### app/sepet/page.tsx
```tsx
"use client";

import { useCart } from "@/lib/useCart";

export default function CartPage() {
  const { cart, isLoading } = useCart();

  if (isLoading) return <main id="content">Yükleniyor…</main>;
  if (!cart || cart.items?.length === 0) {
    return (
      <main id="content">
        <h1>Sepet</h1>
        <p>Sepetiniz şu anda boş.</p>
        {/* "New in store" önerileri burada */}
      </main>
    );
  }

  return (
    <main id="content">
      <h1>Sepet</h1>
      {/* Cart items */}
    </main>
  );
}
```

### app/hesabim/page.tsx
```tsx
"use client";

export default function AccountPage() {
  return (
    <main id="content">
      <h1>Hesabım</h1>
      {/* Login + Register forms */}
    </main>
  );
}
```

## next.config.js (Örnek: görsel allowlist)
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "kaymakyogurt.com", pathname: "/wp-content/uploads/**" },
    ],
  },
};

module.exports = nextConfig;
```

## Redirect / Rewrite Örnekleri

### middleware.ts (Next.js)
```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const url = req.nextUrl;

  // Örnek: /odeme eski site gibi sepet boşsa /sepet'e yönlendir (business rule Faz C'de netleşecek)
  if (url.pathname === "/odeme" && !req.cookies.get("cart_id")) {
    url.pathname = "/sepet";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}
```

### Nginx (Örnek: canonical redirects)
```nginx
location /urun/ {
  # örnek: trailing slash normalize
  if ($request_uri ~ "^/urun/([^/]+)$") {
    return 301 /urun/$1/;
  }
}
```

## CI/CD (Örnek)
- PR → Preview deployment
- main branch → Staging
- tag → Production

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm test:e2e
pnpm build
pnpm start
```

## Doğrulama Komutları (Örnek)
```bash
# Kritik rotalar 200/301 dönüyor mu?
curl -I https://example.com/urun/keci-yogurdu/
curl -I https://example.com/urun-kategori/yogurt/
curl -I https://example.com/sepet/

# Görsel erişimi (case sensitivity kontrolü)
curl -I https://example.com/wp-content/uploads/2026/02/Koyun-Sutu-800x800.webp
```
```