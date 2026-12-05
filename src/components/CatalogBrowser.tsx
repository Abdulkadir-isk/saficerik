"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FilterX,
  Layers,
  Scale,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { normalizeInciKey, parseInci } from "@/lib/parser";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import type { Ingredient, Product, ProductScope } from "@/lib/types";

type ScopeFilter = ProductScope | "all";

interface ScopeOption {
  value: ScopeFilter;
  label: string;
}

const SCOPE_OPTIONS: ScopeOption[] = [
  { value: "kozmetik", label: "Kozmetik & Dermokozmetik" },
  { value: "hijyen", label: "Kişisel Hijyen (Faz 2)" },
  { value: "temizlik", label: "Ev Temizlik (Faz 3)" },
  { value: "all", label: "Tüm Kategoriler" },
];

interface CatalogBrowserProps {
  products: Product[];
  ingredients: Ingredient[];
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
  ingredients,
}: CatalogBrowserProps) {
  const [selectedScope, setSelectedScope] = useState<ScopeFilter>("kozmetik");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");

  // Türkçe madde adıyla da ürün araması yapılabilmesi için her ürünün Türkçe eşleşmelerini önbellekle
  const productSearchIndex = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) {
      const parsed = parseInci(product.inci, ingredients);
      const trTerms = parsed
        .map((p) =>
          p.ingredient
            ? `${p.ingredient.trName} ${p.ingredient.aliases.join(" ")}`
            : ""
        )
        .join(" ");

      const combined = normalizeInciKey(
        `${product.brand} ${product.name} ${product.category} ${product.badge} ${product.inci} ${trTerms}`
      );
      map.set(product.id, combined);
    }
    return map;
  }, [products, ingredients]);

  // Faz bazlı ürün sayıları
  const scopeCounts = useMemo(() => {
    return {
      kozmetik: products.filter((p) => p.scope === "kozmetik").length,
      hijyen: products.filter((p) => p.scope === "hijyen").length,
      temizlik: products.filter((p) => p.scope === "temizlik").length,
      all: products.length,
    };
  }, [products]);

  // Seçili faza ait ürünler
  const scopedProducts = useMemo(() => {
    if (selectedScope === "all") return products;
    return products.filter((product) => product.scope === selectedScope);
  }, [products, selectedScope]);

  // Seçili faza göre dinamik güncellenen Kategoriler
  const availableCategories = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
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

  // Seçili faza göre dinamik güncellenen Marka hapları
  const availableBrands = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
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
        ? products
        : products.filter((p) => p.scope === nextScope);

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
    setSelectedScope("kozmetik");
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedBrand("all");
  };

  const hasActiveFilters =
    selectedScope !== "kozmetik" ||
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedBrand !== "all";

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
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Sayfa Başlığı */}
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-1 text-xs font-semibold text-[#C94A6A]">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Marka &amp; Kategori Kataloğu</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3D1E2E] sm:text-5xl">
          Katalog &amp; Markalar
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          Popüler ürünleri faz, marka, kategori veya etken maddeye göre
          filtreleyin; tek tıkla tam INCI çözümlemesine geçin.
        </p>
      </div>

      {/* Üstte Faz Seçici Haplar */}
      <div
        role="tablist"
        aria-label="Ürün kapsamı faz seçici"
        className="mt-7 flex flex-wrap items-center justify-center gap-2"
      >
        {SCOPE_OPTIONS.map((option) => {
          const active = selectedScope === option.value;
          const count = scopeCounts[option.value];

          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleScopeChange(option.value)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                active
                  ? "border-[#C94A6A] bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                  : "border-[#E8C5C8] bg-[#FFFFFF] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                  active
                    ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                    : "bg-[#F4E7E6] text-[#6E495A]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtre Kartı */}
      <section
        aria-label="Katalog filtreleri"
        className="mt-6 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Arama Kutusu */}
          <div className="md:col-span-7">
            <label
              htmlFor="catalog-search"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
            >
              Ürün, Marka veya Etken Madde Ara
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E495A]"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Örn: CeraVe, güneş kremi, niasinamid, parfümsüz..."
                className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/70 py-2.5 pl-10 pr-4 text-sm text-[#3D1E2E] placeholder-[#6E495A]/65 transition-colors focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
              />
            </div>
          </div>

          {/* Kategori Açılır Listesi */}
          <div className="md:col-span-5">
            <label
              htmlFor="catalog-category"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
            >
              Kategori
            </label>
            <div className="relative">
              <SlidersHorizontal
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E495A]"
                aria-hidden="true"
              />
              <select
                id="catalog-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/70 py-2.5 pl-10 pr-8 text-sm font-medium text-[#3D1E2E] transition-colors focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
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
          </div>
        </div>

        {/* Tıklanabilir Marka Hapları (Seçili faza göre dinamik) */}
        <div className="mt-5 border-t border-[#E8C5C8]/70 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
              Markalar ({availableBrands.length})
            </span>

            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8C5C8] bg-[#FAF5F2] px-3 py-1 text-xs font-semibold text-[#6E495A] transition-colors hover:border-[#9B2242]/50 hover:bg-[#FDF0F2] hover:text-[#9B2242] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              Filtreleri Sıfırla
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedBrand("all")}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                selectedBrand === "all"
                  ? "border-[#C94A6A] bg-[#FDF0F2] text-[#C94A6A]"
                  : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
              }`}
            >
              Tüm Markalar
            </button>

            {availableBrands.map((brand) => {
              const active = selectedBrand === brand.slug;
              return (
                <button
                  key={brand.slug}
                  type="button"
                  onClick={() =>
                    setSelectedBrand(active ? "all" : brand.slug)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#C94A6A] bg-[#FDF0F2] font-semibold text-[#C94A6A]"
                      : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                  }`}
                >
                  <span>{brand.name}</span>
                  <span className="font-mono text-[11px] text-[#6E495A]">
                    ({brand.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sonuç Sayısı Özeti & Seçili Marka/Kategori Sayfası Kısayolları */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs font-medium text-[#6E495A]">
          Gösterilen ürün:{" "}
          <strong className="font-mono text-[#3D1E2E]">
            {filteredProducts.length}
          </strong>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {selectedBrand !== "all" && (
            <Link
              href={`/marka/${selectedBrand}`}
              className="inline-flex items-center gap-1 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3 py-1 text-xs font-semibold text-[#C94A6A] transition-colors hover:border-[#C94A6A] hover:text-[#9B2242]"
            >
              <span>Marka Sayfası</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}

          {selectedCategory !== "all" && (
            <Link
              href={`/kategori/${selectedCategory}`}
              className="inline-flex items-center gap-1 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3 py-1 text-xs font-semibold text-[#C94A6A] transition-colors hover:border-[#C94A6A] hover:text-[#9B2242]"
            >
              <span>Kategori Sayfası</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* 3 Sütunlu Ürün Kartları */}
      {filteredProducts.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-[#E8C5C8] bg-[#FFFFFF] p-10 text-center">
          <p className="font-serif text-xl font-semibold text-[#3D1E2E]">
            Eşleşen ürün bulunamadı
          </p>
          <p className="mt-1.5 text-sm text-[#6E495A]">
            Arama terimini değiştirebilir veya filtreleri sıfırlayarak tüm
            kataloğa dönebilirsiniz.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9B2242]"
          >
            <FilterX className="h-4 w-4" aria-hidden="true" />
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const { preview, remaining } = formatInciPreview(product.inci, 6);

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:border-[#C94A6A]/80 hover:shadow-md"
              >
                <div>
                  {/* Üst Satır: Marka & Kategori */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/marka/${product.brandSlug}`}
                      className="text-xs font-bold uppercase tracking-wider text-[#C94A6A] transition-colors hover:text-[#9B2242] hover:underline"
                    >
                      {product.brand}
                    </Link>
                    <Link
                      href={`/kategori/${product.categorySlug}`}
                      className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E] transition-colors hover:border-[#C94A6A] hover:bg-[#FDF0F2] hover:text-[#C94A6A]"
                    >
                      {product.category}
                    </Link>
                  </div>

                  {/* Ürün Adı */}
                  <h2 className="mt-2 font-serif text-lg font-semibold leading-snug text-[#3D1E2E]">
                    {product.name}
                  </h2>

                  {/* Öne Çıkan Rozet */}
                  <div className="mt-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-2.5 py-0.5 text-[11px] font-medium text-[#9B2242]">
                      <Sparkles className="h-3 w-3 text-[#C94A6A]" aria-hidden="true" />
                      {product.badge}
                    </span>
                  </div>

                  {/* Kısaltılmış INCI Önizlemesi */}
                  <div className="mt-4 rounded-xl border border-[#E8C5C8]/70 bg-[#FAF5F2]/80 p-3">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E495A]">
                      INCI Önizlemesi
                    </span>
                    <p className="mt-1 font-mono text-xs leading-relaxed text-[#6E495A]">
                      {preview}
                      {remaining > 0 && (
                        <span className="ml-1 font-sans text-[11px] font-medium text-[#C94A6A]">
                          +{remaining} bileşen daha
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Ambalaj Sembol Rozetleri */}
                  <ProductSymbolRow symbols={product.symbols} />
                </div>

                {/* Alt Aksiyon: Kıyasla + Etiketi Çözümle */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8C5C8]/60 pt-3.5">
                  <Link
                    href={`/kiyasla?a=${product.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] px-3.5 py-2 text-xs font-semibold text-[#3D1E2E] transition-colors hover:border-[#C94A6A] hover:bg-[#FDF0F2] hover:text-[#C94A6A]"
                  >
                    <Scale className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
                    <span>Kıyasla</span>
                  </Link>

                  <Link
                    href={`/?product=${product.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242]"
                  >
                    <span>Etiketi Çözümle</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
