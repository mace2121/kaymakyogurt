# Kaymak Yogurt QA Checklist

## Otomatik Smoke

PowerShell ile temel kontrol:

```powershell
.\scripts\qa-smoke.ps1 -PublishableKey "MEDUSA_PUBLISHABLE_KEY"
```

Bu smoke artik su akislari da dogrular:
- Auth session endpoint
- Kayit ol -> adres ekle -> adres guncelle -> session uzerinden kalicilik
- Medusa cart -> shipping -> payment -> complete order

Tarayici uzerinden e2e smoke:

```bash
cd storefront
npm run qa:e2e
```

## Manual Checkout

- Ana sayfa aciliyor ve hero, bloklar, footer sorunsuz render oluyor.
- Urun kartlari masaustunde ve mobilde beklenen grid ile aciliyor.
- Sepete ekle, adet artir, adet azalt, sil akislari calisiyor.
- Checkout sayfasinda `Giris yap` ve `Misafir olarak devam et` secenekleri dogru davranıyor.
- Adres kaydi, teslimat secimi ve odeme secimi ile siparis tamamlanabiliyor.
- Basarili siparis sonrasi siparis numarasi gorunuyor.

## Auth ve Hesabim

- Kayit ol ve giris yap akislari calisiyor.
- Adres ekle ve duzenle sonrasi veriler sayfa yenilenince korunuyor.
- Header hesap durumu sayfa yenilemeden guncelleniyor.
- Cikis yap tiklandiginda session temizleniyor.
- Sifremi unuttum akisi preview veya SMTP ile tetikleniyor.
- Hesabim, siparislerim, adreslerim ve odeme tercihleri gercek veri gosteriyor.

## Icerik ve Admin

- Header, footer, hero slider ve ana sayfa bloklari adminden duzenlenebiliyor.
- Iletisim talepleri admin moderasyon ekranina dusuyor.
- Yorumlar adminde gorunuyor ve yanitlanabiliyor.
- Haberler ve sabit icerik sayfalari storefrontta dogru aciliyor.

## Mobil

- Header drawer ve alt sabit navigasyon calisiyor.
- Urun kartlari mobilde 2'li grid gorunuyor.
- Sepet sayfasi mobilde kompakt liste olarak aciliyor.
- Hero slider mobilde sade gorunuyor; ornek urun kolonu gizli.
- Footer ve hesap alanlari mobilde tasma yapmiyor.
- Playwright mobil emulasyon testleri gecti.

## Son Canli Kontrol

- Production env degerleri dolduruldu.
- SMTP ayarlari girildi veya preview mod yerine gercek mail servisi baglandi.
- Analytics ve monitoring endpointleri aktif.
- `robots.txt`, `sitemap.xml` ve metadata alanlari dogrulandi.
- Gercek fiziksel cihazlarda iOS Safari ve Android Chrome manuel kontrol edildi.
- Medusa admin ve storefront ayrica SSL arkasinda test edildi.
