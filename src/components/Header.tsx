"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Clock, Menu, X } from "lucide-react";
import { getAllIngredients } from "@/lib/data";
import { getStoredShelf, subscribeShelf } from "@/lib/storage";

const INGREDIENT_COUNT = getAllIngredients().length;

interface SubNavItem {
  label: string;
  href: string;
  description: string;
  matchPrefixes: string[];
}

const TOOL_ITEMS: SubNavItem[] = [
  {
    label: "Ürün Kıyasla",
    href: "/kiyasla",
    description: "İki formülün skor ve etken farklarını yan yana inceleyin",
    matchPrefixes: ["/kiyasla"],
  },
  {
    label: "Muadil Bulucu",
    href: "/muadil",
    description: "Ağırlıklı INCI örtüşmesiyle en yakın formül alternatifleri",
    matchPrefixes: ["/muadil"],
  },
  {
    label: "Rutin Kontrolü",
    href: "/rutin",
    description: "Sabah ve akşam aktif maddeleri arasındaki çakışma testi",
    matchPrefixes: ["/rutin"],
  },
];

const GUIDE_ITEMS: SubNavItem[] = [
  {
    label: "İçerik Sözlüğü",
    href: "/sozluk",
    description: `${INGREDIENT_COUNT} kozmetik bileşenin sade Türkçe monografisi`,
    matchPrefixes: ["/sozluk", "/icerik"],
  },
  {
    label: "Ambalaj İşaretleri",
    href: "/semboller",
    description: "PAO açık kavanoz, UVA halkası ve sertifika sembolleri",
    matchPrefixes: ["/semboller"],
  },
];

type DropdownKey = "tools" | "guide" | null;

function matchesAnyPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

export default function Header() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shelfCount, setShelfCount] = useState<number | null>(null);
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const toolsTriggerRef = useRef<HTMLButtonElement | null>(null);
  const guideTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);

  // SSR-safe localStorage PAO raf sayacı okuma
  useEffect(() => {
    const syncShelfCount = () => {
      setShelfCount(getStoredShelf().length);
    };
    syncShelfCount();
    return subscribeShelf(syncShelfCount);
  }, []);

  // Sayfa değiştiğinde açık menüleri kapat
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Dış tıklama ve Escape tuşu ile masaüstü açılır menüyü kapat
  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        desktopNavRef.current &&
        !desktopNavRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const activeTrigger =
          openDropdown === "tools"
            ? toolsTriggerRef.current
            : guideTriggerRef.current;
        setOpenDropdown(null);
        activeTrigger?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);

  // Escape tuşu ile mobil çekmeceyi kapat ve odağı tetikleyici düğmeye döndür
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        mobileMenuTriggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const isAnalyzeActive = pathname === "/";
  const isCatalogActive = matchesAnyPrefix(pathname, [
    "/katalog",
    "/marka",
    "/kategori",
  ]);
  const isToolsActive = TOOL_ITEMS.some((item) =>
    matchesAnyPrefix(pathname, item.matchPrefixes)
  );
  const isGuideActive = GUIDE_ITEMS.some((item) =>
    matchesAnyPrefix(pathname, item.matchPrefixes)
  );
  const isShelfActive = pathname.startsWith("/rafim");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-hairline bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-10 xl:px-12">
        {/* Sol: Çerçevesiz Editöryal Safİçerik Wordmark */}
        <Link
          href="/"
          className="group inline-flex min-h-[44px] shrink-0 items-center gap-0.5"
          aria-label="Safİçerik Ana Sayfa"
        >
          <span className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-[26px]">
            Saf
            <span className="text-botanical transition-colors group-hover:text-terracotta-ink">
              İçerik
            </span>
          </span>
        </Link>

        {/* Orta (1024px+): 4 Sakin Editöryal Bağlantı */}
        <nav
          ref={desktopNavRef}
          aria-label="Ana menü"
          className="hidden h-full items-center gap-7 lg:flex xl:gap-9"
        >
          <Link
            href="/"
            className={`relative flex h-full items-center text-sm transition-colors focus-visible:outline-offset-[-2px] ${
              isAnalyzeActive
                ? "font-semibold text-ink"
                : "font-medium text-stone hover:text-ink"
            }`}
          >
            <span>Etiket Analizi</span>
            {isAnalyzeActive && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-botanical"
              />
            )}
          </Link>

          <Link
            href="/katalog"
            className={`relative flex h-full items-center text-sm transition-colors focus-visible:outline-offset-[-2px] ${
              isCatalogActive
                ? "font-semibold text-ink"
                : "font-medium text-stone hover:text-ink"
            }`}
          >
            <span>Katalog</span>
            {isCatalogActive && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-botanical"
              />
            )}
          </Link>

          {/* Araçlar Açılır Menü */}
          <div className="relative flex h-full items-center">
            <button
              ref={toolsTriggerRef}
              type="button"
              aria-expanded={openDropdown === "tools"}
              aria-controls="nav-popover-tools"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "tools" ? null : "tools"))
              }
              className={`relative inline-flex h-full items-center gap-1.5 text-sm transition-colors focus-visible:outline-offset-[-2px] ${
                isToolsActive || openDropdown === "tools"
                  ? "font-semibold text-ink"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              <span>Araçlar</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3.5 w-3.5 text-stone transition-transform duration-150 ${
                  openDropdown === "tools" ? "rotate-180 text-ink" : ""
                }`}
              />
              {isToolsActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-botanical"
                />
              )}
            </button>

            {openDropdown === "tools" && (
              <div
                id="nav-popover-tools"
                className="absolute left-1/2 top-full w-80 -translate-x-1/2 pt-2"
              >
                <div className="divide-y divide-hairline/70 rounded-2xl bg-surface p-2 shadow-[0_18px_44px_-12px_rgba(24,24,22,0.14)]">
                  {TOOL_ITEMS.map((item) => {
                    const active = matchesAnyPrefix(
                      pathname,
                      item.matchPrefixes
                    );
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="group flex items-start justify-between gap-3 rounded-xl px-3.5 py-3 transition-colors hover:bg-linen focus-visible:bg-linen"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            {active && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-botanical"
                              />
                            )}
                            <span
                              className={`text-sm ${
                                active
                                  ? "font-semibold text-botanical"
                                  : "font-medium text-ink group-hover:text-botanical group-focus-visible:text-botanical"
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-stone">
                            {item.description}
                          </p>
                        </div>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone opacity-0 transition-[opacity,transform,color] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-botanical group-hover:opacity-100 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-botanical group-focus-visible:opacity-100"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Rehber Açılır Menü */}
          <div className="relative flex h-full items-center">
            <button
              ref={guideTriggerRef}
              type="button"
              aria-expanded={openDropdown === "guide"}
              aria-controls="nav-popover-guide"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "guide" ? null : "guide"))
              }
              className={`relative inline-flex h-full items-center gap-1.5 text-sm transition-colors focus-visible:outline-offset-[-2px] ${
                isGuideActive || openDropdown === "guide"
                  ? "font-semibold text-ink"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              <span>Rehber</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3.5 w-3.5 text-stone transition-transform duration-150 ${
                  openDropdown === "guide" ? "rotate-180 text-ink" : ""
                }`}
              />
              {isGuideActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-botanical"
                />
              )}
            </button>

            {openDropdown === "guide" && (
              <div
                id="nav-popover-guide"
                className="absolute left-1/2 top-full w-80 -translate-x-1/2 pt-2"
              >
                <div className="divide-y divide-hairline/70 rounded-2xl bg-surface p-2 shadow-[0_18px_44px_-12px_rgba(24,24,22,0.14)]">
                  {GUIDE_ITEMS.map((item) => {
                    const active = matchesAnyPrefix(
                      pathname,
                      item.matchPrefixes
                    );
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="group flex items-start justify-between gap-3 rounded-xl px-3.5 py-3 transition-colors hover:bg-linen focus-visible:bg-linen"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            {active && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-botanical"
                              />
                            )}
                            <span
                              className={`text-sm ${
                                active
                                  ? "font-semibold text-botanical"
                                  : "font-medium text-ink group-hover:text-botanical group-focus-visible:text-botanical"
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-stone">
                            {item.description}
                          </p>
                        </div>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone opacity-0 transition-[opacity,transform,color] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-botanical group-hover:opacity-100 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-botanical group-focus-visible:opacity-100"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Sağ (+1): Masaüstü Rafım Kişisel Aksiyonu & Mobil Kontroller */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/rafim"
            aria-label={
              shelfCount !== null && shelfCount > 0
                ? `Ürün Rafım (${shelfCount} kayıtlı ürün)`
                : "Ürün Rafım (PAO Sayacı)"
            }
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors sm:px-4 lg:min-h-[40px] ${
              isShelfActive
                ? "bg-botanical text-surface"
                : "bg-linen text-ink hover:bg-botanical-wash hover:text-botanical"
            }`}
          >
            <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>Rafım</span>
            {shelfCount !== null && shelfCount > 0 && (
              <span
                className={`font-mono text-xs tabular-nums ${
                  isShelfActive ? "text-surface/85" : "text-botanical"
                }`}
              >
                ({shelfCount})
              </span>
            )}
          </Link>

          {/* Mobil & Tablet (< 1024px) Çerçevesiz Menü Butonu */}
          <button
            ref={mobileMenuTriggerRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-linen text-ink transition-colors hover:bg-botanical-wash hover:text-botanical lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobil & Tablet (< 1024px) Editöryal Çekmece — Çerçevesiz Yatay Çizgiler */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobil ana menü"
          className="border-t border-hairline bg-canvas px-4 pb-6 pt-4 sm:px-6 lg:hidden"
        >
          <div className="mx-auto max-w-[1440px] space-y-5">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Keşfet &amp; Analiz
              </span>
              <ul className="mt-1.5 divide-y divide-hairline">
                <li>
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm transition-colors ${
                      isAnalyzeActive
                        ? "font-semibold text-botanical"
                        : "font-medium text-ink hover:text-botanical"
                    }`}
                  >
                    <span>Etiket Analizi</span>
                    {isAnalyzeActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-botanical"
                      />
                    )}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/katalog"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm transition-colors ${
                      isCatalogActive
                        ? "font-semibold text-botanical"
                        : "font-medium text-ink hover:text-botanical"
                    }`}
                  >
                    <span>Ürün &amp; Marka Kataloğu</span>
                    {isCatalogActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-botanical"
                      />
                    )}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Formül Araçları
              </span>
              <ul className="mt-1.5 divide-y divide-hairline">
                {TOOL_ITEMS.map((item) => {
                  const active = matchesAnyPrefix(pathname, item.matchPrefixes);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="group flex min-h-[44px] flex-col justify-center py-2.5 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-sm transition-colors ${
                              active
                                ? "font-semibold text-botanical"
                                : "font-medium text-ink group-hover:text-botanical"
                            }`}
                          >
                            {item.label}
                          </span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-botanical"
                            />
                          )}
                        </div>
                        <span className="text-xs text-stone">
                          {item.description}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                İçerik Rehberi &amp; Kişisel
              </span>
              <ul className="mt-1.5 divide-y divide-hairline">
                {GUIDE_ITEMS.map((item) => {
                  const active = matchesAnyPrefix(pathname, item.matchPrefixes);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm transition-colors ${
                          active
                            ? "font-semibold text-botanical"
                            : "font-medium text-ink hover:text-botanical"
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-botanical"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/rafim"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm transition-colors ${
                      isShelfActive
                        ? "font-semibold text-botanical"
                        : "font-medium text-ink hover:text-botanical"
                    }`}
                  >
                    <span>
                      Ürün Rafım (PAO Sayacı)
                      {shelfCount !== null && shelfCount > 0
                        ? ` · ${shelfCount}`
                        : ""}
                    </span>
                    {isShelfActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-botanical"
                      />
                    )}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
