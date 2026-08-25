import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  Ticket,
  MessageSquareText,
  Settings,
  LogOut,
  Store,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { logoutAction } from "@/app/actions/auth";

const NAV_ITEMS = [
  { href: "/yonetim", label: "Panel", icon: LayoutDashboard },
  { href: "/yonetim/siparisler", label: "Siparişler", icon: ShoppingCart },
  { href: "/yonetim/urunler", label: "Ürünler", icon: Package },
  { href: "/yonetim/kategoriler", label: "Kategoriler", icon: Tags },
  { href: "/yonetim/kuponlar", label: "Kuponlar", icon: Ticket },
  { href: "/yonetim/yorumlar", label: "Yorumlar", icon: MessageSquareText },
  { href: "/yonetim/ayarlar", label: "Ayarlar", icon: Settings },
];

export default async function AdminLayout({
  children,
}: LayoutProps<"/yonetim">) {
  // Asıl yetki kontrolü burada; proxy.ts yalnızca iyimser yönlendirme yapar.
  const admin = await requireAdmin();
  const pendingReviewCount = await prisma.review.count({ where: { isApproved: false } });

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-shell lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
          <Image
            src="/images/logo.jpeg"
            alt=""
            width={40}
            height={40}
            className="size-9 rounded-full"
          />
          <div>
            <p className="font-display text-sm tracking-[0.2em] text-ink">TRİKO</p>
            <p className="text-[0.625rem] tracking-[0.3em] text-ink-muted">
              YÖNETİM
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3">
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-linen hover:text-ink"
                >
                  <item.icon className="size-4" strokeWidth={1.5} />
                  {item.label}
                  {item.href === "/yonetim/yorumlar" && pendingReviewCount > 0 && (
                    <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-accent text-[0.65rem] font-medium text-white">
                      {pendingReviewCount > 9 ? "9+" : pendingReviewCount}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-border p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-linen hover:text-ink"
          >
            <Store className="size-4" strokeWidth={1.5} />
            Mağazaya dön
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-linen hover:text-danger"
            >
              <LogOut className="size-4" strokeWidth={1.5} />
              Çıkış yap
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1">
        {/* Mobil üst çubuk */}
        <div className="flex items-center justify-between border-b border-border bg-shell px-4 py-3 lg:hidden">
          <span className="font-display tracking-[0.2em] text-ink">
            BKY YÖNETİM
          </span>
          <Link href="/" className="text-xs text-ink-soft underline">
            Mağaza
          </Link>
        </div>

        <div className="border-b border-border px-6 py-3 text-right text-xs text-ink-muted">
          {admin.name} · {admin.email}
        </div>

        {/* Mobilde yan menü yerine yatay gezinme */}
        <nav className="border-b border-border px-4 py-2 lg:hidden">
          <ul className="flex gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block whitespace-nowrap rounded px-3 py-2 text-xs text-ink-soft hover:bg-shell"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
