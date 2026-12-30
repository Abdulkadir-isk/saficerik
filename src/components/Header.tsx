"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Clock, Menu, X } from "lucide-react";
import PageContainer from "@/components/ui/PageContainer";
import { useShelfItems } from "@/hooks/useStoredCollection";
import { handleRovingKeyDown } from "@/lib/roving";
import { SITE_STATS } from "@/lib/siteStats";

const INGREDIENT_COUNT = SITE_STATS.ingredientCount;

interface SubNavItem {
  label: string;
  href: string;
  description: string;
  matchPrefixes: string[];
}

const TOOL_ITEMS: SubNavItem[] = [
  {
    label: "Kıyasla & Muadil Bul",
    href: "/kiyasla",
    description:
      "İki formülü yan yana kıyaslayın veya ağırlıklı INCI örtüşmesiyle muadil bulun",
    matchPrefixes: ["/kiyasla", "/muadil"],
  },
  {
    label: "Rutin Kontrolü",
    href: "/rutin",
    description: "Sabah ve akşam aktif maddeleri arasındaki çakışma testi",
    matchPrefixes: ["/rutin"],
  },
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
  {
    label: "Metodoloji",
    href: "/hakkinda",
    description: "0–100 skorlama kuralları, bilimsel kaynaklar ve gizlilik",
    matchPrefixes: ["/hakkinda", "/gizlilik", "/kaynaklar"],
  },
];

function matchesAnyPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

export default function Header() {
  const pathname = usePathname();
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { shelfItems, ready: shelfReady } = useShelfItems();
  const shelfCount = shelfReady ? shelfItems.length : null;
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const toolsTriggerRef = useRef<HTMLButtonElement | null>(null);
  const toolsPopoverRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Sayfa değiştiğinde açık menüleri kapat
  useEffect(() => {
    setToolsOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Dış tıklama ve Escape tuşu ile masaüstü açılır menüyü kapat
  useEffect(() => {
    if (!toolsOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        desktopNavRef.current &&
        !desktopNavRef.current.contains(event.target as Node)
      ) {
        setToolsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setToolsOpen(false);
        toolsTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [toolsOpen]);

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
  const isShelfActive = pathname.startsWith("/rafim");

  const handleToolsTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!toolsOpen) {
        setToolsOpen(true);
        requestAnimationFrame(() => {
          toolsPopoverRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
        });
      } else {
        toolsPopoverRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 h-[var(--header-h)] w-full border-b border-hairline bg-canvas/95 backdrop-blur-md">
      <PageContainer className="flex h-full items-center justify-between gap-3 sm:gap-6">
        {/* Sol: Çerçevesiz Editöryal Safİçerik Wordmark */}
        <Link
          href="/"
          className="group inline-flex min-h-[44px] shrink-0 items-center gap-0.5"
          aria-label="Safİçerik Ana Sayfa"
        >
          <span className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-[26px]">
            Saf
            <span className="text-brand transition-colors group-hover:text-terracotta-ink">
              İçerik
            </span>
          </span>
        </Link>

        {/* Orta (1024px+): 2 Düz Bağlantı + 1 Araçlar Açılır Menüsü (+ Sağda Rafım) */}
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
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand"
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
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand"
              />
            )}
          </Link>

          {/* Tekil Araçlar Açılır Menüsü */}
          <div className="relative flex h-full items-center">
            <button
              ref={toolsTriggerRef}
              id="desktop-nav-tools-trigger"
              type="button"
              aria-expanded={toolsOpen}
              aria-controls="nav-popover-tools"
              onClick={() => setToolsOpen((prev) => !prev)}
              onKeyDown={handleToolsTriggerKeyDown}
              className={`relative inline-flex h-full items-center gap-1.5 text-sm transition-colors focus-visible:outline-offset-[-2px] ${
                isToolsActive || toolsOpen
                  ? "font-semibold text-ink"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              <span>Araçlar</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-3.5 w-3.5 text-stone transition-transform duration-150 ${
                  toolsOpen ? "rotate-180 text-ink" : ""
                }`}
              />
              {isToolsActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand"
                />
              )}
            </button>

            {toolsOpen && (
              <div
                ref={toolsPopoverRef}
                id="nav-popover-tools"
                aria-labelledby="desktop-nav-tools-trigger"
                onKeyDown={(e) =>
                  handleRovingKeyDown(e, "a", false, "vertical")
                }
                className="absolute left-1/2 top-full w-80 -translate-x-1/2 pt-2"
              >
                <div className="divide-y divide-hairline/70 rounded-2xl bg-surface p-2 shadow-popover">
                  {TOOL_ITEMS.map((item) => {
                    const active = matchesAnyPrefix(
                      pathname,
                      item.matchPrefixes
                    );
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setToolsOpen(false)}
                        className="group flex items-start justify-between gap-3 rounded-xl px-3.5 py-3 transition-colors hover:bg-linen focus-visible:bg-linen"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            {active && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-brand"
                              />
                            )}
                            <span
                              className={`text-sm ${
                                active
                                  ? "font-semibold text-brand"
                                  : "font-medium text-ink group-hover:text-brand group-focus-visible:text-brand"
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
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone opacity-0 transition-[opacity,transform,color] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand group-hover:opacity-100 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-brand group-focus-visible:opacity-100"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Sağ: Rafım Düz Bağlantısı & Mobil Menü Düğmesi */}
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
                ? "bg-brand text-surface"
                : "bg-linen text-ink hover:bg-brand-wash hover:text-brand"
            }`}
          >
            <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>Rafım</span>
            {shelfCount !== null && shelfCount > 0 && (
              <span
                className={`font-mono text-xs tabular-nums ${
                  isShelfActive ? "text-surface/85" : "text-brand"
                }`}
              >
                ({shelfCount})
              </span>
            )}
          </Link>

          {/* Mobil & Tablet (< 1024px) Çerçevesiz Menü Butonu */}
          <button
            ref={mobileMenuTriggerRef}
            id="mobile-nav-menu-trigger"
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-linen text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </PageContainer>

      {/* Mobil & Tablet (< 1024px) Çekmece — Masaüstü ile Birebir Aynı Hedef Seti, Ayrı ID Alanı */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-labelledby="mobile-nav-menu-trigger"
          className="border-t border-hairline bg-canvas pb-6 pt-4 lg:hidden"
        >
          <PageContainer className="space-y-5">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Ana Sayfalar
              </span>
              <ul className="mt-1.5 divide-y divide-hairline">
                <li>
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm transition-colors ${
                      isAnalyzeActive
                        ? "font-semibold text-brand"
                        : "font-medium text-ink hover:text-brand"
                    }`}
                  >
                    <span>Etiket Analizi</span>
                    {isAnalyzeActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-brand"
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
                        ? "font-semibold text-brand"
                        : "font-medium text-ink hover:text-brand"
                    }`}
                  >
                    <span>Katalog</span>
                    {isCatalogActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-brand"
                      />
                    )}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/rafim"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm transition-colors ${
                      isShelfActive
                        ? "font-semibold text-brand"
                        : "font-medium text-ink hover:text-brand"
                    }`}
                  >
                    <span>
                      Rafım
                      {shelfCount !== null && shelfCount > 0
                        ? ` (${shelfCount})`
                        : ""}
                    </span>
                    {isShelfActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-brand"
                      />
                    )}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Araçlar &amp; Rehber
              </span>
              <ul className="mt-1.5 divide-y divide-hairline">
                {TOOL_ITEMS.map((item) => {
                  const active = matchesAnyPrefix(pathname, item.matchPrefixes);
                  return (
                    <li key={`mobile-${item.href}`}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="group flex min-h-[44px] flex-col justify-center py-2.5 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-sm transition-colors ${
                              active
                                ? "font-semibold text-brand"
                                : "font-medium text-ink group-hover:text-brand"
                            }`}
                          >
                            {item.label}
                          </span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-brand"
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
          </PageContainer>
        </nav>
      )}
    </header>
  );
}
