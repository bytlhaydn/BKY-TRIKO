import Image from "next/image";
import Link from "next/link";

const shopLinks = [
  { label: "Tüm Ürünler", href: "/urunler" },
  { label: "Kazak", href: "/kategori/kazak" },
  { label: "Hırka", href: "/kategori/hirka" },
  { label: "Yelek", href: "/kategori/yelek" },
  { label: "Elbise", href: "/kategori/elbise" },
];

const helpLinks = [
  { label: "Sipariş Takibi", href: "/siparis-takip" },
  { label: "Kargo ve Teslimat", href: "/kargo-ve-teslimat" },
  { label: "İade ve Değişim", href: "/iade-ve-degisim" },
  { label: "Sıkça Sorulan Sorular", href: "/sss" },
  { label: "İletişim", href: "/iletisim" },
];

const legalLinks = [
  { label: "Mesafeli Satış Sözleşmesi", href: "/mesafeli-satis-sozlesmesi" },
  { label: "Gizlilik ve KVKK", href: "/gizlilik-politikasi" },
  { label: "Teslimat ve İade Koşulları", href: "/teslimat-ve-iade" },
];

export function SiteFooter() {
  return (
    <footer>
      {/* Geçiş şeridi. from-transparent olduğu için üstündeki bölümün rengi
          ne olursa olsun ona karışıp alt bilgi tonuna bağlanır; sayfalar
          arasında ayrı ayrı ayar gerekmiyor. Kenarlık çizgisi yok. */}
      <div
        aria-hidden
        className="h-20 bg-gradient-to-b from-transparent to-linen"
      />

      <div className="bg-linen">
        <div className="container-page grid gap-10 pb-14 pt-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/logo.jpeg"
              alt="BKY Triko"
              width={52}
              height={52}
              className="size-12 rounded-full"
            />
            <span className="font-display text-sm tracking-[0.28em] text-ink">
              BKY TRİKO
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
            Yumuşak dokulu, uzun ömürlü triko parçalar. Her modelimiz sınırlı
            sayıda üretilir.
          </p>
        </div>

          <FooterColumn title="Alışveriş" links={shopLinks} />
          <FooterColumn title="Yardım" links={helpLinks} />
          <FooterColumn title="Kurumsal" links={legalLinks} />
        </div>

        {/* En alt şerit: marka yeşili. Sayfanın kapanışını logoya bağlar. */}
        <div className="bg-brand-dark text-white/80">
          <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs sm:flex-row">
            <p>© {new Date().getFullYear()} BKY Triko. Tüm hakları saklıdır.</p>
            <p>Güvenli ödeme altyapısı iyzico tarafından sağlanmaktadır.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h2 className="eyebrow">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-ink-soft transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
