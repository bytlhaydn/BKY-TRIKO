import Link from "next/link";
import { Heart, LogOut, MapPin, Package, User } from "lucide-react";

import { requireAuth } from "@/lib/dal";
import { logoutAction } from "@/app/actions/auth";

const NAV_ITEMS = [
  { href: "/hesabim", label: "Hesabım", icon: User },
  { href: "/hesabim/siparisler", label: "Siparişlerim", icon: Package },
  { href: "/hesabim/adresler", label: "Adreslerim", icon: MapPin },
  { href: "/hesabim/favoriler", label: "Favorilerim", icon: Heart },
];

export default async function AccountLayout({
  children,
}: LayoutProps<"/hesabim">) {
  const user = await requireAuth("/hesabim");

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl text-ink">Hesabım</h1>
      <p className="mt-1 text-sm text-ink-muted">
        {user.name} · {user.email}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Hesap menüsü">
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-shell hover:text-ink"
                >
                  <item.icon className="size-4" strokeWidth={1.5} />
                  {item.label}
                </Link>
              </li>
            ))}
            {user.role === "ADMIN" && (
              <li>
                <Link
                  href="/yonetim"
                  className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-brand-dark transition-colors hover:bg-shell"
                >
                  Yönetim Paneli
                </Link>
              </li>
            )}
            <li>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-shell hover:text-danger"
                >
                  <LogOut className="size-4" strokeWidth={1.5} />
                  Çıkış yap
                </button>
              </form>
            </li>
          </ul>
        </nav>

        <div>{children}</div>
      </div>
    </div>
  );
}
