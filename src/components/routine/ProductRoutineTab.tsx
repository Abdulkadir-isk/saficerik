"use client";

import { useMemo, useState } from "react";
import {
  BookmarkCheck,
  Check,
  Info,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import Card from "@/components/ui/Card";
import { useShelfItems } from "@/hooks/useStoredCollection";
import { CTA, ctaWithCount } from "@/lib/cta";
import { normalizeInciKey } from "@/lib/normalize";
import {
  analyzeProductRoutine,
  MAX_ROUTINE_PRODUCTS,
} from "@/lib/routineAnalysis";
import type {
  ClashRule,
  ClashStatus,
  RoutineActiveName,
  RoutineProductOption,
} from "@/lib/types";

interface ProductRoutineTabProps {
  products: RoutineProductOption[];
  rules: ClashRule[];
}

interface ExampleRoutinePreset {
  id: string;
  label: string;
  slugs: string[];
}

const EXAMPLE_ROUTINES: ExampleRoutinePreset[] = [
  {
    id: "aha-retinal",
    label: "AHA Tonik + Retinal Krem",
    slugs: [
      "the-ordinary-glycolic-acid-7-exfoliating-toner",
      "avene-retinalli-sikilastirici-goz-ve-dudak-kremi",
    ],
  },
  {
    id: "vitc-retinol-peptit",
    label: "Saf C Vitamini + Retinol + Peptit",
    slugs: [
      "dermoskin-be-bright-arbutin-kompleks-serum",
      "isana-love-your-skin-retinol-bakim-ampulu",
      "bioderma-sensibio-defensive-serum",
    ],
  },
  {
    id: "peeling-baz",
    label: "AHA+BHA Peeling + Bariyer Kremi",
    slugs: [
      "the-ordinary-aha-30-bha-2-peeling-solution",
      "la-roche-posay-cicaplast-baume-b5-plus",
    ],
  },
];

function getStatusMeta(status: ClashStatus) {
  if (status === "danger") {
    return {
      badgeLabel: "Aynı Anda Kullanmayın",
      lineClass: "border-risk",
      dotClass: "bg-risk",
      pillClass: "bg-risk-wash text-risk",
    };
  }
  if (status === "warn") {
    return {
      badgeLabel: "Farklı Saatlerde Kullanın",
      lineClass: "border-caution",
      dotClass: "bg-caution",
      pillClass: "bg-caution-wash text-caution",
    };
  }
  return {
    badgeLabel: "Uyumlu Kombinasyon",
    lineClass: "border-safe",
    dotClass: "bg-safe",
    pillClass: "bg-safe-wash text-safe",
  };
}

function getActivePillClass(active: RoutineActiveName): string {
  if (
    active === "Retinol" ||
    active === "AHA" ||
    active === "BHA" ||
    active === "Benzoil Peroksit" ||
    active === "Saf C Vitamini"
  ) {
    return "bg-terracotta-wash text-terracotta-ink";
  }
  return "bg-brand-wash text-brand";
}

function formatProductLabel(product: RoutineProductOption): string {
  return `${product.brand} ${product.name}`;
}

function isSunscreen(product: RoutineProductOption): boolean {
  const cat = normalizeInciKey(product.category);
  const name = normalizeInciKey(product.name);
  return cat.includes("gunes") || name.includes("spf");
}

export default function ProductRoutineTab({
  products,
  rules,
}: ProductRoutineTabProps) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [query, setQuery] = useState<string>("");
  const [shelfNotice, setShelfNotice] = useState<string | null>(null);
  const { shelfItems, ready: shelfReady } = useShelfItems();

  const productBySlug = useMemo(() => {
    const map = new Map<string, RoutineProductOption>();
    for (const product of products) {
      map.set(product.slug.toLowerCase(), product);
    }
    return map;
  }, [products]);

  const indexedProducts = useMemo(
    () =>
      products.map((product) => ({
        product,
        searchHaystack: normalizeInciKey(
          `${product.brand} ${product.name} ${product.category} ${product.actives.join(" ")}`
        ),
      })),
    [products]
  );

  const matchedShelfProducts = useMemo(() => {
    if (!shelfReady || shelfItems.length === 0) return [];
    const unique: RoutineProductOption[] = [];
    const seen = new Set<string>();

    for (const item of shelfItems) {
      const slug = item.productSlug?.trim().toLowerCase();
      if (!slug || seen.has(slug)) continue;
      const found = productBySlug.get(slug);
      if (found) {
        seen.add(slug);
        unique.push(found);
      }
    }

    return unique;
  }, [shelfReady, shelfItems, productBySlug]);

  const selectedSet = useMemo(() => new Set(selectedSlugs), [selectedSlugs]);

  const selectedProducts = useMemo(
    () =>
      selectedSlugs
        .map((slug) => productBySlug.get(slug.toLowerCase()))
        .filter((item): item is RoutineProductOption => Boolean(item)),
    [selectedSlugs, productBySlug]
  );

  const availableExamples = useMemo(
    () =>
      EXAMPLE_ROUTINES.filter((preset) =>
        preset.slugs.every((slug) => productBySlug.has(slug))
      ),
    [productBySlug]
  );

  const filteredProducts = useMemo(() => {
    const cleanQuery = normalizeInciKey(query);
    if (!cleanQuery) return products;

    const tokens = cleanQuery.split(" ").filter(Boolean);
    return indexedProducts
      .filter(({ searchHaystack }) =>
        tokens.every((token) => searchHaystack.includes(token))
      )
      .map(({ product }) => product);
  }, [indexedProducts, products, query]);

  const atLimit = selectedSlugs.length >= MAX_ROUTINE_PRODUCTS;

  const handleToggleProduct = (slug: string) => {
    setShelfNotice(null);
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((item) => item !== slug);
      }
      if (prev.length >= MAX_ROUTINE_PRODUCTS) {
        return prev;
      }
      return [...prev, slug];
    });
  };

  const handleImportShelf = () => {
    if (matchedShelfProducts.length === 0) return;
    const nextSlugs = matchedShelfProducts
      .slice(0, MAX_ROUTINE_PRODUCTS)
      .map((item) => item.slug);
    setSelectedSlugs(nextSlugs);

    if (matchedShelfProducts.length > MAX_ROUTINE_PRODUCTS) {
      setShelfNotice(
        `Rafınızdaki ${matchedShelfProducts.length} katalog ürününden ilk ${MAX_ROUTINE_PRODUCTS} tanesi yüklendi (üst sınır ${MAX_ROUTINE_PRODUCTS} ürün).`
      );
    } else {
      setShelfNotice(
        `Rafınızdaki ${nextSlugs.length} katalog ürünü rutine eklendi.`
      );
    }
  };

  const handleClear = () => {
    setSelectedSlugs([]);
    setShelfNotice(null);
  };

  const handleSelectExample = (slugs: string[]) => {
    setSelectedSlugs(slugs.slice(0, MAX_ROUTINE_PRODUCTS));
    setShelfNotice(null);
  };

  const analysis = useMemo(() => {
    if (selectedProducts.length < 2) return null;
    return analyzeProductRoutine(selectedProducts, rules);
  }, [selectedProducts, rules]);

  const conflictInteractions = useMemo(
    () =>
      analysis
        ? analysis.interactions.filter((item) => item.status !== "safe")
        : [],
    [analysis]
  );

  const safeInteractions = useMemo(
    () =>
      analysis
        ? analysis.interactions.filter((item) => item.status === "safe")
        : [],
    [analysis]
  );

  const hasSelectedSunscreen = useMemo(
    () => selectedProducts.some(isSunscreen),
    [selectedProducts]
  );

  return (
    <div className="space-y-8">
      {/* 1. Ürün Seçimi & Arama Kartı */}
      <Card as="section" aria-label="Rutindeki ürünleri seç" className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-xl font-medium text-ink sm:text-2xl">
                Rutininizdeki Ürünleri Seçin
              </h2>
              <span className="inline-flex items-center rounded-full bg-linen px-2.5 py-0.5 font-mono text-xs font-semibold text-ink">
                {selectedProducts.length}/{MAX_ROUTINE_PRODUCTS} ürün
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
              Katalogdan en fazla {MAX_ROUTINE_PRODUCTS} ürün seçin; içerikteki
              aktif maddeleri otomatik çıkarıp ürünler arası çakışmaları ve
              sabah-akşam sırasını hesaplayalım.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {shelfReady && matchedShelfProducts.length > 0 && (
              <button
                type="button"
                onClick={handleImportShelf}
                aria-label={`Rafımdaki ${matchedShelfProducts.length} ürünü rutine getir`}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0"
              >
                <BookmarkCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {ctaWithCount(CTA.importShelf, matchedShelfProducts.length)}
                </span>
              </button>
            )}

            {selectedProducts.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Seçili ürünleri temizle"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0"
              >
                {CTA.clear}
              </button>
            )}
          </div>
        </div>

        {shelfNotice && (
          <p
            role="status"
            className="mt-3 rounded-xl bg-brand-wash/70 px-3.5 py-2 text-xs font-medium text-brand"
          >
            {shelfNotice}
          </p>
        )}

        {/* Seçili Ürün Kartları */}
        <div className="mt-5">
          {selectedProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-hairline bg-canvas/70 p-4 sm:p-5">
              <p className="text-xs leading-relaxed text-stone sm:text-sm">
                Henüz ürün seçmediniz. Aşağıdaki katalogdan en az{" "}
                <strong className="font-semibold text-ink">2 ürün</strong>{" "}
                ekleyin veya hızlı bir örnekle deneyin:
              </p>

              {availableExamples.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {availableExamples.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectExample(preset.slugs)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-ink ring-1 ring-inset ring-hairline transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {selectedProducts.map((product) => (
                  <div
                    key={product.slug}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-hairline bg-canvas/80 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-stone">
                          {product.brand} · {product.category}
                        </span>
                        <h3 className="mt-0.5 text-sm font-semibold leading-snug text-ink">
                          {product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleProduct(product.slug)}
                        aria-label={`${formatProductLabel(product)} ürününü rutinden çıkar`}
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-stone transition-colors hover:bg-linen hover:text-ink lg:min-h-[30px] lg:min-w-[30px]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {product.actives.length > 0 ? (
                        product.actives.map((active) => (
                          <span
                            key={`${product.slug}-${active}`}
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getActivePillClass(active)}`}
                          >
                            {active}
                          </span>
                        ))
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-stone">
                          Aktif çakışma riski yok · Baz bakım
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {selectedProducts.length === 1 && (
                <p className="text-xs font-medium text-brand">
                  Ürünler arası çakışma analizini görmek için en az 1 ürün daha
                  seçin.
                </p>
              )}

              {atLimit && (
                <p className="text-xs font-medium text-caution">
                  Maksimum {MAX_ROUTINE_PRODUCTS} ürün sınırına ulaştınız. Başka
                  bir ürün denemek için mevcut seçimlerden birini kaldırın.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Anlık Arama & Katalog Seçici */}
        <div className="mt-6 border-t border-hairline pt-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="routine-product-search"
              className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              Katalogda Ara (Marka, Ürün, Kategori veya Aktif)
            </label>
            <span className="font-mono text-xs text-stone">
              {filteredProducts.length} / {products.length} ürün
            </span>
          </div>

          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
              aria-hidden="true"
            />
            <input
              id="routine-product-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Örn: Retinol, CeraVe, AHA, Peptit, Serum, Güneş Kremi..."
              className="min-h-[44px] w-full rounded-xl bg-surface py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-stone ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Aramayı temizle"
                className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-stone hover:bg-linen hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-3 rounded-xl bg-linen/60 px-4 py-6 text-center">
              <p className="text-sm font-medium text-ink">
                &ldquo;{query}&rdquo; ile eşleşen ürün bulunamadı.
              </p>
              <p className="mt-1 text-xs text-stone">
                Marka adı, kategori veya aktif bileşen adıyla (ör. Niacinamide,
                BHA, Peptit) yeniden deneyin.
              </p>
            </div>
          ) : (
            <div
              role="group"
              aria-label="Katalog ürün listesi"
              className="mt-3 grid max-h-[340px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2"
            >
              {filteredProducts.map((product) => {
                const isSelected = selectedSet.has(product.slug);
                const isDisabled = !isSelected && atLimit;

                return (
                  <button
                    key={product.slug}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isDisabled}
                    onClick={() => handleToggleProduct(product.slug)}
                    className={`flex min-h-[44px] flex-col justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-brand bg-brand-wash/75 text-ink"
                        : isDisabled
                          ? "cursor-not-allowed border-hairline bg-canvas/50 opacity-50"
                          : "border-hairline bg-surface hover:border-brand/50 hover:bg-linen/50"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block truncate text-[11px] font-semibold uppercase tracking-[0.06em] text-stone">
                          {product.brand} · {product.category}
                        </span>
                        <span className="mt-0.5 block text-xs font-semibold leading-snug text-ink sm:text-[13px]">
                          {product.name}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-brand bg-brand text-surface"
                            : "border-field/50 bg-surface text-transparent"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {product.actives.length > 0 ? (
                        product.actives.map((active) => (
                          <span
                            key={`opt-${product.slug}-${active}`}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${getActivePillClass(active)}`}
                          >
                            {active}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-full bg-linen px-2 py-0.5 text-[10px] font-medium text-stone">
                          Baz bakım
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      {/* 2. Ürünler Arası Analiz Sonuçları */}
      {analysis && (
        <section
          aria-live="polite"
          aria-label="Seçili ürünler çakışma analiz sonucu"
          className="space-y-6"
        >
          {/* Genel Özet Kartı */}
          {(() => {
            const overallStatus: ClashStatus =
              analysis.dangerCount > 0
                ? "danger"
                : analysis.warnCount > 0
                  ? "warn"
                  : "safe";
            const overallMeta = getStatusMeta(overallStatus);

            const headline =
              analysis.dangerCount > 0
                ? `${analysis.dangerCount} kritik çakışma tespit edildi — aynı rutinde üst üste kullanmayın`
                : analysis.warnCount > 0
                  ? `${analysis.warnCount} dikkat gerektiren eşleşme — sabah/akşam veya ayrı günlere bölün`
                  : "Seçili ürünler arasında aktif çakışması bulunmuyor";

            const subcopy =
              analysis.dangerCount > 0
                ? "Farklı ürünlerdeki çakışan aktifler bariyer tahrişi veya etkinlik kaybı yaratabilir. Aşağıdaki sabah-akşam dağıtım özetini izleyerek aynı ürünleri güvenle ayırabilirsiniz."
                : analysis.warnCount > 0
                  ? "Kritik engel yok; ancak asit, saf C vitamini veya peptit dengesi için aşağıdaki saat ve gün ayrımını uygulamanız önerilir."
                  : "Seçtiğiniz ürünler aynı rutinde birbiriyle çakışmayan aktiflerden veya yatıştırıcı baz formüllerden oluşuyor.";

            return (
              <Card
                className={`border-l-4 p-5 sm:p-7 ${overallMeta.lineClass}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${overallMeta.pillClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${overallMeta.dotClass}`}
                    />
                    <span>{overallMeta.badgeLabel}</span>
                  </span>

                  {analysis.dangerCount > 0 && (
                    <span className="rounded-full bg-risk-wash px-2.5 py-1 font-mono text-[11px] font-semibold text-risk">
                      {analysis.dangerCount} Kritik
                    </span>
                  )}
                  {analysis.warnCount > 0 && (
                    <span className="rounded-full bg-caution-wash px-2.5 py-1 font-mono text-[11px] font-semibold text-caution">
                      {analysis.warnCount} Dikkat
                    </span>
                  )}
                  {analysis.safeCount > 0 && (
                    <span className="rounded-full bg-safe-wash px-2.5 py-1 font-mono text-[11px] font-semibold text-safe">
                      {analysis.safeCount} Uyumlu Çift
                    </span>
                  )}
                  {analysis.sameProductFormulations.length > 0 && (
                    <span className="rounded-full bg-linen px-2.5 py-1 font-mono text-[11px] font-medium text-ink">
                      {analysis.sameProductFormulations.length} Tek Şişede
                      Formüle
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-serif text-2xl font-medium tracking-tight text-ink sm:text-[26px]">
                  {headline}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone">
                  {subcopy}
                </p>
              </Card>
            );
          })()}

          {/* Kritik & Dikkat Ürün Çiftleri */}
          {conflictInteractions.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Ürünler Arası Çakışma ve Dikkat Bulguları (
                {conflictInteractions.length})
              </h3>

              {conflictInteractions.map((item) => {
                const meta = getStatusMeta(item.status);
                return (
                  <Card
                    key={item.id}
                    className={`border-l-4 p-5 sm:p-6 ${meta.lineClass}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs font-semibold leading-relaxed text-ink">
                        <span>{formatProductLabel(item.productA)}</span>{" "}
                        <span className="text-terracotta-ink">
                          ({item.activeA})
                        </span>{" "}
                        <span className="text-stone">×</span>{" "}
                        <span>{formatProductLabel(item.productB)}</span>{" "}
                        <span className="text-terracotta-ink">
                          ({item.activeB})
                        </span>
                      </p>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${meta.pillClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                        />
                        <span>{meta.badgeLabel}</span>
                      </span>
                    </div>

                    <h4 className="mt-2.5 font-serif text-lg font-medium text-ink sm:text-xl">
                      {item.title}
                    </h4>

                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone">
                      {item.description}
                    </p>

                    <div className="mt-4 max-w-3xl rounded-xl bg-linen p-3.5">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta-ink">
                        Uygulama Notu
                      </span>
                      <p className="mt-1 text-xs font-medium leading-relaxed text-ink sm:text-sm">
                        {item.tip}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Sabah / Akşam Ürün Dağıtım Özeti */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-linen/60 px-5 py-3 sm:px-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                Önerilen Sabah / Akşam Dağıtımı
              </span>
              <span className="inline-flex items-center rounded-full bg-brand-wash px-3 py-0.5 text-[11px] font-semibold text-brand">
                {analysis.schedule.strategyLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 divide-y divide-hairline sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {/* Sabah */}
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                  <Sun className="h-4 w-4 text-caution" aria-hidden="true" />
                  <span>Sabah Rutini</span>
                </div>

                {analysis.schedule.morning.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {analysis.schedule.morning.map((prod) => (
                      <li
                        key={`am-${prod.slug}`}
                        className="rounded-lg bg-canvas px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-ink">
                          {formatProductLabel(prod)}
                        </span>
                        {prod.actives.length > 0 && (
                          <span className="ml-1.5 font-mono text-[11px] text-brand">
                            ({prod.actives.join(", ")})
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-stone">
                    Sabaha özel aktif seçilmedi; nazik temizleyici ve
                    destekleyici ürünlerinizle ilerleyebilirsiniz.
                  </p>
                )}

                {analysis.schedule.hasMorningConflict && (
                  <p className="mt-2.5 text-xs font-medium text-caution">
                    Sabah grubunda birden fazla benzer/çakışan aktif yer alıyor;
                    aynı gün üst üste sürmek yerine gün aşırı dönüşümlü
                    kullanın.
                  </p>
                )}

                {!hasSelectedSunscreen && (
                  <p className="mt-3 text-xs leading-relaxed text-stone">
                    Son adımda geniş spektrumlu{" "}
                    <strong className="font-semibold text-ink">SPF 50+</strong>{" "}
                    güneş kremi eklemeyi unutmayın.
                  </p>
                )}
              </div>

              {/* Akşam */}
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                  <Moon className="h-4 w-4 text-brand" aria-hidden="true" />
                  <span>
                    {analysis.schedule.alternatingEvenings.length > 0
                      ? "Akşam Rutini (Dönüşümlü Geceler)"
                      : "Akşam Rutini"}
                  </span>
                </div>

                {analysis.schedule.alternatingEvenings.length > 0 ? (
                  <div className="mt-3 space-y-3">
                    {analysis.schedule.alternatingEvenings.map((slot) => (
                      <div
                        key={slot.label}
                        className="rounded-lg bg-canvas px-3 py-2.5"
                      >
                        <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-terracotta-ink">
                          {slot.label}
                        </span>
                        <ul className="mt-1.5 space-y-1">
                          {slot.products.map((prod) => (
                            <li
                              key={`alt-${slot.label}-${prod.slug}`}
                              className="text-xs text-ink"
                            >
                              <span className="font-semibold">
                                {formatProductLabel(prod)}
                              </span>
                              {prod.actives.length > 0 && (
                                <span className="ml-1.5 font-mono text-[11px] text-brand">
                                  ({prod.actives.join(", ")})
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <p className="text-xs leading-relaxed text-stone">
                      Dönüşümlü geceler arasında cildiniz hassaslaşırsa 1–2
                      dinlenme gecesi (yalnızca nemlendirici) ekleyin.
                    </p>
                  </div>
                ) : analysis.schedule.evening.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {analysis.schedule.evening.map((prod) => (
                      <li
                        key={`pm-${prod.slug}`}
                        className="rounded-lg bg-canvas px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-ink">
                          {formatProductLabel(prod)}
                        </span>
                        {prod.actives.length > 0 && (
                          <span className="ml-1.5 font-mono text-[11px] text-brand">
                            ({prod.actives.join(", ")})
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-stone">
                    Akşama özel ayrılmış güçlü aktif bulunmuyor; destekleyici ve
                    bariyer onarıcı ürünlerinizle rutini tamamlayabilirsiniz.
                  </p>
                )}
              </div>
            </div>

            {analysis.schedule.bothTimes.length > 0 && (
              <div className="border-t border-hairline bg-canvas/70 px-5 py-4 sm:px-6">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                  Sabah &amp; Akşam Güvenle Kullanılabilen Ürünler (Baz /
                  Destekleyici)
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {analysis.schedule.bothTimes.map((prod) => (
                    <span
                      key={`both-${prod.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink ring-1 ring-inset ring-hairline"
                    >
                      <span>{formatProductLabel(prod)}</span>
                      {prod.actives.length > 0 && (
                        <span className="font-mono text-[11px] text-brand">
                          · {prod.actives.join(", ")}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Aynı Ürün İçinde Birlikte Formüle Edilmiş Aktifler */}
          {analysis.sameProductFormulations.length > 0 && (
            <Card className="border-l-4 border-brand p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-wash text-brand"
                >
                  <Info className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                    Ürünler Arası Çakışma Değildir
                  </span>
                  <h3 className="mt-0.5 font-serif text-lg font-medium text-ink">
                    Aynı Ürün İçinde Birlikte Formüle Edilmiş
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone sm:text-sm">
                    Aşağıdaki ikililer iki ayrı ürünün üst üste sürülmesinden
                    değil, tek bir şişenin kendi formülünden kaynaklanır.
                    Üreticiler pH ve konsantrasyonu tek formülde birlikte
                    dengeler; yine de ürünün ambalajındaki kullanım sıklığına
                    uyun.
                  </p>

                  <ul className="mt-3 space-y-2">
                    {analysis.sameProductFormulations.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-linen/70 px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-ink">
                          {formatProductLabel(item.product)}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-brand">
                          {item.activeA} + {item.activeB} (tek formülde)
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          )}

          {/* Uyumlu Ürün Çiftleri */}
          {safeInteractions.length > 0 && (
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                <h3 className="font-serif text-lg font-medium text-ink">
                  Uyumlu Ürün Eşleşmeleri ({safeInteractions.length})
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-wash px-3 py-0.5 text-xs font-semibold text-safe">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-safe"
                  />
                  <span>Aynı Rutinde Kullanılabilir</span>
                </span>
              </div>

              <ul className="divide-y divide-hairline">
                {safeInteractions.map((item) => (
                  <li key={item.id} className="py-3.5 first:pt-3 last:pb-0">
                    <p className="font-mono text-xs font-medium text-ink">
                      <span>{formatProductLabel(item.productA)}</span>{" "}
                      <span className="text-brand">({item.activeA})</span>{" "}
                      <span className="text-stone">×</span>{" "}
                      <span>{formatProductLabel(item.productB)}</span>{" "}
                      <span className="text-brand">({item.activeB})</span>
                    </p>
                    <p className="mt-1 text-xs font-semibold text-safe">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone">
                      {item.tip}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>
      )}
    </div>
  );
}
