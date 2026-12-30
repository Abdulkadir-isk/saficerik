"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CatalogFilters from "@/components/catalog/CatalogFilters";
import CatalogResultGrid from "@/components/catalog/CatalogResultGrid";
import PageContainer from "@/components/ui/PageContainer";
import SectionHeader from "@/components/ui/SectionHeader";
import {
  useBlacklist,
  useUserPreferences,
} from "@/hooks/useStoredCollection";
import {
  buildCatalogPackagingMap,
  buildCatalogParsedMap,
  buildCatalogScoreMap,
} from "@/lib/catalogPresentation";
import { CATALOG_PAGE_SIZE, paginateList } from "@/lib/catalog";
import {
  buildCatalogSearchIndex,
  computeCatalogFacets,
  getMainCategoryBySlug,
  getMainCategoryForSubcategory,
} from "@/lib/categories";
import { getIngredientBySlug } from "@/lib/data";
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
  const [selectedIngredient, setSelectedIngredient] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const { profile, fragranceFree, ready: prefsReady } = useUserPreferences();
  const { blacklist } = useBlacklist();

  // ?sembol=, ?icerik=, ?kategori=, ?marka= URL parametrelerini SSG Suspense bailout yaratmadan istemcide oku
  useEffect(() => {
    const syncFiltersFromUrl = () => {
      const params = new URLSearchParams(window.location.search);

      const rawSymbol = params.get("sembol")?.trim().toLowerCase();
      if (!rawSymbol) {
        setSelectedSymbol("");
      } else {
        const valid = getSymbolById(rawSymbol);
        setSelectedSymbol(valid ? valid.id : "");
      }

      const rawIngredient = params.get("icerik")?.trim().toLowerCase();
      if (!rawIngredient) {
        setSelectedIngredient("");
      } else {
        const validIng = getIngredientBySlug(rawIngredient);
        setSelectedIngredient(validIng ? validIng.slug : "");
      }

      const rawCategory = params.get("kategori")?.trim().toLowerCase();
      if (rawCategory) {
        const directGroup = getMainCategoryBySlug(rawCategory);
        if (directGroup) {
          setSelectedGroup(directGroup.slug);
          setSelectedSubcategory("all");
        } else {
          const parentGroup = getMainCategoryForSubcategory(rawCategory);
          if (parentGroup) {
            setSelectedGroup(parentGroup.slug);
            setSelectedSubcategory(rawCategory);
          }
        }
      }

      const rawBrand = params.get("marka")?.trim().toLowerCase();
      if (
        rawBrand &&
        products.some((p) => p.brandSlug.toLowerCase() === rawBrand)
      ) {
        setSelectedBrand(rawBrand);
      }

      setPage(1);
    };

    syncFiltersFromUrl();
    window.addEventListener("popstate", syncFiltersFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFiltersFromUrl);
    };
  }, [products]);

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
          ingredientSlug: selectedIngredient || undefined,
        },
        productSearchIndex,
        parsedByProductId
      ),
    [
      products,
      searchQuery,
      selectedGroup,
      selectedSubcategory,
      selectedBrand,
      selectedSymbol,
      selectedIngredient,
      productSearchIndex,
      parsedByProductId,
    ]
  );

  const activeSymbol = useMemo(
    () => (selectedSymbol ? getSymbolById(selectedSymbol) : undefined),
    [selectedSymbol]
  );

  const activeIngredient = useMemo(
    () =>
      selectedIngredient
        ? getIngredientBySlug(selectedIngredient)
        : undefined,
    [selectedIngredient]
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

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleGroupChange = (nextGroup: string) => {
    setSelectedGroup(nextGroup);
    setSelectedSubcategory("all");
    setPage(1);
  };

  const handleSubcategoryChange = (nextSubcategory: string) => {
    setSelectedSubcategory(nextSubcategory);
    setPage(1);
  };

  const handleBrandChange = (nextBrand: string) => {
    setSelectedBrand(nextBrand);
    setPage(1);
  };

  const clearQueryParams = (keys: readonly string[]) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    let changed = false;
    for (const key of keys) {
      if (params.has(key)) {
        params.delete(key);
        changed = true;
      }
    }
    if (!changed) return;
    const nextSearch = params.toString();
    const nextUrl = nextSearch
      ? `${window.location.pathname}?${nextSearch}`
      : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  };

  const handleClearSymbol = () => {
    setSelectedSymbol("");
    setPage(1);
    clearQueryParams(["sembol"]);
  };

  const handleClearIngredient = () => {
    setSelectedIngredient("");
    setPage(1);
    clearQueryParams(["icerik"]);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedGroup("all");
    setSelectedSubcategory("all");
    setSelectedBrand("all");
    setSelectedSymbol("");
    setSelectedIngredient("");
    setPage(1);
    clearQueryParams(["sembol", "icerik", "kategori", "marka"]);
  };

  const activeSheetFilterCount =
    (selectedGroup !== "all" ? 1 : 0) +
    (selectedSubcategory !== "all" ? 1 : 0) +
    (selectedBrand !== "all" ? 1 : 0);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    activeSheetFilterCount > 0 ||
    selectedSymbol !== "" ||
    selectedIngredient !== "";
  const { filteredProducts } = facets;
  const shownCount = paginateList(
    filteredProducts,
    page,
    CATALOG_PAGE_SIZE
  ).length;

  return (
    <PageContainer className="pb-10 pt-5 sm:pt-6">
      {/* 1. Kompakt Editöryal Başlık */}
      <header className="border-b border-hairline pb-4 sm:pb-5">
        <SectionHeader
          as="h1"
          overline="Marka & Kategori Kataloğu"
          title="Katalog & Markalar"
          subtitle="Kozmetik ve dermokozmetik ürünleri marka, kategori veya etken maddeye göre süzün; analizden türetilmiş formül bulgularıyla karşılaştırın."
        />
      </header>

      {/* 2. Kompakt Yapışkan Filtre Çubuğu, Aktif Yol ve Mobil Alt Panel */}
      <CatalogFilters
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        selectedGroup={selectedGroup}
        onGroupChange={handleGroupChange}
        selectedSubcategory={selectedSubcategory}
        onSubcategoryChange={handleSubcategoryChange}
        selectedBrand={selectedBrand}
        onBrandChange={handleBrandChange}
        selectedSymbol={selectedSymbol}
        activeSymbol={activeSymbol}
        onClearSymbol={handleClearSymbol}
        selectedIngredient={selectedIngredient}
        activeIngredient={activeIngredient}
        onClearIngredient={handleClearIngredient}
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
        <p className="text-xs text-stone">
          <strong className="font-mono font-semibold tabular-nums text-ink">
            {shownCount} / {filteredProducts.length}
          </strong>{" "}
          ürün gösterildi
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
          {selectedBrand !== "all" && activeBrandFacet && (
            <Link
              href={`/marka/${selectedBrand}`}
              aria-label={`${activeBrandFacet.name} marka sayfasını aç`}
              className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0"
            >
              <span>{activeBrandFacet.name}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          )}

          {selectedSubcategory !== "all" &&
            activeSubcategoryFacet &&
            products.some((p) => p.categorySlug === selectedSubcategory) && (
            <Link
              href={`/kategori/${selectedSubcategory}`}
              aria-label={`${activeSubcategoryFacet.name} kategori sayfasını aç`}
              className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0"
            >
              <span>{activeSubcategoryFacet.name}</span>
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
        page={page}
        onLoadMore={() => setPage((prev) => prev + 1)}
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
