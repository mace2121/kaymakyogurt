# Kaymak Yogurt Storefront

Next.js App Router tabanli storefront uygulamasi. Bu proje Medusa backend ile bagli calisir ve yayin oncesi SEO, analytics, monitoring ve production env hazirliklarini icerir.

## Gelistirme

```bash
cd storefront
npm run dev
```

Storefront varsayilan olarak `http://localhost:3000` adresinde acilir.

## Temel Ortam Degiskenleri

`storefront/.env.template` dosyasini referans al:

```env
NEXT_PUBLIC_SITE_URL=https://www.kaymakyogurt.com

NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=
MEDUSA_BACKEND_URL=http://localhost:9000
MEDUSA_PUBLISHABLE_KEY=

NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_ENABLE_INTERNAL_ANALYTICS=false
MONITORING_ERROR_WEBHOOK_URL=
MONITORING_ANALYTICS_WEBHOOK_URL=
```

## Production Ozellikleri

- Sayfa bazli SEO metadata
- `sitemap.xml`
- `robots.txt`
- `manifest.webmanifest`
- Product, article ve breadcrumb JSON-LD schema
- Route-level ve global error boundary
- Env tabanli Google Analytics destegi
- Internal analytics webhook forwarding
- Client/runtime error reporting webhook forwarding
- Temel guvenlik header'lari

## Analytics ve Monitoring

### Google Analytics

GA4 kullanmak icin:

```env
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

### Internal Analytics

Page view verisini kendi endpoint'imiz uzerinden loglamak veya webhook'a aktarmak icin:

```env
NEXT_PUBLIC_ENABLE_INTERNAL_ANALYTICS=true
MONITORING_ANALYTICS_WEBHOOK_URL=https://your-endpoint.example.com/analytics
```

### Error Monitoring

Client error ve route/global error kayitlarini webhook'a gondermek icin:

```env
MONITORING_ERROR_WEBHOOK_URL=https://your-endpoint.example.com/errors
```

Webhook tanimli degilse olaylar server log'una duser.

## Komutlar

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

## Yayin Checklisti

- `NEXT_PUBLIC_SITE_URL` production domain ile tanimli
- Medusa backend ve publishable key production degerleri tanimli
- GA4 olcumu acik veya internal analytics webhook aktif
- Error monitoring webhook aktif
- `npm run lint` temiz
- `npm run typecheck` temiz
- `npm run build` temiz
- `robots.txt` ve `sitemap.xml` production domain ile kontrol edildi
- Temel ticaret akisi gercek cihazda test edildi
- Cookie, auth, sepet, checkout ve siparis akisi staging ortaminda dogrulandi
