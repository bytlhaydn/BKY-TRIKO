import Image from "next/image";
import Link from "next/link";
import { PackageCheck, RefreshCw, ShieldCheck } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getFeaturedProducts } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { ParticleField } from "@/components/particle-field";

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    getFeaturedProducts(8),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, imageUrl: true },
    }),
  ]);

  return (
    <>
      {/* --- Hero --- */}
      {/* -mt-25: başlığın yüksekliği kadar yukarı çekilir (duyuru şeridi 2.25rem
          + başlık satırı 4rem). Böylece fotoğraf başlığın da arkasına geçip
          ekranı gerçekten baştan sona kaplar. */}
      <section className="relative isolate -mt-25 flex min-h-svh items-center overflow-hidden">
        <Image
          src="/images/background.jpg"
          alt="BKY Triko mağazasında askıda sergilenen triko kazak ve hırkalar"
          fill
          priority
          sizes="100vw"
          quality={85}
          className="-z-20 object-cover object-center"
        />

        {/* Metin perdesi: soldan sağa açılır, fotoğrafın sağ tarafı görünür
            kalır. Tek bir degrade kullanılıyor — daha önce burada hem düz
            arka plan rengi hem degrade vardı, ikisi üst üste binince fotoğraf
            çamurlaşıyordu. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/88 via-ink/80 to-ink/72 md:via-ink/55 md:to-ink/15"
        />

        {/* Üst perde: saydam başlıktaki yazı ve ikonlar okunur kalsın */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-44 bg-gradient-to-b from-ink/60 to-transparent"
        />

        {/* Alt geçiş: hero, sayfa zeminine çizgi olmadan karışır */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-cream"
        />

        <div className="container-page relative w-full pb-28 pt-36">
          <div className="max-w-xl">
            <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-white/80">
              Sonbahar / Kış Koleksiyonu
            </p>

            {/* font-medium: temel katmandaki h1 kuralı 600 veriyor, italik
                serif o ağırlıkta hantallaşıyor. tracking-normal: aynı kuralın
                negatif harf aralığını sıfırlar; serifin italiği sıkışmamalı. */}
            <h1 className="mt-5 font-hero text-5xl font-medium italic leading-[1.08] tracking-normal text-white sm:text-6xl md:text-7xl">
              Her ilmekte
              <br />
              bir sıcaklık
            </h1>

            <p className="mt-6 max-w-md text-base leading-relaxed text-white/90">
              Yün karışımlı ipliklerle, ilmek ilmek örülen triko parçalar.
              Yıkandıkça formunu koruyan, yıllarca giyilen modeller.
            </p>

            {/* Cam etkisi: fotoğrafı kapatmayan saydam zemin + bulanıklık.
                Kenarlık kalınlığı ikisini ayırıyor — soldaki ana eylem. */}
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/urunler"
                className="border border-white/70 bg-white/12 px-8 py-4 text-sm tracking-wide text-white backdrop-blur-md transition-colors duration-300 hover:bg-white hover:text-ink"
              >
                Koleksiyonu Keşfet
              </Link>
              <Link
                href="/kategori/kazak"
                className="border border-white/30 bg-white/5 px-8 py-4 text-sm tracking-wide text-white backdrop-blur-md transition-colors duration-300 hover:border-white/70 hover:bg-white/15"
              >
                Kazak Modelleri
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* --- Kategoriler --- */}
      {categories.length > 0 && (
        <section className="container-page py-20 md:py-24">
          <SectionHeading eyebrow="Koleksiyon" title="Kategoriler" />

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/kategori/${category.slug}`}
                className="group relative aspect-[4/5] overflow-hidden bg-shell"
              >
                <Image
                  src={category.imageUrl ?? "/images/placeholder-product.svg"}
                  alt={category.name}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                />

                {/* Alttan yukarı koyulaşan perde: yazı her fotoğrafta okunur */}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent"
                />

                <div className="absolute inset-x-4 bottom-4">
                  <span className="font-display text-lg text-white">
                    {category.name}
                  </span>
                  {/* Marka yeşili çizgi: üzerine gelince açılır */}
                  <span
                    aria-hidden
                    className="mt-1.5 block h-px w-8 bg-brand transition-all duration-500 group-hover:w-16"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* --- Öne çıkan ürünler --- */}
      {/* Zemin buradan itibaren kademeli olarak koyulaşıyor; sayfa aşağı
          indikçe krem tondan kabuk tonuna geçiyor. */}
      <section className="relative">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-b from-cream to-shell"
        />

        <div className="container-page pb-24 pt-4 md:pb-28">
          <div className="flex items-end justify-between gap-4">
            <SectionHeading eyebrow="Seçtiklerimiz" title="Öne Çıkan Ürünler" />
            <Link
              href="/urunler"
              className="shrink-0 border-b border-brand/40 pb-0.5 text-sm text-ink-soft transition-colors hover:border-brand hover:text-ink"
            >
              Tümünü gör
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-5">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="mt-10 text-sm text-ink-muted">
              Henüz öne çıkan ürün eklenmedi.
            </p>
          )}
        </div>
      </section>

      {/* --- Güven şeridi --- */}
      {/* Parçacıklar burada: düz zemin üzerinde okunuyorlar, hero'daki
          fotoğrafın üstünde ise görsel gürültü yaratıyorlardı.
          Kenarlık yok — üst ve alt kenarlar degrade ile komşu bölümlere
          karışıyor, böylece sayfada kesik çizgiler oluşmuyor. */}
      <section className="relative overflow-hidden bg-shell">
        <ParticleField className="absolute inset-0 size-full" density={0.8} />

        {/* Üstte kabuk tonundan başlayıp saydama geçen ince örtü */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-shell to-transparent"
        />
        {/* Altta alt bilgiye doğru koyulaşan geçiş */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-linen"
        />

        <div className="relative container-page grid gap-8 py-16 sm:grid-cols-3">
          <ValueProp
            icon={<PackageCheck className="size-6" strokeWidth={1.5} />}
            title="Hızlı Kargo"
            description="Saat 14:00 öncesi siparişler aynı gün kargoda."
          />
          <ValueProp
            icon={<RefreshCw className="size-6" strokeWidth={1.5} />}
            title="14 Gün İade"
            description="Beğenmezsen koşulsuz iade hakkın var."
          />
          <ValueProp
            icon={<ShieldCheck className="size-6" strokeWidth={1.5} />}
            title="Güvenli Ödeme"
            description="3D Secure ile korumalı iyzico altyapısı."
          />
        </div>
      </section>
    </>
  );
}

/** Bölüm başlıkları için ortak düzen: üst etiket + başlık + marka çizgisi. */
function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl text-ink md:text-3xl">{title}</h2>
      <span aria-hidden className="mt-3 block h-px w-12 bg-brand" />
    </div>
  );
}

function ValueProp({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-4">
      {/* İkon yeşil bir daire içinde: şerit boyunca marka rengi tekrar eder */}
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand-dark">
        {icon}
      </span>
      <div>
        <h3 className="text-sm font-medium text-ink">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{description}</p>
      </div>
    </div>
  );
}
