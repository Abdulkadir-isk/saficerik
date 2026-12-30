"use client";

import { useCallback, useEffect, useRef } from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { CTA, ctaWithCount } from "@/lib/cta";
import type {
  BrandFacet,
  CatalogFacetsResult,
  MainCategoryFacet,
  SubcategoryFacet,
} from "@/lib/categories";
import type { Ingredient, PackagingSymbol } from "@/lib/types";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface CatalogFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedGroup: string;
  onGroupChange: (groupSlug: string) => void;
  selectedSubcategory: string;
  onSubcategoryChange: (subcategorySlug: string) => void;
  selectedBrand: string;
  onBrandChange: (brandSlug: string) => void;
  selectedSymbol: string;
  activeSymbol?: PackagingSymbol;
  onClearSymbol: () => void;
  selectedIngredient?: string;
  activeIngredient?: Ingredient;
  onClearIngredient?: () => void;
  facets: CatalogFacetsResult;
  activeGroupFacet?: MainCategoryFacet;
  activeSubcategoryFacet?: SubcategoryFacet;
  activeBrandFacet?: BrandFacet;
  activeSheetFilterCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  mobileFiltersOpen: boolean;
  onMobileFiltersOpenChange: (open: boolean) => void;
}

export default function CatalogFilters({
  searchQuery,
  onSearchChange,
  selectedGroup,
  onGroupChange,
  selectedSubcategory,
  onSubcategoryChange,
  selectedBrand,
  onBrandChange,
  selectedSymbol,
  activeSymbol,
  onClearSymbol,
  selectedIngredient = "",
  activeIngredient,
  onClearIngredient,
  facets,
  activeGroupFacet,
  activeSubcategoryFacet,
  activeBrandFacet,
  activeSheetFilterCount,
  hasActiveFilters,
  onResetFilters,
  mobileFiltersOpen,
  onMobileFiltersOpenChange,
}: CatalogFiltersProps) {
  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const sheetPanelRef = useRef<HTMLDivElement | null>(null);
  const mobileGroupRef = useRef<HTMLSelectElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const closeMobileFilters = useCallback(() => {
    onMobileFiltersOpenChange(false);
    requestAnimationFrame(() => {
      filterTriggerRef.current?.focus();
    });
  }, [onMobileFiltersOpenChange]);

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
        onMobileFiltersOpenChange(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleViewportChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleViewportChange);
    };
  }, [mobileFiltersOpen, closeMobileFilters, onMobileFiltersOpenChange]);

  const trimmedSearch = searchQuery.trim();

  return (
    <>
      {/* Kompakt Yapışkan Filtre Çubuğu (≥1024px tek satır 5 öğe, <1024px arama + "Filtreler" düğmesi) */}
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
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Ürün, marka veya etken ara..."
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas py-2 pl-9 pr-9 text-sm text-ink placeholder:text-stone transition-colors focus:border-brand focus:bg-surface"
            />
            {searchQuery && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  onSearchChange("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Aramayı temizle"
                className="absolute right-1 top-1/2 -translate-y-1/2"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>

          {/* Mobil & Tablet (<1024px): "Filtreler" düğmesi (seçili filtre sayısı rozetli) */}
          <Button
            ref={filterTriggerRef}
            variant={activeSheetFilterCount > 0 ? "primary" : "secondary"}
            size="sm"
            aria-expanded={mobileFiltersOpen}
            aria-controls="catalog-mobile-filter-sheet"
            aria-haspopup="dialog"
            data-testid="catalog-mobile-filter-trigger"
            onClick={() => onMobileFiltersOpenChange(!mobileFiltersOpen)}
            iconLeft={
              <SlidersHorizontal
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            }
            className="lg:hidden"
          >
            <span>{CTA.filters}</span>
            {activeSheetFilterCount > 0 && (
              <span
                data-testid="catalog-mobile-filter-count"
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-surface/20 px-1.5 font-mono text-[11px] font-semibold tabular-nums text-surface"
              >
                {activeSheetFilterCount}
              </span>
            )}
          </Button>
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
              onChange={(e) => onGroupChange(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
            >
              <option value="all">Tüm Ana Gruplar</option>
              {facets.groups.map((group) => (
                <option
                  key={group.slug}
                  value={group.slug}
                  disabled={group.count === 0}
                >
                  {group.name} ({group.count})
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
              onChange={(e) => onSubcategoryChange(e.target.value)}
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
                      {sub.name} ({sub.count})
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
              onChange={(e) => onBrandChange(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
            >
              <option value="all">Tüm Markalar</option>
              {facets.brands.map((brand) => (
                <option
                  key={brand.slug}
                  value={brand.slug}
                  disabled={brand.count === 0}
                >
                  {brand.name} ({brand.count})
                </option>
              ))}
            </select>
          </div>

          {/* 5) Sıfırla */}
          <Button
            variant="chip"
            size="sm"
            disabled={!hasActiveFilters}
            onClick={onResetFilters}
            iconLeft={
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            }
          >
            {CTA.reset}
          </Button>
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

          {selectedSymbol !== "" && (
            <>
              {(activeGroupFacet ||
                activeBrandFacet ||
                trimmedSearch !== "") && (
                <span aria-hidden="true" className="px-0.5 text-stone">
                  ·
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-wash px-2.5 py-0.5 font-medium text-brand">
                <span>
                  Sembol:{" "}
                  {activeSymbol ? activeSymbol.shortLabel : selectedSymbol}
                </span>
                <button
                  type="button"
                  onClick={onClearSymbol}
                  aria-label="Sembol filtresini kaldır"
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-brand/15"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            </>
          )}

          {selectedIngredient !== "" && (
            <>
              {(activeGroupFacet ||
                activeBrandFacet ||
                trimmedSearch !== "" ||
                selectedSymbol !== "") && (
                <span aria-hidden="true" className="px-0.5 text-stone">
                  ·
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-wash px-2.5 py-0.5 font-medium text-brand">
                <span>
                  İçerik:{" "}
                  {activeIngredient
                    ? activeIngredient.trName
                    : selectedIngredient}
                </span>
                {onClearIngredient && (
                  <button
                    type="button"
                    onClick={onClearIngredient}
                    aria-label="İçerik filtresini kaldır"
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-brand/15"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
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
              <Button
                size="icon"
                variant="secondary"
                onClick={closeMobileFilters}
                aria-label="Filtre panelini kapat"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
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
                  onChange={(e) => onGroupChange(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
                >
                  <option value="all">Tüm Ana Gruplar</option>
                  {facets.groups.map((group) => (
                    <option
                      key={group.slug}
                      value={group.slug}
                      disabled={group.count === 0}
                    >
                      {group.name} ({group.count})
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
                  onChange={(e) => onSubcategoryChange(e.target.value)}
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
                          {sub.name} ({sub.count})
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
                  onChange={(e) => onBrandChange(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
                >
                  <option value="all">Tüm Markalar</option>
                  {facets.brands.map((brand) => (
                    <option
                      key={brand.slug}
                      value={brand.slug}
                      disabled={brand.count === 0}
                    >
                      {brand.name} ({brand.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <Button
                variant="secondary"
                size="lg"
                disabled={!hasActiveFilters}
                onClick={onResetFilters}
                iconLeft={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                className="px-4"
              >
                {CTA.reset}
              </Button>

              <Button
                variant="primary"
                size="lg"
                onClick={closeMobileFilters}
                className="flex-1"
              >
                {ctaWithCount(CTA.showAll, facets.filteredProducts.length)}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
