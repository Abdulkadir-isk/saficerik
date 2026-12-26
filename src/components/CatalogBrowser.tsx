"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CatalogFilters from "@/components/catalog/CatalogFilters";
import CatalogResultGrid from "@/components/catalog/CatalogResultGrid";
import PageContainer from "@/components/ui/PageContainer";
import {
  useBlacklist,
  useUserPreferences,
} from "@/hooks/useStoredCollection";
import {
  buildCatalogPackagingMap,
  buildCatalogParsedMap,
  buildCatalogScoreMap,
} from "@/lib/catalogPresentation";
import {
  buildCatalogSearchIndex,
  computeCatalogFacets,
} from "@/lib/categories";
import type { FormulaFlags } from "@/lib/formulaFlags";
import { getSymbolById } from "@/lib/symbols";
import { SKIN_PROFILE_LABELS, type Product } from "@/lib/types";

interface CatalogBrowserProps {
  products: Product[];
  flagsByProductId: Record<string, FormulaFlags>;
}

export default function CatalogBrowser({
  products,
  flagsByProductId,
}: CatalogBrowserProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const { profile, fragranceFree, ready: prefsReady } = useUserPreferences();
  const { blacklist } = useBlacklist();

  // ?sembol= URL parametresini SSG Suspense bailout yaratmadan istemcide oku
  useEffect(() => {
    const syncSymbolFromUrl = () => {
      const raw = new URLSearchParams(window.location.search)
        .get("sembol")
        ?.trim()
        .toLowerCase();
      if (!raw) {
        setSelectedSymbol("");
        return;
      }
      const valid = getSymbolById(raw);
      setSelectedSymbol(valid ? valid.id : "");
    };

    syncSymbolFromUrl();
    window.addEventListener("popstate", syncSymbolFromUrl);
    return () => {
      window.removeEventListener("popstate", syncSymbolFromUrl);
    };
  }, []);

  const parsedByProductId = useMemo(
    () => buildCatalogParsedMap(products),
    [products]
  );

  const packagingByProductId = useMemo(
    () => buildCatalogPackagingMap(products),
    [products]
  );

  const scoresByProductId = useMemo(
    () =>
      buildCatalogScoreMap(products, parsedByProductId, {
        profile,
        fragranceFree,
        blacklist,
      }),
    [products, parsedByProductId, profile, fragranceFree, blacklist]
  );

  // Arama indeksi: marka, ad, kategori, INCI, Türkçe bileşen adları ve türetilmiş bulgular
  const productSearchIndex = useMemo(
    () =>
      buildCatalogSearchIndex(products, {
        parsedByProductId,
        flagsByProductId,
      }),
    [products, parsedByProductId, flagsByProductId]
  );

  // Çapraz filtreli dinamik sayaçlar
  const facets = useMemo(
    () =>
      computeCatalogFacets(
        products,
        {
          searchQuery,
          groupSlug: selectedGroup,
          subcategorySlug: selectedSubcategory,
          brandSlug: selectedBrand,
          symbolId: selectedSymbol || undefined,
        },
        productSearchIndex
      ),
    [
      products,
      searchQuery,
      selectedGroup,
      selectedSubcategory,
      selectedBrand,
      selectedSymbol,
      productSearchIndex,
    ]
  );

  const activeSymbol = useMemo(
    () => (selectedSymbol ? getSymbolById(selectedSymbol) : undefined),
    [selectedSymbol]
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

  const clearSymbolQueryParam = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has("sembol")) return;
    params.delete("sembol");
    const nextSearch = params.toString();
    const nextUrl = nextSearch
      ? `${window.location.pathname}?${nextSearch}`
      : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  };

  const handleClearSymbol = () => {
    setSelectedSymbol("");
    clearSymbolQueryParam();
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedGroup("all");
    setSelectedSubcategory("all");
    setSelectedBrand("all");
    setSelectedSymbol("");
    clearSymbolQueryParam();
  };

  const activeSheetFilterCount =
    (selectedGroup !== "all" ? 1 : 0) +
    (selectedSubcategory !== "all" ? 1 : 0) +
    (selectedBrand !== "all" ? 1 : 0);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    activeSheetFilterCount > 0 ||
    selectedSymbol !== "";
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

      {/* 2. Kompakt Yapışkan Filtre Çubuğu, Aktif Yol ve Mobil Alt Panel */}
      <CatalogFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedGroup={selectedGroup}
        onGroupChange={handleGroupChange}
        selectedSubcategory={selectedSubcategory}
        onSubcategoryChange={setSelectedSubcategory}
        selectedBrand={selectedBrand}
        onBrandChange={setSelectedBrand}
        selectedSymbol={selectedSymbol}
        activeSymbol={activeSymbol}
        onClearSymbol={handleClearSymbol}
        facets={facets}
        activeGroupFacet={activeGroupFacet}
        activeSubcategoryFacet={activeSubcategoryFacet}
        activeBrandFacet={activeBrandFacet}
        activeSheetFilterCount={activeSheetFilterCount}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        mobileFiltersOpen={mobileFiltersOpen}
        onMobileFiltersOpenChange={setMobileFiltersOpen}
      />

      {/* 3. Sonuç Sayısı & Seçili Marka/Kategori Sayfası Kısayolları */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <p aria-live="polite" className="text-xs text-stone">
          Gösterilen ürün:{" "}
          <strong className="font-mono font-semibold tabular-nums text-ink">
            {filteredProducts.length}
          </strong>
          {prefsReady && (
            <>
              <span className="mx-2 text-hairline" aria-hidden="true">
                ·
              </span>
              <span>
                Profil:{" "}
                <strong className="font-semibold text-ink">
                  {SKIN_PROFILE_LABELS[profile]}
                </strong>
              </span>
            </>
          )}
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

          {selectedSubcategory !== "all" &&
            products.some((p) => p.categorySlug === selectedSubcategory) && (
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
      <CatalogResultGrid
        products={filteredProducts}
        flagsByProductId={flagsByProductId}
        packagingByProductId={packagingByProductId}
        scoresByProductId={scoresByProductId}
        prefsReady={prefsReady}
        profile={profile}
        onResetFilters={handleResetFilters}
      />
    </PageContainer>
  );
}
