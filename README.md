# BKY Triko

Triko mağazası için e-ticaret sitesi. Müşteri vitrini, yönetim paneli ve
iyzico ödeme entegrasyonu tek Next.js projesi içinde.

## Teknolojiler

| Katman | Seçim |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Dil | TypeScript |
| Arayüz | Tailwind CSS v4 |
| Veritabanı | PostgreSQL + Prisma 7 |
| Oturum | Auth.js v5 (credentials + JWT) |
| Ödeme | iyzico Ödeme Formu (3D Secure) |

## Kurulum

```bash
npm install
```

### 1. Veritabanını başlat

Geliştirme için Prisma'nın yerel Postgres sunucusu yeterli. **Ayrı bir
terminalde açık kalmalı:**

```bash
npx prisma dev --name bky-triko
```

Komut çıktısındaki `DATABASE_URL` değerini `.env` dosyasına yazın (port
değişebilir).

### 2. Şemayı uygula ve örnek veriyi yükle

```bash
npx prisma migrate dev
npx tsx prisma/seed.ts
```

Seed şunları oluşturur:

- **Yönetici:** `admin@bkytriko.com` / `Admin1234`
- **Örnek müşteri:** `musteri@example.com` / `Musteri1234`
- 4 kategori, 6 ürün ve beden/renk varyantları
- `HOSGELDIN10` kuponu (%10, min. 500 TL)

> Canlıya almadan önce yönetici şifresini mutlaka değiştirin.

### 3. Geliştirme sunucusu

```bash
npm run dev
```

- Vitrin: http://localhost:3000
- Yönetim paneli: http://localhost:3000/yonetim

## Ortam değişkenleri

`.env` dosyasındaki alanlar:

| Değişken | Açıklama |
| --- | --- |
| `DATABASE_URL` | PostgreSQL bağlantı adresi |
| `AUTH_SECRET` | Oturum imzalama anahtarı |
| `NEXT_PUBLIC_SITE_URL` | Sitenin tam adresi (ödeme dönüşü için kritik) |
| `IYZICO_API_KEY` / `IYZICO_SECRET_KEY` | iyzico anahtarları |
| `IYZICO_BASE_URL` | Sandbox veya canlı uç nokta |

Yeni bir `AUTH_SECRET` üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## iyzico entegrasyonu

Ödeme akışı:

1. Müşteri `/odeme` formunu doldurur.
2. Sipariş `PENDING` olarak kaydedilir ve **stok rezerve edilir**.
3. iyzico ödeme sayfasına yönlendirilir (kart bilgisi bize hiç gelmez).
4. iyzico, `/api/odeme/callback` adresine geri döner.
5. Callback'ten gelen veriye güvenilmez; `checkoutForm.retrieve` ile
   ödeme sağlayıcıya tekrar sorulur ve **HMAC imzası doğrulanır**.
6. Başarılıysa sipariş `PAID` olur, sepet boşaltılır; başarısızsa
   rezerve edilen stok geri verilir ve sipariş iptal edilir.

Sandbox anahtarları https://sandbox-merchant.iyzipay.com adresinden alınır.
Canlıya geçerken `IYZICO_BASE_URL` değerini `https://api.iyzipay.com` yapın.

Ödeme sağlayıcısı `src/lib/payment/types.ts` içindeki arayüz üzerinden
soyutlandı; PayTR veya başka bir sağlayıcıya geçmek için yalnızca yeni bir
adaptör yazıp `src/lib/payment/index.ts` içinde değiştirmek yeterli.

## Proje yapısı

```
src/
  app/
    actions/          # Server action'lar (sepet, ödeme, yönetim)
    api/
      auth/           # Auth.js uçları
      odeme/callback/ # iyzico dönüş noktası
    yonetim/          # Yönetim paneli
    hesabim/          # Müşteri hesap alanı
  components/         # Arayüz bileşenleri
  lib/
    payment/          # Ödeme sağlayıcısı soyutlaması
    dal.ts            # Yetki kontrolü (asıl güvenlik sınırı)
    cart.ts           # Sepet mantığı
    money.ts          # Kuruş bazlı para aritmetiği
  proxy.ts            # Next 16 proxy (iyimser yönlendirme)
prisma/
  schema.prisma       # Veritabanı şeması
  seed.ts             # Örnek veri
```

## Mimari notlar

- **Para hesapları kuruş cinsinden tamsayı** ile yapılır (`src/lib/money.ts`).
  Float aritmetiği sipariş toplamlarında kuruş farkı yaratır.
- **Yetki kontrolü `src/lib/dal.ts` içindedir.** `proxy.ts` yalnızca çerez
  varlığına bakan iyimser bir yönlendirme yapar; korunan her veri erişimi
  DAL'dan geçer ve rol veritabanından okunur.
- **Sipariş kalemleri kopyalanır.** Ürün adı, fiyatı ve SKU sipariş anında
  sabitlenir; katalog değişse de geçmiş siparişler bozulmaz.
- **Ürünler silinmez, pasife çekilir.** Geçmiş siparişlerin bağlantısı korunur.
- **Stok varyant seviyesinde** tutulur ve koşullu `updateMany` ile düşülür;
  iki müşteri son ürünü aynı anda alamaz.

## Yapılacaklar

- [ ] Sipariş e-postaları (e-posta altyapısı hazır, sipariş şablonu yazılmadı)
- [ ] Kargo firması API entegrasyonu (şu an takip no elle giriliyor)
- [ ] E-fatura entegrasyonu (Paraşüt/Bizim Hesap)
- [ ] Yasal metinlerin firma bilgileriyle doldurulması ve hukuki kontrolü
- [ ] ETBİS kaydı (yasal zorunluluk)

## Sorun giderme

**`P1017 ConnectionClosed` / sayfalar 500 veriyor**

Yerel veritabanı sunucusu durmuştur. `npx prisma dev --name bky-triko`
komutunun ayrı bir terminalde açık olduğundan emin olun.

**`ERROR Lock file is already being held`**

Veritabanı sunucusu düzgün kapanmadan sonlandırıldıysa bayat bir kilit kalır.
Kilit klasörünü silip tekrar deneyin:

```powershell
Remove-Item "$env:LOCALAPPDATA\prisma-dev-nodejs\Data\durable-streams\bky-triko\server.lock.lock" -Recurse -Force
```

**`npm run build` sırasında dev sunucusu bozuluyor**

İkisi de `.next` klasörünü kullanır. Build almadan önce dev sunucusunu
durdurun, sonra yeniden başlatın.

## Görsel yükleme

Ürün görselleri panelden doğrudan yüklenebilir. Yükleme ucu (`/api/yukle`)
yalnızca yöneticiye açıktır; dosya türü hem MIME hem içerik imzasıyla
doğrulanır, boyut 5 MB ile sınırlıdır ve dosya adı istemciden alınmaz.

Varsayılan depolama `public/uploads` klasörüdür (`src/lib/storage/local.ts`).

> **Vercel'e çıkacaksanız dikkat:** Vercel'de dosya sistemi kalıcı değildir,
> yüklenen görseller sonraki dağıtımda kaybolur. Kendi sunucunuzda
> barındırıyorsanız sorun yok. Vercel için `StorageProvider` arayüzünü
> uygulayan bir Cloudinary/S3 adaptörü yazıp `src/lib/storage/index.ts`
> içinde değiştirin.

## E-posta

`src/lib/mail.ts` nodemailer üzerinden SMTP ile gönderim yapar. SMTP bilgileri
`.env` içinde tanımlı değilse e-posta gönderilmez, içeriği **konsola yazılır** —
böylece şifre sıfırlama gibi akışlar mail sunucusu olmadan da test edilebilir.
