"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  matchPrefixes?: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Etiket Analizi",
    href: "/",
  },
  {
    label: "Katalog",
    href: "/katalog",
    matchPrefixes: ["/katalog", "/marka", "/kategori"],
  },
  {
    label: "Kıyasla",
    href: "/kiyasla",
    matchPrefixes: ["/kiyasla"],
  },
  {
    label: "Muadil Bul",
    href: "/muadil",
    matchPrefixes: ["/muadil"],
  },
  {
    label: "Rutin",
    href: "/rutin",
    matchPrefixes: ["/rutin"],
  },
  {
    label: "Sözlük",
    href: "/sozluk",
    matchPrefixes: ["/sozluk", "/icerik"],
  },
  {
    label: "İşaretler",
    href: "/semboller",
    matchPrefixes: ["/semboller"],
  },
  {
    label: "Rafım",
    href: "/rafim",
    matchPrefixes: ["/rafim"],
  },
];

function isNavActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/") {
    return pathname === "/";
  }
  if (item.matchPrefixes) {
    return item.matchPrefixes.some((prefix) => pathname.startsWith(prefix));
  }
  return pathname.startsWith(item.href);
}

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8C5C8] bg-[#FAF5F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Sol: Safİçerik Logosu */}
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group inline-flex shrink-0 items-center gap-2 focus:outline-none"
          aria-label="Safİçerik Ana Sayfa"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A] transition-colors group-hover:border-[#C94A6A] group-hover:text-[#9B2242]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-serif text-2xl font-semibold tracking-tight text-[#3D1E2E]">
            Saf<em className="italic text-[#C94A6A] transition-colors group-hover:text-[#9B2242]">İçerik</em>
          </span>
        </Link>

        {/* Sağ: 1024px+ Dizüstü/Masaüstü Tek Satır Menü */}
        <nav
          aria-label="Ana menü"
          className="hidden flex-nowrap items-center gap-1 lg:flex xl:gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-medium transition-colors xl:px-3.5 xl:text-sm ${
                  active
                    ? "border border-[#E8C5C8] bg-[#FDF0F2] font-semibold text-[#C94A6A]"
                    : "text-[#6E495A] hover:bg-[#F4E7E6]/70 hover:text-[#3D1E2E]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobil & Tablet Hamburger Butonu */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
          className="inline-flex items-center justify-center rounded-lg border border-[#E8C5C8] bg-[#FFFFFF] p-2 text-[#3D1E2E] transition-colors hover:bg-[#FDF0F2] hover:text-[#C94A6A] lg:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobil & Tablet Açılır Menü */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobil ana menü"
          className="border-t border-[#E8C5C8] bg-[#FFFFFF] px-4 py-3 shadow-sm sm:px-6 lg:hidden"
        >
          <ul className="mx-auto flex max-w-7xl flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "border border-[#E8C5C8] bg-[#FDF0F2] font-semibold text-[#C94A6A]"
                        : "text-[#3D1E2E] hover:bg-[#F4E7E6]/60 hover:text-[#9B2242]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#C94A6A]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
