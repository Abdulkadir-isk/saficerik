"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  Sparkles,
  X,
} from "lucide-react";
import CompareColumn from "@/components/compare/CompareColumn";
import IngredientDiff from "@/components/compare/IngredientDiff";
import WinnerSummary, {
  type WinnerSummaryData,
} from "@/components/compare/WinnerSummary";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import SectionHeader from "@/components/ui/SectionHeader";
import {
  useBlacklist,
  useUserPreferences,
} from "@/hooks/useStoredCollection";
import {
  unpackComparePayload,
  type CompareProductSummary,
  type CompareProjectionPayload,
  type DupeProductSummary,
} from "@/lib/projections";
import { handleRovingKeyDown, handleTabPanelEscape } from "@/lib/roving";
import { scoreParsedIngredients } from "@/lib/scorerCore";
import { SKIN_PROFILE_LABELS, type ScoredIngredientItem } from "@/lib/types";

const DupeFinderClient = dynamic(
  () => import("@/components/DupeFinderClient"),
  {
    ssr: true,
    loading: () => (
      <div
        role="status"
        aria-label="Muadil bulucu yükleniyor"
        className="mt-8 min-h-[360px] animate-pulse space-y-5 motion-reduce:animate-none md:min-h-[520px] md:space-y-6"
      >
        <Card className="h-44 sm:h-52" aria-hidden="true">
          <span className="sr-only">Yükleniyor</span>
        </Card>
        <div className="space-y-4 md:space-y-5">
          <Card className="h-40 sm:h-48" aria-hidden="true">
            <span className="sr-only">Yükleniyor</span>
          </Card>
          <Card className="hidden h-48 md:block" aria-hidden="true">
            <span className="sr-only">Yükleniyor</span>
          </Card>
        </div>
      </div>
    ),
  }
);

interface CompareUrlParams {
  a: string | null;
  b: string | null;
  mode: string | null;
  target: string | null;
  auto: boolean;
}

function CompareSearchParamsSync({
  onSync,
}: {
  onSync: (params: CompareUrlParams) => void;
}) {
  const searchParams = useSearchParams();
  const a = searchParams.get("a");
  const b = searchParams.get("b");
  const mode = searchParams.get("mode");
  const target = searchParams.get("target");
  const auto = searchParams.get("auto") === "1";

  useEffect(() => {
    onSync({ a, b, mode, target, auto });
  }, [a, b, mode, target, auto, onSync]);

  return null;
}

export type CompareToolMode = "manual" | "dupe";

interface PopularComparison {
  id: string;
  label: string;
  slugA: string;
  slugB: string;
}

const POPULAR_COMPARISONS: PopularComparison[] = [
  {
    id: "nemlendirici-karsilastirma",
    label: "CeraVe vs Bioderma",
    slugA: "cerave-nemlendirici-krem",
    slugB: "bioderma-atoderm-cream-ultra",
  },
  {
    id: "jel-karsilastirma",
    label: "Sensibio vs Isana",
    slugA: "bioderma-sensibio-foaming-gel",
    slugB: "isana-med-ultra-sensitiv-yuz-yikama-jeli",
  },
  {
    id: "spf-karsilastirma",
    label: "Anthelios vs CeraVe SPF",
    slugA: "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50",
    slugB: "cerave-yuz-icin-gunes-koruyucu-krem-spf50",
  },
];

function getItemKey(item: ScoredIngredientItem): string {
  return item.ingredient
    ? `slug:${item.ingredient.slug}`
    : `raw:${item.cleaned || item.raw.toLowerCase()}`;
}

function pickCounterpartProduct(
  firstProduct: CompareProductSummary,
  products: CompareProductSummary[]
): CompareProductSummary {
  const sameCategory = products.find(
    (p) =>
      p.slug !== firstProduct.slug &&
      p.categorySlug === firstProduct.categorySlug
  );
  if (sameCategory) return sameCategory;

  return products.find((p) => p.slug !== firstProduct.slug) ?? firstProduct;
}

interface CompareClientProps {
  payload: CompareProjectionPayload;
  dupeProducts: DupeProductSummary[];
  initialMode?: CompareToolMode;
}

export default function CompareClient({
  payload,
  dupeProducts,
  initialMode = "manual",
}: CompareClientProps) {
  const { products, parsedBySlug } = useMemo(
    () => unpackComparePayload(payload),
    [payload]
  );

  const [urlParams, setUrlParams] = useState<CompareUrlParams>({
    a: null,
    b: null,
    mode: null,
    target: null,
    auto: false,
  });

  const handleSyncUrlParams = useCallback((next: CompareUrlParams) => {
    setUrlParams((prev) =>
      prev.a === next.a &&
      prev.b === next.b &&
      prev.mode === next.mode &&
      prev.target === next.target &&
      prev.auto === next.auto
        ? prev
        : next
    );
  }, []);

  const paramA = urlParams.a;
  const paramB = urlParams.b;
  const modeParam = urlParams.mode;
  const targetParam = urlParams.target;
  const autoParam = urlParams.auto;

  const resolvedModeFromUrl: CompareToolMode = useMemo(() => {
    if (modeParam === "dupe") return "dupe";
    if (modeParam === "manual") return "manual";
    if (paramA || paramB) return "manual";
    if (targetParam) return "dupe";
    return initialMode;
  }, [modeParam, paramA, paramB, targetParam, initialMode]);

  const [toolMode, setToolMode] =
    useState<CompareToolMode>(resolvedModeFromUrl);

  const resolvedInitialPair = useMemo(() => {
    const defaultA =
      products.find((p) => p.slug === POPULAR_COMPARISONS[0].slugA) ??
      products[0];
    const defaultB =
      products.find((p) => p.slug === POPULAR_COMPARISONS[0].slugB) ??
      products[1] ??
      products[0];

    const foundA = paramA
      ? products.find((p) => p.slug === paramA.trim().toLowerCase())
      : undefined;
    const foundB = paramB
      ? products.find((p) => p.slug === paramB.trim().toLowerCase())
      : undefined;

    if (foundA && foundB && foundA.slug !== foundB.slug) {
      return { slugA: foundA.slug, slugB: foundB.slug };
    }

    if (foundA) {
      const autoB = pickCounterpartProduct(foundA, products);
      return { slugA: foundA.slug, slugB: autoB.slug };
    }

    if (foundB) {
      const autoA = pickCounterpartProduct(foundB, products);
      return { slugA: autoA.slug, slugB: foundB.slug };
    }

    return { slugA: defaultA.slug, slugB: defaultB.slug };
  }, [paramA, paramB, products]);

  const [slugA, setSlugA] = useState<string>(resolvedInitialPair.slugA);
  const [slugB, setSlugB] = useState<string>(resolvedInitialPair.slugB);
  const [autoNoticeDismissed, setAutoNoticeDismissed] =
    useState<boolean>(false);

  const { profile, fragranceFree, ready: prefsReady } = useUserPreferences();
  const { blacklist } = useBlacklist();

  useEffect(() => {
    setToolMode(resolvedModeFromUrl);
  }, [resolvedModeFromUrl]);

  useEffect(() => {
    setSlugA(resolvedInitialPair.slugA);
    setSlugB(resolvedInitialPair.slugB);
    setAutoNoticeDismissed(false);
  }, [resolvedInitialPair, autoParam]);

  const productA = useMemo(
    () => products.find((p) => p.slug === slugA) ?? products[0],
    [products, slugA]
  );

  const productB = useMemo(
    () => products.find((p) => p.slug === slugB) ?? products[1] ?? products[0],
    [products, slugB]
  );

  const resultA = useMemo(() => {
    const parsed = parsedBySlug.get(productA.slug) ?? [];
    return scoreParsedIngredients(parsed, {
      profile,
      fragranceFree,
      blacklist,
    });
  }, [productA.slug, parsedBySlug, profile, fragranceFree, blacklist]);

  const resultB = useMemo(() => {
    const parsed = parsedBySlug.get(productB.slug) ?? [];
    return scoreParsedIngredients(parsed, {
      profile,
      fragranceFree,
      blacklist,
    });
  }, [productB.slug, parsedBySlug, profile, fragranceFree, blacklist]);

  const diffBreakdown = useMemo(() => {
    const mapA = new Map<string, ScoredIngredientItem>();
    for (const item of resultA.items) {
      const key = getItemKey(item);
      if (!mapA.has(key)) mapA.set(key, item);
    }

    const mapB = new Map<string, ScoredIngredientItem>();
    for (const item of resultB.items) {
      const key = getItemKey(item);
      if (!mapB.has(key)) mapB.set(key, item);
    }

    const shared: ScoredIngredientItem[] = [];
    const onlyA: ScoredIngredientItem[] = [];
    const onlyB: ScoredIngredientItem[] = [];

    for (const [key, item] of mapA.entries()) {
      if (mapB.has(key)) {
        shared.push(item);
      } else {
        onlyA.push(item);
      }
    }

    for (const [key, item] of mapB.entries()) {
      if (!mapA.has(key)) {
        onlyB.push(item);
      }
    }

    const groupRank = { beneficial: 0, caution: 1, base: 2 };
    shared.sort((x, y) => groupRank[x.group] - groupRank[y.group]);
    onlyA.sort((x, y) => groupRank[x.group] - groupRank[y.group]);
    onlyB.sort((x, y) => groupRank[x.group] - groupRank[y.group]);

    return { shared, onlyA, onlyB };
  }, [resultA, resultB]);

  const winnerSummary = useMemo<WinnerSummaryData>(() => {
    if (!resultA.isReliable || !resultB.isReliable) {
      return {
        winner: "tie",
        pointGap: null,
        badgeLabel: "Güvenilir Değil",
        badgeTone: "bg-linen text-stone",
        headline: "Karşılaştırma için güvenilir skor üretilemedi",
        detail:
          "Ürünlerden en az birinde sözlük eşleşmesi %50'nin altında kaldığı veya ilk 5 ANA bileşenden biri tanımlanamadığı için sayısal puan karşılaştırması gizlendi.",
      };
    }

    const diff = resultA.score - resultB.score;
    const fragA = resultA.items.some((i) => i.ingredient?.fragrance);
    const fragB = resultB.items.some((i) => i.ingredient?.fragrance);
    const alcA = resultA.items.some((i) => i.ingredient?.dryingAlcohol);
    const alcB = resultB.items.some((i) => i.ingredient?.dryingAlcohol);

    if (diff === 0) {
      let tieReason = `İki ürün ${diffBreakdown.shared.length} ortak bileşen paylaşıyor; doku ve konsantrasyon sırasına göre tercih yapabilirsiniz.`;
      if (fragA !== fragB) {
        tieReason = fragA
          ? `Toplam skorlar eşit olsa da ${productB.brand} parfümsüz formülüyle hassasiyet riskini azaltıyor.`
          : `Toplam skorlar eşit olsa da ${productA.brand} parfümsüz formülüyle hassasiyet riskini azaltıyor.`;
      } else if (alcA !== alcB) {
        tieReason = alcA
          ? `Toplam skorlar eşit olsa da ${productB.brand} kurutucu uçucu alkol içermemesiyle öne çıkıyor.`
          : `Toplam skorlar eşit olsa da ${productA.brand} kurutucu uçucu alkol içermemesiyle öne çıkıyor.`;
      }

      return {
        winner: "tie",
        pointGap: 0,
        badgeLabel: "Eşit Skor",
        badgeTone: "bg-linen text-ink",
        headline: `${SKIN_PROFILE_LABELS[profile]} profilinde iki ürün eşit (${resultA.score}/100)`,
        detail: tieReason,
      };
    }

    const winnerIsA = diff > 0;
    const winnerProduct = winnerIsA ? productA : productB;
    const loserProduct = winnerIsA ? productB : productA;
    const winnerResult = winnerIsA ? resultA : resultB;
    const loserResult = winnerIsA ? resultB : resultA;
    const winnerHasFrag = winnerIsA ? fragA : fragB;
    const loserHasFrag = winnerIsA ? fragB : fragA;
    const winnerHasAlc = winnerIsA ? alcA : alcB;
    const loserHasAlc = winnerIsA ? alcB : alcA;
    const pointGap = Math.abs(diff);

    const winnerBlacklist = winnerResult.warnings.filter(
      (w) => w.isBlacklist
    ).length;
    const loserBlacklist = loserResult.warnings.filter(
      (w) => w.isBlacklist
    ).length;
    const winnerPregUnsafe = winnerResult.items.filter(
      (i) => i.ingredient && !i.ingredient.pregnancySafe
    ).length;
    const loserPregUnsafe = loserResult.items.filter(
      (i) => i.ingredient && !i.ingredient.pregnancySafe
    ).length;
    const winnerComedoHigh = winnerResult.items.filter(
      (i) => i.ingredient && i.ingredient.comedogenic >= 4
    ).length;
    const loserComedoHigh = loserResult.items.filter(
      (i) => i.ingredient && i.ingredient.comedogenic >= 4
    ).length;
    const winnerHighWarnings = winnerResult.warnings.filter(
      (w) => w.severity === "high"
    ).length;
    const loserHighWarnings = loserResult.warnings.filter(
      (w) => w.severity === "high"
    ).length;

    let reason: string;
    if (winnerBlacklist < loserBlacklist) {
      reason =
        winnerBlacklist === 0
          ? `Kişisel kara listenizdeki bileşenleri içermemesi sayesinde ${loserProduct.brand} ürününün önüne geçiyor.`
          : `Kişisel kara listenizdeki kurallarla ${loserBlacklist - winnerBlacklist} adet daha az çakışma içeriyor.`;
    } else if (profile === "pregnant" && winnerPregUnsafe < loserPregUnsafe) {
      reason =
        winnerPregUnsafe === 0
          ? "Hamilelik/emzirmede dikkat gerektiren bileşen içermemesi farkı oluşturuyor."
          : `Hamilelik/emzirmede dikkat gerektiren ${loserPregUnsafe - winnerPregUnsafe} adet daha az bileşen barındırıyor.`;
    } else if (!winnerHasFrag && loserHasFrag) {
      reason = `Parfümsüz formülüyle ${loserProduct.brand} ürününe kıyasla daha düşük hassasiyet riski sunuyor.`;
    } else if (!winnerHasAlc && loserHasAlc) {
      reason =
        "Kurutucu uçucu alkol içermemesi sayesinde cilt bariyerini daha nazik koruyor.";
    } else if (
      (profile === "oily" || profile === "combo") &&
      winnerComedoHigh < loserComedoHigh
    ) {
      reason = `Gözenek tıkama potansiyeli yüksek ${loserComedoHigh - winnerComedoHigh} adet daha az bileşen içeriyor.`;
    } else if (winnerResult.counts.caution < loserResult.counts.caution) {
      reason = `Seçili profilde ${loserResult.counts.caution - winnerResult.counts.caution} adet daha az dikkat gerektiren bileşen barındırıyor.`;
    } else if (winnerResult.counts.beneficial > loserResult.counts.beneficial) {
      reason = `Formülünde ${winnerResult.counts.beneficial - loserResult.counts.beneficial} adet daha fazla faydalı bileşen yer alıyor.`;
    } else if (winnerHighWarnings < loserHighWarnings) {
      reason = `Seçili profilde ${loserHighWarnings - winnerHighWarnings} adet daha az yüksek dikkat uyarısı üretiyor.`;
    } else {
      reason =
        "İlk 5 ANA bileşen ağırlığı ve risk dengesi açısından seçili profile daha uyumlu görünüyor.";
    }

    return {
      winner: winnerIsA ? "A" : "B",
      pointGap,
      badgeLabel: `+${pointGap} puan önde`,
      badgeTone: "bg-safe-wash text-safe",
      headline: `${winnerProduct.brand} — ${winnerProduct.name} (+${pointGap} puan)`,
      detail: reason,
    };
  }, [
    productA,
    productB,
    resultA,
    resultB,
    profile,
    diffBreakdown.shared.length,
  ]);

  const handleChangeA = (nextSlug: string) => {
    if (nextSlug === slugB) {
      setSlugB(slugA);
    }
    setSlugA(nextSlug);
  };

  const handleChangeB = (nextSlug: string) => {
    if (nextSlug === slugA) {
      setSlugA(slugB);
    }
    setSlugB(nextSlug);
    setAutoNoticeDismissed(true);
  };

  const handleSwap = () => {
    setSlugA(slugB);
    setSlugB(slugA);
    setAutoNoticeDismissed(true);
  };

  const showAutoSelectedNotice = autoParam && !paramB && !autoNoticeDismissed;

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      <Suspense fallback={null}>
        <CompareSearchParamsSync onSync={handleSyncUrlParams} />
      </Suspense>

      {/* 1. Editöryal Başlık Şeridi & İki Modlu Segment Kontrol (Elle seç | Muadil bul) */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <SectionHeader
          as="h1"
          overline={
            toolMode === "dupe"
              ? "Ağırlıklı INCI Benzerlik Motoru"
              : "Yan Yana Formül Karşılaştırma"
          }
          title={toolMode === "dupe" ? "Muadil Bulucu" : "İki Ürünü Kıyasla"}
          subtitle={
            toolMode === "dupe"
              ? "Su ve gliserin gibi standart baz çözücüleri dışarıda bırakarak, ana aktif ve fonksiyonel bileşen örtüşmesine göre en yakın formül alternatiflerini yüzde benzerlik çubuğuyla keşfedin."
              : "Kararsız kaldığınız iki formülün cilt profilinize göre uyum skorlarını, ortak etken maddelerini ve ayrışan bileşenlerini tek monografide karşılaştırın."
          }
          action={
            toolMode === "manual" ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs lg:gap-x-3 lg:gap-y-1.5">
                <span className="font-medium text-stone">Hızlı kıyasla:</span>
                {POPULAR_COMPARISONS.map((preset) => {
                  const active =
                    (slugA === preset.slugA && slugB === preset.slugB) ||
                    (slugA === preset.slugB && slugB === preset.slugA);

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSlugA(preset.slugA);
                        setSlugB(preset.slugB);
                      }}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center px-1.5 underline-offset-4 transition-colors hover:underline lg:min-h-0 lg:min-w-0 lg:px-0 ${
                        active
                          ? "font-semibold text-brand underline"
                          : "font-medium text-ink hover:text-brand"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            ) : undefined
          }
        />

        {/* İki Modlu Segment Kontrol: Elle seç | Muadil bul */}
        <div
          role="tablist"
          aria-label="Karşılaştırma ve muadil modu"
          onKeyDown={(e) =>
            handleRovingKeyDown(e, '[role="tab"]', true, "horizontal")
          }
          className="mt-6 inline-flex w-full max-w-full rounded-2xl bg-linen p-1 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            id="compare-tab-manual"
            aria-selected={toolMode === "manual"}
            aria-controls="compare-panel-manual"
            tabIndex={toolMode === "manual" ? 0 : -1}
            onClick={() => setToolMode("manual")}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs transition-colors sm:flex-initial sm:text-sm lg:min-h-0 ${
              toolMode === "manual"
                ? "bg-surface font-semibold text-ink shadow-sm"
                : "font-medium text-stone hover:text-ink"
            }`}
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Elle seç</span>
          </button>

          <button
            type="button"
            role="tab"
            id="compare-tab-dupe"
            aria-selected={toolMode === "dupe"}
            aria-controls="compare-panel-dupe"
            tabIndex={toolMode === "dupe" ? 0 : -1}
            onClick={() => setToolMode("dupe")}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs transition-colors sm:flex-initial sm:text-sm lg:min-h-0 ${
              toolMode === "dupe"
                ? "bg-surface font-semibold text-ink shadow-sm"
                : "font-medium text-stone hover:text-ink"
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Muadil bul</span>
          </button>
        </div>
      </header>

      {toolMode === "dupe" ? (
        <div
          id="compare-panel-dupe"
          role="tabpanel"
          aria-labelledby="compare-tab-dupe"
          onKeyDown={(e) => handleTabPanelEscape(e, "compare-tab-dupe")}
        >
          <DupeFinderClient
            embedded
            products={dupeProducts}
            targetParam={targetParam}
          />
        </div>
      ) : (
        <div
          id="compare-panel-manual"
          role="tabpanel"
          aria-labelledby="compare-tab-manual"
          onKeyDown={(e) => handleTabPanelEscape(e, "compare-tab-manual")}
        >
      {/* 2. Ürün Seçim Kartı */}
      {showAutoSelectedNotice && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-hairline bg-linen/80 px-4 py-3 text-xs text-ink"
        >
          <p className="leading-relaxed">
            İkinci ürün (
            <strong className="font-semibold">
              {productB.brand} — {productB.name}
            </strong>
            ) otomatik seçildi — listeden değiştir.
          </p>
          <button
            type="button"
            onClick={() => setAutoNoticeDismissed(true)}
            aria-label="Otomatik seçim bilgisini kapat"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-stone transition-colors hover:bg-surface hover:text-ink lg:h-8 lg:w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <Card
        as="section"
        aria-label="Kıyaslama seçimleri"
        className="mt-8 p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-11 md:items-end md:gap-4">
          <div className="min-w-0 md:col-span-5">
            <label
              htmlFor="compare-select-a"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              1. Ürün
            </label>
            <select
              id="compare-select-a"
              value={productA.slug}
              onChange={(e) => handleChangeA(e.target.value)}
              className="min-h-[44px] w-full truncate rounded-xl bg-surface px-3.5 py-2.5 text-xs font-medium text-ink ring-1 ring-inset ring-field transition-shadow focus:ring-brand sm:text-sm lg:min-h-0"
            >
              {products.map((p) => (
                <option key={`a-${p.id}`} value={p.slug}>
                  {p.brand} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-center md:col-span-1">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="İki ürünün yerini değiştir"
              title="Ürünleri yer değiştir"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-linen text-brand transition-colors hover:bg-brand-wash lg:h-10 lg:w-10"
            >
              <ArrowLeftRight
                className="h-4 w-4 rotate-90 md:rotate-0"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="min-w-0 md:col-span-5">
            <label
              htmlFor="compare-select-b"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              2. Ürün
            </label>
            <select
              id="compare-select-b"
              value={productB.slug}
              onChange={(e) => handleChangeB(e.target.value)}
              className="min-h-[44px] w-full truncate rounded-xl bg-surface px-3.5 py-2.5 text-xs font-medium text-ink ring-1 ring-inset ring-field transition-shadow focus:ring-brand sm:text-sm lg:min-h-0"
            >
              {products.map((p) => (
                <option key={`b-${p.id}`} value={p.slug}>
                  {p.brand} — {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* 3. Seçili Profilin İçin Öne Çıkan Özet Kartı */}
      <WinnerSummary
        profile={profile}
        prefsReady={prefsReady}
        summary={winnerSummary}
      />

      {/* 4. Yan Yana Büyük JetBrains Mono Skor Kıyaslama Kartları */}
      <section
        aria-label="Yan yana ürün skor kıyaslaması"
        className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-6 md:gap-y-0"
      >
        <CompareColumn
          slot="A"
          label="01 · Birinci Ürün"
          product={productA}
          result={resultA}
          isWinner={winnerSummary.winner === "A"}
          prefsReady={prefsReady}
        />
        <CompareColumn
          slot="B"
          label="02 · İkinci Ürün"
          product={productB}
          result={resultB}
          isWinner={winnerSummary.winner === "B"}
          prefsReady={prefsReady}
        />
      </section>

      {/* 5 & 6. Ortak ve Ayrışan Bileşenler */}
      <IngredientDiff
        brandA={productA.brand}
        brandB={productB.brand}
        shared={diffBreakdown.shared}
        onlyA={diffBreakdown.onlyA}
        onlyB={diffBreakdown.onlyB}
      />
        </div>
      )}

      {/* Kesinlikle Tıbbi Tavsiye Değildir — ReportCard ve RoutineChecker ile Tutarlı Görünür Not */}
      <aside
        aria-labelledby="compare-medical-disclaimer-heading"
        data-testid="medical-disclaimer-box"
        className="mt-10 break-inside-avoid rounded-2xl border border-hairline border-l-4 border-l-terracotta bg-canvas p-4 sm:p-5 print:break-inside-avoid print:bg-surface"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-terracotta-wash text-terracotta-ink"
          >
            <AlertTriangle className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-terracotta-ink">
                Önemli Bilgilendirme
              </span>
              <h2
                id="compare-medical-disclaimer-heading"
                className="mt-0.5 font-display text-base font-semibold text-ink sm:text-[17px]"
              >
                Kesinlikle Tıbbi Tavsiye Değildir
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-stone sm:text-[13px]">
              Ürün kıyaslama ve muadil benzerlik skorları yalnızca kozmetik
              içerik okuryazarlığı amacıyla hazırlanmıştır;{" "}
              <strong className="font-semibold text-ink">
                kesinlikle tıbbi teşhis, tedavi veya dermatolog görüşü yerine
                geçmez.
              </strong>
            </p>

            <p className="text-xs leading-relaxed text-stone sm:text-[13px]">
              Markalar ürün formüllerini haber vermeden güncelleyebilir ve
              etiketlerde tam yüzde oranları yer almaz; kesin kontrol için her
              zaman elinizdeki ambalajın güncel INCI listesini esas alın ve
              alerji, egzama, rozasea veya hamilelik/emzirme durumlarında uzman
              hekime danışın.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs print:hidden">
              <Link
                href="/hakkinda"
                className="group inline-flex min-h-[44px] items-center gap-1 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
              >
                <span>Skorlama Metodolojisi</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/kaynaklar"
                className="group inline-flex min-h-[44px] items-center gap-1 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
              >
                <span>Bilimsel Kaynaklar</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </PageContainer>
  );
}
