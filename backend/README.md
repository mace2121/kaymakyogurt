# Kaymak Yogurt Medusa Backend

Bu klasor, `Medusa v2.13.5` ile calisan backend uygulamasini icerir.

## Mevcut Durum

- Medusa backend ve admin ayaga kalkiyor.
- Lokal PostgreSQL, proje icindeki `.postgres/` klasorunde portable olarak calisiyor.
- Storefront katalog, settings, content, news, review ve contact endpoint'leri bagli.
- Siparis, sifre sifirlama ve iletisim talepleri icin mail akislari hazir.

## Hizli Baslangic

```bash
cd backend
npm run db:start
npm run db:status
npm run dev
```

Storefront ayri olarak:

```bash
cd storefront
npm run dev
```

## Onizleme Adresleri

- Storefront: `http://localhost:3000`
- Medusa backend: `http://localhost:9000`
- Medusa admin: `http://localhost:9000/app`

## Yardimci Komutlar

- `npm run db:start`: portable PostgreSQL surecini baslatir.
- `npm run db:stop`: portable PostgreSQL surecini durdurur.
- `npm run db:status`: veritabaninin baglanti kabul edip etmedigini gosterir.
- `npm run dev`: Medusa backend gelistirme sunucusunu baslatir.
- `npm run build`: backend ve admin bundle'larini uretir.
- `npm run seed`: storefront icin temel katalog ve ayarlari tekrar yukler.

## Mail Akislari

Su akislarda e-posta gonderimi hazir:

- Sifre sifirlama
- Iletisim formu bildirimi
- Siparis alindi bilgilendirmesi

Mail sistemi iki modda calisir:

- `SMTP_HOST` tanimliysa gercek SMTP ile gonderim yapar.
- `SMTP_HOST` bos birakilirsa gelistirme ortaminda preview/log modu kullanir.

Gerekli env alanlari:

```env
STOREFRONT_URL=http://localhost:3000
MEDUSA_BACKEND_URL=http://localhost:9000
MAIL_FROM=Kaymak Yogurt <no-reply@kaymakyogurt.com>
MAIL_REPLY_TO=destek@kaymakyogurt.com
MAIL_ADMIN_TO=destek@kaymakyogurt.com
MAIL_ORDER_ADMIN_TO=
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
```

## Notlar

- Bu portable PostgreSQL kurulumu gelistirme ortami icindir.
- Production icin ayri yonetilen PostgreSQL ve SMTP servisi kullanilmalidir.
- Storefront tarafindaki production env ve yayin checklist'i `storefront/README.md` icinde tutulur.
