"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import {
  PACKAGING_THEMES,
  resolvePackagingForm,
} from "@/components/packaging3d/packagingConfig";
import { normalizeInciKey, parseInci } from "@/lib/parser";
import { getScoreTone } from "@/lib/scoreTone";
import { scoreIngredients } from "@/lib/scorer";
import {
  DEFAULT_USER_PREFERENCES,
  getStoredBlacklist,
  getStoredPreferences,
  subscribeBlacklist,
  subscribePreferences,
  updateStoredPreferences,
} from "@/lib/storage";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import {
  SKIN_PROFILE_LABELS,
  type BlacklistEntry,
  type Ingredient,
  type ParsedIngredientItem,
  type Product,
  type ProductScope,
  type ScoreResult,
  type SkinProfile,
} from "@/lib/types";

const PROFILE_ORDER: SkinProfile[] = [
  "oily",
  "dry_sensitive",
  "combo",
  "pregnant",
];

type ScopeFilter = ProductScope | "all";

interface ScopeOption {
  value: ScopeFilter;
  label: string;
}

const SCOPE_OPTIONS: ScopeOption[] = [
  { value: "kozmetik", label: "Kozmetik & Dermokozmetik" },
  { value: "hijyen", label: "Kişisel Hijyen" },
  { value: "temizlik", label: "Ev Temizlik" },
  { value: "all", label: "Tümü" },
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
  const [profile, setProfile] = useState<SkinProfile>(
    DEFAULT_USER_PREFERENCES.profile
  );
  const [fragranceFree, setFragranceFree] = useState<boolean>(
    DEFAULT_USER_PREFERENCES.fragranceFree
  );
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);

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

  const handleProfileChange = (nextProfile: SkinProfile) => {
    setProfile(nextProfile);
    updateStoredPreferences({ profile: nextProfile });
  };

  const parsedByProductId = useMemo(() => {
    const map = new Map<string, ParsedIngredientItem[]>();
    for (const product of products) {
      map.set(product.id, parseInci(product.inci, ingredients));
    }
    return map;
  }, [products, ingredients]);

  const packagingByProductId = useMemo(() => {
    const map = new Map<string, (typeof PACKAGING_THEMES)[keyof typeof PACKAGING_THEMES]>();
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

      const combined = normalizeInciKey(
        `${product.brand} ${product.name} ${product.category} ${product.badge} ${product.inci} ${trTerms}`
      );
      map.set(product.id, combined);
    }
    return map;
  }, [products, parsedByProductId]);

  const scopeCounts = useMemo(() => {
    return {
      kozmetik: products.filter((p) => p.scope === "kozmetik").length,
      hijyen: products.filter((p) => p.scope === "hijyen").length,
      temizlik: products.filter((p) => p.scope === "temizlik").length,
      all: products.length,
    };
  }, [products]);

  const scopedProducts = useMemo(() => {
    if (selectedScope === "all") return products;
    return products.filter((product) => product.scope === selectedScope);
  }, [products, selectedScope]);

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
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* 1. Editöryal Başlık & Üst Faz Sekmeleri */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-botanical">
          Marka &amp; Kategori Kataloğu
        </span>

        <div className="mt-2.5 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Katalog &amp; Markalar
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
              Popüler ürünleri kapsam, marka, kategori veya Türkçe etken madde
              adına göre süzün; tek tıkla tam INCI çözümlemesine veya yan yana
              kıyaslamaya geçin.
            </p>
          </div>

          <div className="shrink-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone lg:text-right">
              Canlı Profil Seçici
            </span>
            <div
              role="radiogroup"
              onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
              aria-label="Canlı cilt profili seçimi"
              className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-1.5 lg:justify-end"
            >
              {PROFILE_ORDER.map((key) => {
                const selected = profile === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleProfileChange(key)}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 py-2 text-center text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                      selected
                        ? "bg-botanical font-semibold text-surface"
                        : "bg-linen font-medium text-ink hover:bg-botanical-wash hover:text-botanical"
                    }`}
                  >
                    {SKIN_PROFILE_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Üstte Sade Faz Sekmeleri */}
        <div
          role="tablist"
          onKeyDown={(e) =>
            handleRovingKeyDown(e, '[role="tab"]', true, "horizontal")
          }
          aria-label="Ürün kapsamı faz seçici"
          className="mt-6 flex flex-wrap items-center gap-2"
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
                id={`catalog-tab-${option.value}`}
                aria-controls="catalog-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => handleScopeChange(option.value)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full px-4 py-2 text-xs transition-colors sm:text-sm lg:min-h-0 ${
                  active
                    ? "bg-botanical font-semibold text-surface"
                    : "bg-linen font-medium text-ink hover:bg-botanical-wash hover:text-botanical"
                }`}
              >
                <span>{option.label}</span>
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
      </header>

      {/* 2. Keten Filtre Bandı: Arama + Kategori + Çerçevesiz Marka Hapları */}
      <section
        aria-label="Katalog filtreleri"
        className="mt-8 rounded-2xl bg-linen/80 p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-7">
            <label
              htmlFor="catalog-search"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              Ürün, Marka veya Etken Madde Ara
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Örn: CeraVe, güneş kremi, niasinamid, parfümsüz..."
                className="min-h-[44px] w-full rounded-xl bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-stone lg:min-h-0"
              />
            </div>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="catalog-category"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              Kategori
            </label>
            <select
              id="catalog-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="min-h-[44px] w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm font-medium text-ink lg:min-h-0"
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

        {/* Çerçevesiz Marka Hapları */}
        <div className="mt-5 border-t border-hairline pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
              Markalar ({availableBrands.length})
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-1 text-xs font-semibold text-botanical underline-offset-4 transition-colors hover:underline lg:min-h-0 lg:min-w-0 lg:px-0"
              >
                Filtreleri sıfırla
              </button>
            )}
          </div>

          <div role="group" aria-label="Marka filtresi" className="mt-2.5 flex flex-wrap gap-2 lg:gap-1.5">
            <button
              type="button"
              aria-pressed={selectedBrand === "all"}
              onClick={() => setSelectedBrand("all")}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 py-2 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-3 lg:py-1 ${
                selectedBrand === "all"
                  ? "bg-botanical font-semibold text-surface"
                  : "bg-surface/85 font-medium text-ink hover:bg-surface"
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
                  aria-pressed={active}
                  onClick={() =>
                    setSelectedBrand(active ? "all" : brand.slug)
                  }
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-3 lg:py-1 ${
                    active
                      ? "bg-botanical font-semibold text-surface"
                      : "bg-surface/85 font-medium text-ink hover:bg-surface"
                  }`}
                >
                  <span>{brand.name}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      active ? "text-surface/80" : "text-stone"
                    }`}
                  >
                    {brand.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Sonuç Sayısı & Seçili Marka/Kategori Sayfası Kısayolları */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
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
              className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-botanical underline-offset-4 hover:underline lg:min-h-0"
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
              className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-botanical underline-offset-4 hover:underline lg:min-h-0"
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

      {/* 4. Geniş max-w-7xl 3 Sütunlu Editöryal Ürün Izgarası (Kutu Yok — Üst İnce Çizgili Monograf) */}
      {filteredProducts.length === 0 ? (
        <div role="tabpanel" id="catalog-panel" aria-labelledby={`catalog-tab-${selectedScope}`} className="mt-6 border-l-2 border-hairline py-8 pl-6">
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
            className="mt-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-botanical px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep lg:min-h-0 lg:min-w-0"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div role="tabpanel" id="catalog-panel" aria-labelledby={`catalog-tab-${selectedScope}`} className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
          {filteredProducts.map((product) => {
            const { preview, remaining } = formatInciPreview(product.inci, 6);
            const packagingTheme =
              packagingByProductId.get(product.id) ?? PACKAGING_THEMES.dropper;
            const scoreResult = scoresByProductId.get(product.id);
            const scoreTone = scoreResult
              ? getScoreTone(scoreResult.score, scoreResult.isReliable)
              : null;

            return (
              <article
                key={product.id}
                className="flex min-w-0 flex-col justify-between border-t border-hairline pt-6"
              >
                <div>
                  {/* Üst Rozet Satırı: Sol Ambalaj & Kategori Atmosfer Rengi / Sağ Canlı Profil Skoru */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/kategori/${product.categorySlug}`}
                      aria-label={`${product.category} kategorisi, ${packagingTheme.formLabel}`}
                      className="group inline-flex min-h-[44px] min-w-0 max-w-full items-center focus-visible:rounded-full lg:min-h-0"
                    >
                      <span
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium text-ink transition-opacity group-hover:opacity-90"
                        style={{
                          backgroundColor: packagingTheme.wash,
                          borderColor: `${packagingTheme.accent}33`,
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
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical underline-offset-4 hover:underline"
                    >
                      {product.brand}
                    </Link>
                  </div>

                  <h2 className="mt-1.5 font-serif text-xl font-medium leading-snug text-ink">
                    {product.name}
                  </h2>

                  <div className="mt-2 flex items-start gap-1.5 text-xs font-medium text-stone">
                    <span
                      aria-hidden="true"
                      className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                    />
                    <span>{product.badge}</span>
                  </div>

                  <div className="mt-4 border-l-2 border-hairline py-0.5 pl-3">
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

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Link
                    href={`/kiyasla?a=${product.slug}`}
                    aria-label={`${product.brand} ${product.name} ürününü kıyasla`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-botanical-wash hover:text-botanical lg:min-h-0 lg:min-w-0"
                  >
                    Kıyasla
                  </Link>

                  <Link
                    href={`/?product=${product.slug}`}
                    aria-label={`${product.brand} ${product.name} etiketini çözümle`}
                    className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-botanical px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep lg:min-h-0 lg:min-w-0"
                  >
                    <span>Etiketi Çözümle</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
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
