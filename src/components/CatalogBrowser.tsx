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
import { VISIBLE_CATALOG_SCOPES } from "@/lib/constants";
import type { FormulaFlags } from "@/lib/formulaFlags";
import { normalizeInciKey } from "@/lib/parser";
import { handleRovingKeyDown } from "@/lib/roving";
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
  type ProductScope,
  type ScoreResult,
  type SkinProfile,
} from "@/lib/types";

type ScopeFilter = ProductScope | "all";

const SCOPE_LABELS: Record<ProductScope, string> = {
  kozmetik: "Kozmetik & Dermokozmetik",
  hijyen: "Kişisel Hijyen",
  temizlik: "Ev Temizlik",
};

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
  const visibleScopes = VISIBLE_CATALOG_SCOPES;
  const showScopeTabs = visibleScopes.length > 1;
  const defaultScope: ScopeFilter = visibleScopes[0] ?? "kozmetik";

  const [selectedScope, setSelectedScope] = useState<ScopeFilter>(defaultScope);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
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
  const mobileCategoryRef = useRef<HTMLSelectElement | null>(null);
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
      mobileCategoryRef.current?.focus();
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
  const productSearchIndex = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) {
      const parsed = parsedByProductId.get(product.id) ?? [];
      const trTerms = parsed
        .map((p) =>
          p.ingredient
            ? `${p.ingredient.trName} ${p.ingredient.aliases.join(" ")}`
            : ""
        )
        .join(" ");
      const flagTerms = (flagsByProductId[product.id]?.badges ?? [])
        .map((b) => b.label)
        .join(" ");

      const combined = normalizeInciKey(
        `${product.brand} ${product.name} ${product.category} ${product.inci} ${trTerms} ${flagTerms}`
      );
      map.set(product.id, combined);
    }
    return map;
  }, [products, parsedByProductId, flagsByProductId]);

  const visibleProducts = useMemo(() => {
    const allowed = new Set<ProductScope>(visibleScopes);
    return products.filter((product) => allowed.has(product.scope));
  }, [products, visibleScopes]);

  const scopedProducts = useMemo(() => {
    if (!showScopeTabs || selectedScope === "all") return visibleProducts;
    return visibleProducts.filter((product) => product.scope === selectedScope);
  }, [visibleProducts, selectedScope, showScopeTabs]);

  const availableCategories = useMemo(() => {
    const map = new Map<
      string,
      { slug: string; name: string; count: number }
    >();
    for (const product of scopedProducts) {
      const current = map.get(product.categorySlug);
      if (current) {
        current.count += 1;
      } else {
        map.set(product.categorySlug, {
          slug: product.categorySlug,
          name: product.category,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name, "tr")
    );
  }, [scopedProducts]);

  const availableBrands = useMemo(() => {
    const map = new Map<
      string,
      { slug: string; name: string; count: number }
    >();
    for (const product of scopedProducts) {
      const current = map.get(product.brandSlug);
      if (current) {
        current.count += 1;
      } else {
        map.set(product.brandSlug, {
          slug: product.brandSlug,
          name: product.brand,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name, "tr")
    );
  }, [scopedProducts]);

  const handleScopeChange = (nextScope: ScopeFilter) => {
    setSelectedScope(nextScope);

    const nextPool =
      nextScope === "all"
        ? visibleProducts
        : visibleProducts.filter((p) => p.scope === nextScope);

    if (
      selectedCategory !== "all" &&
      !nextPool.some((p) => p.categorySlug === selectedCategory)
    ) {
      setSelectedCategory("all");
    }

    if (
      selectedBrand !== "all" &&
      !nextPool.some((p) => p.brandSlug === selectedBrand)
    ) {
      setSelectedBrand("all");
    }
  };

  const handleResetFilters = () => {
    setSelectedScope(defaultScope);
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedBrand("all");
  };

  const activeSheetFilterCount =
    (selectedCategory !== "all" ? 1 : 0) + (selectedBrand !== "all" ? 1 : 0);

  const hasActiveFilters =
    (showScopeTabs && selectedScope !== defaultScope) ||
    searchQuery.trim() !== "" ||
    activeSheetFilterCount > 0;

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeInciKey(searchQuery);

    return scopedProducts.filter((product) => {
      if (
        selectedCategory !== "all" &&
        product.categorySlug !== selectedCategory
      ) {
        return false;
      }

      if (selectedBrand !== "all" && product.brandSlug !== selectedBrand) {
        return false;
      }

      if (normalizedQuery) {
        const haystack = productSearchIndex.get(product.id) ?? "";
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [
    scopedProducts,
    selectedCategory,
    selectedBrand,
    searchQuery,
    productSearchIndex,
  ]);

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

        {/* Çoklu kapsam açıldığında (VISIBLE_CATALOG_SCOPES.length > 1) faz sekmeleri */}
        {showScopeTabs && (
          <div
            role="tablist"
            onKeyDown={(e) =>
              handleRovingKeyDown(e, '[role="tab"]', true, "horizontal")
            }
            aria-label="Ürün kapsamı faz seçici"
            className="mt-4 flex flex-wrap items-center gap-2"
          >
            {[...visibleScopes, "all" as const].map((scopeValue) => {
              const active = selectedScope === scopeValue;
              const label =
                scopeValue === "all" ? "Tümü" : SCOPE_LABELS[scopeValue];
              const count =
                scopeValue === "all"
                  ? visibleProducts.length
                  : visibleProducts.filter((p) => p.scope === scopeValue)
                      .length;

              return (
                <button
                  key={scopeValue}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  id={`catalog-tab-${scopeValue}`}
                  aria-controls="catalog-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => handleScopeChange(scopeValue)}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full px-4 py-2 text-xs transition-colors sm:text-sm lg:min-h-0 ${
                    active
                      ? "bg-brand font-semibold text-surface"
                      : "bg-linen font-medium text-ink hover:bg-brand-wash hover:text-brand"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`font-mono text-xs ${
                      active ? "text-surface/80" : "text-stone"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* 2. Kompakt Yapışkan Filtre Çubuğu (≥1024px tek satır ≤72px, <1024px arama + "Filtreler" düğmesi) */}
      <section
        aria-label="Katalog filtreleri"
        data-testid="catalog-filter-bar"
        className="sticky top-[var(--header-h)] z-30 mt-4 rounded-2xl border border-hairline bg-surface/95 px-3 py-2.5 shadow-card backdrop-blur-md lg:flex lg:h-[64px] lg:items-center lg:gap-2.5 lg:py-0"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {/* Arama Girişi */}
          <div className="relative min-w-0 flex-1">
            <label htmlFor="catalog-search" className="sr-only">
              Ürün, marka veya etken madde ara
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
              placeholder="Ürün, marka veya etken ara — örn. CeraVe, niasinamid, parfümsüz..."
              className="min-h-[44px] w-full rounded-xl border border-field bg-canvas py-2 pl-9 pr-9 text-sm text-ink placeholder:text-stone transition-colors focus:border-brand focus:bg-surface lg:h-10 lg:min-h-0"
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

        {/* Masaüstü (≥1024px): Kategori select + Marka select + Sıfırla (tek satır) */}
        <div className="hidden lg:flex lg:shrink-0 lg:items-center lg:gap-2.5">
          <div className="w-[215px] xl:w-[235px]">
            <label htmlFor="catalog-category-desktop" className="sr-only">
              Kategori seç
            </label>
            <select
              id="catalog-category-desktop"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-10 w-full rounded-xl border border-field bg-canvas px-3 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
            >
              <option value="all">
                Tüm Kategoriler ({scopedProducts.length})
              </option>
              {availableCategories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name} ({cat.count})
                </option>
              ))}
            </select>
          </div>

          <div className="w-[205px] xl:w-[225px]">
            <label htmlFor="catalog-brand-desktop" className="sr-only">
              Marka seç
            </label>
            <select
              id="catalog-brand-desktop"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="h-10 w-full rounded-xl border border-field bg-canvas px-3 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
            >
              <option value="all">
                Tüm Markalar ({availableBrands.length})
              </option>
              {availableBrands.map((brand) => (
                <option key={brand.slug} value={brand.slug}>
                  {brand.name} ({brand.count})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={!hasActiveFilters}
            onClick={handleResetFilters}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-linen px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Sıfırla</span>
          </button>
        </div>
      </section>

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
                  Kategori ve marka seçerek sonuçları daraltın.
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
                  htmlFor="catalog-category-mobile"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                >
                  Kategori
                </label>
                <select
                  ref={mobileCategoryRef}
                  id="catalog-category-mobile"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-field bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink transition-colors focus:border-brand focus:bg-surface"
                >
                  <option value="all">
                    Tüm Kategoriler ({scopedProducts.length})
                  </option>
                  {availableCategories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name} ({cat.count})
                    </option>
                  ))}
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
                  <option value="all">
                    Tüm Markalar ({availableBrands.length})
                  </option>
                  {availableBrands.map((brand) => (
                    <option key={brand.slug} value={brand.slug}>
                      {brand.name} ({brand.count})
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

          {selectedCategory !== "all" && (
            <Link
              href={`/kategori/${selectedCategory}`}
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
        <Card
          id="catalog-panel"
          role={showScopeTabs ? "tabpanel" : undefined}
          aria-labelledby={
            showScopeTabs ? `catalog-tab-${selectedScope}` : undefined
          }
          className="mt-4 p-6 sm:p-8"
        >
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
          role={showScopeTabs ? "tabpanel" : undefined}
          aria-labelledby={
            showScopeTabs ? `catalog-tab-${selectedScope}` : undefined
          }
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
