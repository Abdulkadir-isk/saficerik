"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import FormulaFlagBadges from "@/components/FormulaFlagBadges";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import {
  PACKAGING_THEMES,
  resolvePackagingForm,
} from "@/components/packaging3d/packagingConfig";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { getParsedProductInci } from "@/lib/catalog";
import {
  buildCatalogSearchIndex,
  computeCatalogFacets,
} from "@/lib/categories";
import type { FormulaFlags } from "@/lib/formulaFlags";
import { getScoreTone } from "@/lib/scoreTone";
import { scoreIngredients } from "@/lib/scorer";
import {
  DEFAULT_USER_PREFERENCES,
  getStoredBlacklist,
  getStoredPreferences,
  subscribeBlacklist,
  subscribePreferences,
} from "@/lib/storage";
import {
  SKIN_PROFILE_LABELS,
  type BlacklistEntry,
  type ParsedIngredientItem,
  type Product,
  type ScoreResult,
  type SkinProfile,
} from "@/lib/types";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface CatalogBrowserProps {
  products: Product[];
  flagsByProductId: Record<string, FormulaFlags>;
}

function formatInciPreview(inci: string, maxItems = 6): {
  preview: string;
  remaining: number;
} {
  const parts = inci
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (parts.length <= maxItems) {
    return { preview: parts.join(", "), remaining: 0 };
  }

  return {
    preview: parts.slice(0, maxItems).join(", "),
    remaining: parts.length - maxItems,
  };
}

export default function CatalogBrowser({
  products,
  flagsByProductId,
}: CatalogBrowserProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const [profile, setProfile] = useState<SkinProfile>(
    DEFAULT_USER_PREFERENCES.profile
  );
  const [fragranceFree, setFragranceFree] = useState<boolean>(
    DEFAULT_USER_PREFERENCES.fragranceFree
  );
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);

  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const sheetPanelRef = useRef<HTMLDivElement | null>(null);
  const mobileGroupRef = useRef<HTMLSelectElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncBlacklist = () => setBlacklist(getStoredBlacklist());
    const syncPrefs = () => {
      const prefs = getStoredPreferences();
      setProfile(prefs.profile);
      setFragranceFree(prefs.fragranceFree);
    };

    syncBlacklist();
    syncPrefs();

    const unsubBlacklist = subscribeBlacklist(syncBlacklist);
    const unsubPrefs = subscribePreferences(syncPrefs);

    return () => {
      unsubBlacklist();
      unsubPrefs();
    };
  }, []);

  const closeMobileFilters = useCallback(() => {
    setMobileFiltersOpen(false);
    requestAnimationFrame(() => {
      filterTriggerRef.current?.focus();
    });
  }, []);

  // Mobil alt panel açıkken odak tuzağı, Escape ile kapanma, body kaydırma kilidi ve masaüstünde otomatik kapanma
  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      mobileGroupRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileFilters();
        return;
      }

      if (event.key === "Tab" && sheetPanelRef.current) {
        const focusables = Array.from(
          sheetPanelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileFiltersOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleViewportChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleViewportChange);
    };
  }, [mobileFiltersOpen, closeMobileFilters]);

  // Modül seviyesinde önbelleğe alınan INCI ayrıştırmasını kullan (her render'da yeniden ayrıştırma yok)
  const parsedByProductId = useMemo(() => {
    const map = new Map<string, ParsedIngredientItem[]>();
    for (const product of products) {
      map.set(product.id, getParsedProductInci(product));
    }
    return map;
  }, [products]);

  const packagingByProductId = useMemo(() => {
    const map = new Map<
      string,
      (typeof PACKAGING_THEMES)[keyof typeof PACKAGING_THEMES]
    >();
    for (const product of products) {
      const formId = resolvePackagingForm({
        categorySlug: product.categorySlug,
        categoryLabel: product.category,
        productName: product.name,
      });
      map.set(product.id, PACKAGING_THEMES[formId]);
    }
    return map;
  }, [products]);

  const scoresByProductId = useMemo(() => {
    const map = new Map<string, ScoreResult>();
    for (const product of products) {
      const parsed = parsedByProductId.get(product.id) ?? [];
      map.set(
        product.id,
        scoreIngredients(parsed, { profile, fragranceFree, blacklist })
      );
    }
    return map;
  }, [products, parsedByProductId, profile, fragranceFree, blacklist]);

  // Arama indeksi: marka, ad, kategori, INCI, Türkçe bileşen adları ve türetilmiş bulgular
  const productSearchIndex = useMemo(
    () =>
      buildCatalogSearchIndex(products, {
        parsedByProductId,
        flagsByProductId,
      }),
    [products, parsedByProductId, flagsByProductId]
  );

  // Çapraz filtreli dinamik sayaçlar (Marka sayıları: Arama + Ana/Alt Kategori; Ana/Alt Kategori sayıları: Arama + Marka)
  const facets = useMemo(
    () =>
      computeCatalogFacets(
        products,
        {
          searchQuery,
          groupSlug: selectedGroup,
          subcategorySlug: selectedSubcategory,
          brandSlug: selectedBrand,
        },
        productSearchIndex
      ),
    [
      products,
      searchQuery,
      selectedGroup,
      selectedSubcategory,
      selectedBrand,
      productSearchIndex,
    ]
  );

  const activeGroupFacet = useMemo(
    () =>
      selectedGroup !== "all"
        ? facets.groups.find((group) => group.slug === selectedGroup)
        : undefined,
    [facets.groups, selectedGroup]
  );

  const activeSubcategoryFacet = useMemo(
    () =>
      activeGroupFacet && selectedSubcategory !== "all"
        ? activeGroupFacet.subcategories.find(
            (sub) => sub.slug === selectedSubcategory
          )
        : undefined,
    [activeGroupFacet, selectedSubcategory]
  );

  const activeBrandFacet = useMemo(
    () =>
      selectedBrand !== "all"
        ? facets.brands.find((brand) => brand.slug === selectedBrand)
        : undefined,
    [facets.brands, selectedBrand]
  );

  const handleGroupChange = (nextGroup: string) => {
    setSelectedGroup(nextGroup);
    setSelectedSubcategory("all");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedGroup("all");
    setSelectedSubcategory("all");
    setSelectedBrand("all");
  };

  const activeSheetFilterCount =
    (selectedGroup !== "all" ? 1 : 0) +
    (selectedSubcategory !== "all" ? 1 : 0) +
    (selectedBrand !== "all" ? 1 : 0);

  const trimmedSearch = searchQuery.trim();
  const hasActiveFilters = trimmedSearch !== "" || activeSheetFilterCount > 0;
  const { filteredProducts } = facets;

  return (
    <PageContainer className="pb-10 pt-5 sm:pt-6">
      {/* 1. Kompakt Editöryal Başlık */}
      <header className="border-b border-hairline pb-4 sm:pb-5">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Marka &amp; Kategori Kataloğu
        </span>

        <div className="mt-1.5 flex flex-col gap-1 lg:flex-row lg:items-baseline lg:justify-between lg:gap-6">
          <h1 className="font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl lg:text-[34px] lg:leading-[1.12]">
            Katalog &amp; Markalar
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-stone sm:text-sm">
            Kozmetik ve dermokozmetik ürünleri marka, kategori veya etken
            maddeye göre süzün; analizden türetilmiş formül bulgularıyla
            karşılaştırın.
          </p>
        </div>
      </header>

      {/* 2. Kompakt Yapışkan Filtre Çubuğu (≥1024px tek satır 5 öğe, <1024px arama + "Filtreler" düğmesi) */}
      <section
        aria-label="Katalog filtreleri"
        data-testid="catalog-filter-bar"
        className="sticky top-[var(--header-h)] z-30 mt-4 rounded-2xl border border-hairline bg-surface/95 px-3 py-2.5 shadow-card backdrop-blur-md lg:flex lg:min-h-[64px] lg:items-center lg:gap-2 xl:gap-2.5"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {/* 1) Arama Girişi */}
          <div className="relative min-w-0 flex-1">
            <label htmlFor="catalog-search" className="sr-only">
              Ürün, marka veya etken ara
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ürün, marka veya etken ara..."
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas py-2 pl-9 pr-9 text-sm text-ink placeholder:text-stone transition-colors focus:border-brand focus:bg-surface"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Aramayı temizle"
                className="absolute right-1 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-stone transition-colors hover:bg-linen hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Mobil & Tablet (<1024px): "Filtreler" düğmesi (seçili filtre sayısı rozetli) */}
          <button
            ref={filterTriggerRef}
            type="button"
            aria-expanded={mobileFiltersOpen}
            aria-controls="catalog-mobile-filter-sheet"
            aria-haspopup="dialog"
            data-testid="catalog-mobile-filter-trigger"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors lg:hidden ${
              activeSheetFilterCount > 0
                ? "bg-brand text-surface hover:bg-brand-deep"
                : "bg-linen text-ink hover:bg-brand-wash hover:text-brand"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Filtreler</span>
            {activeSheetFilterCount > 0 && (
              <span
                data-testid="catalog-mobile-filter-count"
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-surface/20 px-1.5 font-mono text-[11px] font-semibold tabular-nums text-surface"
              >
                {activeSheetFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Masaüstü (≥1024px): Ana Kategori + Alt Kategori + Marka + Sıfırla (tek satır) */}
        <div className="hidden lg:flex lg:shrink-0 lg:items-center lg:gap-2 xl:gap-2.5">
          {/* 2) Ana Kategori */}
          <div className="w-[185px] xl:w-[215px]">
            <label htmlFor="catalog-group-desktop" className="sr-only">
              Ana kategori seç
            </label>
            <select
              id="catalog-group-desktop"
              value={selectedGroup}
              onChange={(e) => handleGroupChange(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
            >
              <option value="all">Tüm Ana Gruplar</option>
              {facets.groups.map((group) => (
                <option
                  key={group.slug}
                  value={group.slug}
                  disabled={group.count === 0}
                >
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3) Alt Kategori */}
          <div className="w-[180px] xl:w-[205px]">
            <label htmlFor="catalog-subcategory-desktop" className="sr-only">
              Alt kategori seç
            </label>
            <select
              id="catalog-subcategory-desktop"
              value={selectedSubcategory}
              disabled={!activeGroupFacet}
              onChange={(e) => setSelectedSubcategory(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface disabled:cursor-not-allowed disabled:bg-linen/70 disabled:text-stone"
            >
              {!activeGroupFacet ? (
                <option value="all">Önce ana grup seç</option>
              ) : (
                <>
                  <option value="all">Tüm {activeGroupFacet.name}</option>
                  {activeGroupFacet.subcategories.map((sub) => (
                    <option
                      key={sub.slug}
                      value={sub.slug}
                      disabled={sub.count === 0}
                    >
                      {sub.name}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          {/* 4) Marka */}
          <div className="w-[175px] xl:w-[205px]">
            <label htmlFor="catalog-brand-desktop" className="sr-only">
              Marka seç
            </label>
            <select
              id="catalog-brand-desktop"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
            >
              <option value="all">Tüm Markalar</option>
              {facets.brands.map((brand) => (
                <option
                  key={brand.slug}
                  value={brand.slug}
                  disabled={brand.count === 0}
                >
                  {brand.name}
                </option>
              ))}
            </select>
          </div>

          {/* 5) Sıfırla */}
          <button
            type="button"
            disabled={!hasActiveFilters}
            onClick={handleResetFilters}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-linen px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Sıfırla</span>
          </button>
        </div>
      </section>

      {/* Aktif Yol Rozet Satırı (herhangi bir filtre aktifken filtre çubuğunun hemen altında) */}
      {hasActiveFilters && (
        <div
          data-testid="catalog-active-path"
          aria-label="Aktif filtre yolu"
          className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-hairline bg-linen/55 px-3 py-2 text-xs text-stone"
        >
          <span className="font-semibold text-ink">Aktif yol:</span>

          {activeGroupFacet && (
            <span className="inline-flex items-center rounded-full bg-brand-wash px-2.5 py-0.5 font-medium text-brand">
              Ana Grup: {activeGroupFacet.name}
            </span>
          )}

          {activeGroupFacet && activeSubcategoryFacet && (
            <>
              <span aria-hidden="true" className="px-0.5 text-stone">
                →
              </span>
              <span className="inline-flex items-center rounded-full bg-brand-wash px-2.5 py-0.5 font-medium text-brand">
                Alt Kategori: {activeSubcategoryFacet.name}
              </span>
            </>
          )}

          {activeBrandFacet && (
            <>
              {activeGroupFacet && (
                <span aria-hidden="true" className="px-0.5 text-stone">
                  ·
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-surface px-2.5 py-0.5 font-medium text-ink ring-1 ring-inset ring-hairline">
                Marka: {activeBrandFacet.name}
              </span>
            </>
          )}

          {trimmedSearch !== "" && (
            <>
              {(activeGroupFacet || activeBrandFacet) && (
                <span aria-hidden="true" className="px-0.5 text-stone">
                  ·
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-surface px-2.5 py-0.5 font-medium text-ink ring-1 ring-inset ring-hairline">
                Arama: &ldquo;{trimmedSearch}&rdquo;
              </span>
            </>
          )}
        </div>
      )}

      {/* Mobil & Tablet (<1024px) Alt Panel (Bottom Sheet, odak tuzağı ve Escape ile kapanma) */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={closeMobileFilters}
            className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
          />

          <div
            ref={sheetPanelRef}
            id="catalog-mobile-filter-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-mobile-filter-title"
            className="fixed inset-x-0 bottom-0 z-10 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-hairline bg-surface p-5 pb-6 shadow-popover"
          >
            <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3.5">
              <div>
                <h2
                  id="catalog-mobile-filter-title"
                  className="font-display text-lg font-semibold text-ink"
                >
                  Katalog Filtreleri
                </h2>
                <p className="text-xs text-stone">
                  Ana grup, alt kategori ve marka seçerek sonuçları daraltın.
                </p>
              </div>
              <button
                type="button"
                onClick={closeMobileFilters}
                aria-label="Filtre panelini kapat"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linen text-ink transition-colors hover:bg-brand-wash hover:text-brand"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="catalog-group-mobile"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                >
                  Ana Kategori
                </label>
                <select
                  ref={mobileGroupRef}
                  id="catalog-group-mobile"
                  value={selectedGroup}
                  onChange={(e) => handleGroupChange(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
                >
                  <option value="all">Tüm Ana Gruplar</option>
                  {facets.groups.map((group) => (
                    <option
                      key={group.slug}
                      value={group.slug}
                      disabled={group.count === 0}
                    >
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="catalog-subcategory-mobile"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                >
                  Alt Kategori
                </label>
                <select
                  id="catalog-subcategory-mobile"
                  value={selectedSubcategory}
                  disabled={!activeGroupFacet}
                  onChange={(e) => setSelectedSubcategory(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface disabled:cursor-not-allowed disabled:bg-linen/70 disabled:text-stone"
                >
                  {!activeGroupFacet ? (
                    <option value="all">Önce ana grup seç</option>
                  ) : (
                    <>
                      <option value="all">Tüm {activeGroupFacet.name}</option>
                      {activeGroupFacet.subcategories.map((sub) => (
                        <option
                          key={sub.slug}
                          value={sub.slug}
                          disabled={sub.count === 0}
                        >
                          {sub.name}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="catalog-brand-mobile"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                >
                  Marka
                </label>
                <select
                  id="catalog-brand-mobile"
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
                >
                  <option value="all">Tüm Markalar</option>
                  {facets.brands.map((brand) => (
                    <option
                      key={brand.slug}
                      value={brand.slug}
                      disabled={brand.count === 0}
                    >
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                disabled={!hasActiveFilters}
                onClick={handleResetFilters}
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-linen px-4 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sıfırla</span>
              </button>

              <button
                type="button"
                onClick={closeMobileFilters}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-surface transition-colors hover:bg-brand-deep"
              >
                Sonuçları Gör ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Sonuç Sayısı & Seçili Marka/Kategori Sayfası Kısayolları */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <p aria-live="polite" className="text-xs text-stone">
          Gösterilen ürün:{" "}
          <strong className="font-mono font-semibold tabular-nums text-ink">
            {filteredProducts.length}
          </strong>
          <span className="mx-2 text-hairline" aria-hidden="true">
            ·
          </span>
          <span>
            Profil:{" "}
            <strong className="font-semibold text-ink">
              {SKIN_PROFILE_LABELS[profile]}
            </strong>
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-3">
          {selectedBrand !== "all" && (
            <Link
              href={`/marka/${selectedBrand}`}
              className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0"
            >
              <span>Marka Sayfasına Git</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          )}

          {selectedSubcategory !== "all" && (
            <Link
              href={`/kategori/${selectedSubcategory}`}
              className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0"
            >
              <span>Kategori Sayfasına Git</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      </div>

      {/* 4. 3 Sütunlu Kenarlıklı Ürün Kartları Izgarası */}
      {filteredProducts.length === 0 ? (
        <Card id="catalog-panel" className="mt-4 p-6 sm:p-8">
          <p className="font-serif text-xl font-medium text-ink">
            Eşleşen ürün bulunamadı
          </p>
          <p className="mt-1.5 text-sm text-stone">
            Arama terimini değiştirebilir veya filtreleri sıfırlayarak tüm
            kataloğa dönebilirsiniz.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
          >
            Filtreleri Sıfırla
          </button>
        </Card>
      ) : (
        <div
          id="catalog-panel"
          className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6"
        >
          {filteredProducts.map((product) => {
            const { preview, remaining } = formatInciPreview(product.inci, 6);
            const packagingTheme =
              packagingByProductId.get(product.id) ?? PACKAGING_THEMES.dropper;
            const scoreResult = scoresByProductId.get(product.id);
            const scoreTone = scoreResult
              ? getScoreTone(scoreResult.score, scoreResult.isReliable)
              : null;
            const flags = flagsByProductId[product.id];

            return (
              <Card
                as="article"
                interactive
                key={product.id}
                className="flex min-w-0 flex-col justify-between p-5 sm:p-6"
              >
                <div>
                  {/* Üst Rozet Satırı: Sol Ambalaj & Kategori / Sağ Canlı Profil Skoru */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/kategori/${product.categorySlug}`}
                      aria-label={`${product.category} kategorisi, ${packagingTheme.formLabel}`}
                      className="group inline-flex min-h-[44px] min-w-0 max-w-full items-center focus-visible:rounded-full lg:min-h-0"
                    >
                      <span
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink transition-opacity group-hover:opacity-90"
                        style={{
                          backgroundColor: packagingTheme.wash,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: packagingTheme.accent }}
                        />
                        <span className="truncate">
                          {product.category} · {packagingTheme.formLabel}
                        </span>
                      </span>
                    </Link>

                    {scoreResult && scoreTone && (
                      <span
                        aria-label={
                          scoreResult.isReliable
                            ? `${SKIN_PROFILE_LABELS[profile]} profili uyum skoru 100 üzerinden ${scoreResult.score}`
                            : `${SKIN_PROFILE_LABELS[profile]} profili için güvenilir skor üretilemedi`
                        }
                        title={
                          scoreResult.isReliable
                            ? `${SKIN_PROFILE_LABELS[profile]}: ${scoreResult.verdict}`
                            : "Güvenilir skor üretilemedi"
                        }
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums ${scoreTone.pill}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${scoreTone.dot}`}
                        />
                        <span>
                          {scoreResult.isReliable
                            ? `${scoreResult.score}/100`
                            : "—/100"}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center">
                    <Link
                      href={`/marka/${product.brandSlug}`}
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand underline-offset-4 hover:underline"
                    >
                      {product.brand}
                    </Link>
                  </div>

                  <h2 className="mt-1.5 font-serif text-xl font-medium leading-snug text-ink">
                    {product.name}
                  </h2>

                  {/* Analizden Türetilmiş Formül Bulgu Rozetleri (pazarlama iddiası yok) */}
                  {flags && (
                    <FormulaFlagBadges flags={flags} className="mt-3" />
                  )}

                  <div className="mt-3.5 rounded-xl bg-linen px-3.5 py-2.5">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                      INCI Önizlemesi
                    </span>
                    <p className="mt-1 break-words font-mono text-xs leading-relaxed text-stone">
                      {preview}
                      {remaining > 0 && (
                        <span className="ml-1.5 font-sans text-[11px] font-medium text-terracotta-ink">
                          +{remaining} bileşen
                        </span>
                      )}
                    </p>
                  </div>

                  <ProductSymbolRow symbols={product.symbols} />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Link
                    href={`/kiyasla?a=${product.slug}`}
                    aria-label={`${product.brand} ${product.name} ürününü kıyasla`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0 lg:min-w-0"
                  >
                    Kıyasla
                  </Link>

                  <Link
                    href={`/?product=${product.slug}`}
                    aria-label={`${product.brand} ${product.name} etiketini çözümle`}
                    className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
                  >
                    <span>Etiketi Çözümle</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
