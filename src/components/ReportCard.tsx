"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, ExternalLink, Printer } from "lucide-react";
import FormulaRingChart from "@/components/FormulaRingChart";
import GroupBreakdownBar from "@/components/GroupBreakdownBar";
import Button, { buttonClassName } from "@/components/ui/Button";
import { CTA, ctaWithCount } from "@/lib/cta";
import { getScoreTone } from "@/lib/scoreTone";
import {
  SKIN_PROFILE_LABELS,
  type ScoredIngredientItem,
  type ScoreResult,
} from "@/lib/types";

interface ReportCardProps {
  result: ScoreResult;
  sourceTitle?: string | null;
  sizes?: string[];
  sourceUrl?: string;
  sourceLabel?: string;
  verifiedAt?: string;
  optionalIngredients?: string[];
}

function isSafeHttpUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

type FilterMode = "all" | "core" | "caution";

function getItemStatusMeta(item: ScoredIngredientItem) {
  if (item.blacklisted) {
    return {
      label: "Kara Listenizde",
      dotClass: "bg-risk",
      textClass: "text-risk",
    };
  }

  if (!item.matched || !item.ingredient) {
    return {
      label: "Sözlük Dışı",
      dotClass: "bg-stone",
      textClass: "text-stone",
    };
  }

  if (item.effectiveRisk === "high") {
    return {
      label: "Yüksek Dikkat",
      dotClass: "bg-risk",
      textClass: "text-risk",
    };
  }

  if (item.effectiveRisk === "med" || item.group === "caution") {
    return {
      label: "Orta Dikkat",
      dotClass: "bg-caution",
      textClass: "text-caution",
    };
  }

  if (item.group === "beneficial") {
    return {
      label: "Faydalı",
      dotClass: "bg-safe",
      textClass: "text-safe",
    };
  }

  return {
    label: "Temel Baz",
    dotClass: "bg-stone/45",
    textClass: "text-stone",
  };
}

function formatFallbackTitle(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((word) =>
      word.length > 1
        ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        : word
    )
    .join(" ");
}

function formatPosition(pos: number): string {
  return pos < 10 ? `#0${pos}` : `#${pos}`;
}

export default function ReportCard({
  result,
  sourceTitle,
  sizes,
  sourceUrl,
  sourceLabel,
  verifiedAt,
  optionalIngredients = [],
}: ReportCardProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [showStickyBar, setShowStickyBar] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const scoreHeaderRef = useRef<HTMLDivElement | null>(null);

  const {
    score,
    isReliable,
    unreliabilityReason,
    unmatchedIngredients,
    verdict,
    profile,
    fragranceFree,
    counts,
    warnings,
    items,
  } = result;

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId: number | null = null;

    const updateStickyVisibility = () => {
      rafId = null;
      if (window.innerWidth >= 1024) {
        setShowStickyBar((prev) => (prev ? false : prev));
        return;
      }

      const scoreEl = scoreHeaderRef.current;
      const sectionEl = sectionRef.current;
      if (!scoreEl || !sectionEl) {
        setShowStickyBar((prev) => (prev ? false : prev));
        return;
      }

      const scoreRect = scoreEl.getBoundingClientRect();
      const sectionRect = sectionEl.getBoundingClientRect();
      const headerEl = document.querySelector("header");
      const cssHeaderHeight = Number.parseFloat(
        window
          .getComputedStyle(document.documentElement)
          .getPropertyValue("--header-h")
      );
      const headerHeight =
        headerEl?.getBoundingClientRect().height ||
        (Number.isFinite(cssHeaderHeight) && cssHeaderHeight > 0
          ? cssHeaderHeight
          : 65);
      const showThreshold = headerHeight + 7;
      const hideThreshold = headerHeight * 2;
      const shouldShow =
        scoreRect.bottom <= showThreshold && sectionRect.bottom > hideThreshold;

      setShowStickyBar((prev) => (prev === shouldShow ? prev : shouldShow));
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateStickyVisibility);
    };

    updateStickyVisibility();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [counts.total, items.length, isReliable, filterMode]);

  if (counts.total === 0 || items.length === 0) {
    return (
      <section className="border-l-2 border-hairline py-6 pl-6">
        <p className="font-serif text-xl font-medium text-ink">
          Çözümlenebilir bir bileşen bulunamadı
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-stone">
          Etiketteki bileşenleri virgül veya satır sonuyla ayırarak yapıştırın
          (ör. <span className="font-mono">Aqua, Glycerin, Niacinamide</span>)
          ya da hızlı örneklerden birini seçin.
        </p>
      </section>
    );
  }

  const tone = getScoreTone(score);
  const safeTotal = Math.max(counts.total, 1);
  const matchPct = Math.round((counts.matched / safeTotal) * 100);

  const unreliabilityMessage =
    unreliabilityReason === "both"
      ? `Formüldeki bileşenlerin %50'sinden azı (${counts.matched}/${counts.total}, %${matchPct}) sözlükte eşleşti ve ilk 5 ANA bileşenden ${counts.coreUnmatched} tanesi tanımlanamadı. Yanıltıcı bir sonuç üretmemek için sayısal skor gizlendi.`
      : unreliabilityReason === "unmatched_core"
        ? `Formülün ana gövdesini oluşturan ilk 5 ANA bileşenden ${counts.coreUnmatched} tanesi sözlükte eşleşmedi (${counts.matched}/${counts.total} bileşen tanımlandı). Yüksek konsantrasyonlu bileşenler doğrulanamadığı için sayısal skor gizlendi.`
        : `Formüldeki bileşenlerin %50'sinden azı (${counts.matched}/${counts.total}, %${matchPct}) sözlükte eşleşti. Yetersiz eşleşme verisiyle yanıltıcı puan üretmemek için sayısal skor gizlendi.`;

  const filteredItems = items.filter((item) => {
    if (filterMode === "core") return item.isCore;
    if (filterMode === "caution") return item.group === "caution";
    return true;
  });

  const displayTitle = sourceTitle?.trim() || "İncelenen Formül";
  const safeSourceUrl = isSafeHttpUrl(sourceUrl) ? sourceUrl : null;
  const resolvedSourceLabel = sourceLabel?.trim() || "Resmi Ürün Kaynağı";
  const resolvedVerifiedAt = verifiedAt?.trim() || null;

  return (
    <section ref={sectionRef} aria-label="İçerik Analiz Raporu">
      {/* İnce, Çerçevesiz, Sabit (Sticky) Mobil Özet Çubuğu — Sıfır CLS */}
      <div
        data-print-hide="true"
        className="sticky top-[var(--header-h)] z-30 -mx-5 h-0 overflow-visible sm:-mx-7 lg:hidden print:hidden"
      >
        <div
          aria-hidden={!showStickyBar}
          className={`border-b border-hairline bg-canvas/95 px-4 py-2.5 backdrop-blur-md transition-[opacity,transform] duration-200 ease-out sm:px-6 ${
            showStickyBar
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-1 opacity-0"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink">
              {displayTitle}
            </span>

            {isReliable ? (
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone.pill}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`}
                />
                <span className="font-mono tabular-nums">{score}/100</span>
                <span className="sr-only sm:not-sr-only sm:font-sans sm:font-medium">
                  · {verdict}
                </span>
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-stone"
                />
                <span>Güvenilir skor üretilemedi</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-9">
      {/* 1. Üst Kaynak Satırı & Monograf Skor Başlığı */}
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3.5">
          <div className="min-w-0 text-xs text-stone">
            {sourceTitle ? (
              <>
                <span className="font-semibold uppercase tracking-[0.12em] text-stone">
                  İncelenen Formül:
                </span>{" "}
                <strong className="break-words font-medium text-ink">
                  {sourceTitle}
                </strong>
              </>
            ) : (
              <span className="font-semibold uppercase tracking-[0.12em] text-stone">
                İçerik Analiz Raporu
              </span>
            )}
            {sizes && sizes.length > 0 && (
              <span className="mt-1 block font-mono text-[11px] text-stone">
                Mevcut boylar: {sizes.join(" · ")}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-stone">
              {counts.matched}/{counts.total} bileşen sözlükte eşleşti
            </span>
            <Button
              variant="chip"
              size="sm"
              onClick={() => window.print()}
              aria-label="İçerik analiz raporunu yazdır veya PDF olarak kaydet"
              iconLeft={
                <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              }
              className="print:hidden"
            >
              {CTA.print}
            </Button>
          </div>
        </div>

        {safeSourceUrl && (
          <div
            data-testid="product-source-strip"
            className="mb-6 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-hairline bg-linen/60 px-3.5 py-2.5 text-xs print:bg-surface"
          >
            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-semibold uppercase tracking-[0.12em] text-stone">
                Ürün Etiket Kaynağı:
              </span>
              <Button
                as="a"
                href={safeSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="ghost"
                size="sm"
                className="!px-2 !text-brand hover:!bg-brand-wash/60 hover:!text-brand-deep"
                iconRight={
                  <ExternalLink
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                }
              >
                <span className="break-words">{resolvedSourceLabel}</span>
              </Button>
            </div>

            {resolvedVerifiedAt && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-surface px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink ring-1 ring-inset ring-hairline">
                Doğrulama: {resolvedVerifiedAt}
              </span>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
          {/* Sol: Büyük JetBrains Mono 0-100 Skor (veya Güvenilir Skor Üretilemedi Durumu) */}
          <div ref={scoreHeaderRef} className="md:col-span-6">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
              Cilt Uyum Skoru
            </span>

            {isReliable ? (
              <div className="mt-2 flex flex-wrap items-baseline gap-3.5">
                <div className="flex items-baseline">
                  <span
                    className={`font-mono text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl ${tone.text}`}
                  >
                    {score}
                  </span>
                  <span className="ml-1.5 font-mono text-lg text-stone">
                    /100
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold ${tone.pill}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
                  />
                  <span>{verdict}</span>
                </span>
              </div>
            ) : (
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-linen px-3.5 py-1.5 text-xs font-semibold text-ink">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-stone"
                  />
                  <span>Güvenilir skor üretilemedi</span>
                </span>
                <span className="font-mono text-xs text-stone">
                  %{matchPct} sözlük eşleşmesi
                </span>
              </div>
            )}

            <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-stone">
              <span className="rounded-full bg-linen px-3 py-1 font-medium text-ink">
                Profil: {SKIN_PROFILE_LABELS[profile]}
              </span>
              {fragranceFree && (
                <span className="rounded-full bg-brand-wash px-3 py-1 font-medium text-brand">
                  Parfümsüz Tercihi Açık
                </span>
              )}
              <span className="font-mono text-xs text-stone">
                · İlk {counts.core} ANA bileşen ağırlıklı
              </span>
            </div>
          </div>

          {/* Sağ: 3 Renkli İnce Yatay Dağılım Çubuğu & Nokta Göstergeleri */}
          <div className="md:col-span-6">
            <div className="mb-2.5 flex items-baseline justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Formül Dağılımı
              </span>
              <span className="font-mono text-xs text-stone">
                {counts.total} toplam bileşen
              </span>
            </div>

            <GroupBreakdownBar
              beneficial={counts.beneficial}
              base={counts.base}
              caution={counts.caution}
              ariaLabel={`Madde dağılımı: ${counts.beneficial} faydalı, ${counts.base} baz, ${counts.caution} dikkat`}
              showPercentages
              barHeightClass="h-2.5"
              legendClassName="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs"
            />
          </div>
        </div>

        {/* Etkileşimli Dairesel Formül Halkası (F1 güvenilirlik uyarısı aktifse temiz gizlenir) */}
        <FormulaRingChart result={result} />

        {!isReliable && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 border-l-2 border-stone/40 py-1 pl-4"
          >
            <p className="text-sm font-semibold text-ink">
              Güvenilir skor üretilemedi
            </p>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-stone sm:text-sm">
              {unreliabilityMessage}
            </p>

            {unmatchedIngredients.length > 0 && (
              <div className="mt-3">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                  Sözlükte Eşleşmeyen Maddeler ({unmatchedIngredients.length})
                </span>
                <ul
                  aria-label="Sözlükte eşleşmeyen maddeler"
                  className="mt-2 flex flex-wrap gap-1.5"
                >
                  {unmatchedIngredients.map((unmatched) => (
                    <li
                      key={`${unmatched.position}-${unmatched.raw}`}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-linen px-3 py-1 font-mono text-xs text-ink"
                    >
                      <span className="shrink-0 text-stone">
                        {formatPosition(unmatched.position)}
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {unmatched.raw}
                      </span>
                      {unmatched.isCore && (
                        <span className="shrink-0 rounded-full bg-terracotta-wash px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-terracotta-ink">
                          ANA
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Profil & Kara Liste Uyarıları (Kutu Yok — Yalnızca border-l-2) */}
      <div className="border-t border-hairline pt-7">
        <h2 className="font-serif text-xl font-medium text-ink">
          Profil &amp; Kara Liste Bulguları
        </h2>

        {warnings.length === 0 ? (
          <div className="mt-4 border-l-2 border-safe py-0.5 pl-4 text-sm leading-relaxed text-stone">
            <strong className="font-semibold text-ink">
              {SKIN_PROFILE_LABELS[profile]}
            </strong>{" "}
            profiliniz
            {fragranceFree ? " ve parfümsüz tercihiniz" : ""} için öne çıkan bir
            risk veya kara liste eşleşmesi tespit edilmedi.
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {warnings.map((warn, index) => {
              const isBlacklist = Boolean(warn.isBlacklist);
              const isHigh = warn.severity === "high";
              const lineColor =
                isBlacklist || isHigh ? "border-risk" : "border-caution";

              return (
                <li
                  key={`${warn.ingredientSlug ?? "warn"}-${index}`}
                  className={`border-l-2 py-0.5 pl-4 ${lineColor}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isBlacklist ? "text-risk" : "text-ink"
                      }`}
                    >
                      {warn.title}
                    </span>

                    {isBlacklist && (
                      <span className="rounded-full bg-risk-wash px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-risk">
                        -20 PUAN · KARA LİSTE
                      </span>
                    )}

                    {warn.isCore && (
                      <span className="rounded-full bg-terracotta-wash px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-terracotta-ink">
                        ANA BİLEŞEN
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone">
                    {warn.description}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* 3. Hızlı Filtreli Çift Katmanlı Bileşen Çözümlemesi (Yalnızca divide-y divide-hairline) */}
      <div
        id="bilesen-cozumlemesi"
        className="scroll-mt-24 border-t border-hairline pt-8"
      >
        <div className="flex flex-col justify-between gap-4 pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              Çift Katmanlı Bileşen Çözümlemesi
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-stone">
              İlk 5 sıradaki{" "}
              <strong className="font-mono font-semibold text-terracotta-ink">
                ANA
              </strong>{" "}
              bileşenler formülün en yoğun gövdesini oluşturur. Komedojenik
              ölçek: <span className="font-mono">0</span> (tıkamaz) –{" "}
              <span className="font-mono">5</span> (yüksek).
            </p>
          </div>

          {/* Tümü | İlk 5 ANA | Dikkat Hızlı Görünüm Filtresi */}
          <div
            role="tablist"
            onKeyDown={(e) =>
              handleRovingKeyDown(e, '[role="tab"]', true, "horizontal")
            }
            aria-label="Bileşen görünüm filtresi"
            className="flex w-full max-w-full rounded-full bg-linen p-1 sm:inline-flex sm:w-auto sm:shrink-0 sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "all"}
              id="report-tab-all"
              aria-controls="report-panel"
              tabIndex={filterMode === "all" ? 0 : -1}
              onClick={() => setFilterMode("all")}
              className={`inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center whitespace-nowrap rounded-full px-2 py-2 text-xs transition-colors sm:flex-initial sm:px-3 lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                filterMode === "all"
                  ? "bg-surface font-semibold text-ink shadow-sm"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              Tümü ({counts.total})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "core"}
              id="report-tab-core"
              aria-controls="report-panel"
              tabIndex={filterMode === "core" ? 0 : -1}
              onClick={() => setFilterMode("core")}
              className={`inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center whitespace-nowrap rounded-full px-2 py-2 text-xs transition-colors sm:flex-initial sm:px-3 lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                filterMode === "core"
                  ? "bg-surface font-semibold text-ink shadow-sm"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              İlk 5 ANA ({counts.core})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "caution"}
              id="report-tab-caution"
              aria-controls="report-panel"
              tabIndex={filterMode === "caution" ? 0 : -1}
              onClick={() => setFilterMode("caution")}
              className={`inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center whitespace-nowrap rounded-full px-2 py-2 text-xs transition-colors sm:flex-initial sm:px-3 lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                filterMode === "caution"
                  ? "bg-surface font-semibold text-ink shadow-sm"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              Dikkat ({counts.caution})
            </button>
          </div>
        </div>

        {/* Masaüstü Sütun Başlığı */}
        <div className="hidden grid-cols-12 gap-4 border-b border-t border-hairline py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone md:grid">
          <div className="col-span-2">Sıra</div>
          <div className="col-span-4">Türkçe Ad &amp; INCI</div>
          <div className="col-span-3">İşlev &amp; Komedojenik</div>
          <div className="col-span-3">Uyum &amp; Not</div>
        </div>

        {filteredItems.length === 0 ? (
          <div role="tabpanel" id="report-panel" aria-labelledby={`report-tab-${filterMode}`} className="border-b border-t border-hairline py-8 md:border-t-0">
            <p className="text-sm text-stone">
              {filterMode === "caution"
                ? "Bu formülde seçili cilt profiliniz için dikkat gerektiren bir bileşen bulunmuyor."
                : "Seçili filtrede gösterilecek bileşen bulunmuyor."}
            </p>
            <Button
              variant="chip"
              size="sm"
              onClick={() => setFilterMode("all")}
              className="mt-3"
            >
              {ctaWithCount(CTA.showAll, counts.total)}
            </Button>
          </div>
        ) : (
          <div role="tabpanel" id="report-panel" aria-labelledby={`report-tab-${filterMode}`} className="divide-y divide-hairline border-b border-t border-hairline md:border-t-0">
            {filteredItems.map((item) => {
              const ing = item.ingredient;
              const statusMeta = getItemStatusMeta(item);
              const comedogenic = ing?.comedogenic;

              return (
                <div
                  key={`${item.position}-${item.raw}`}
                  className="grid grid-cols-1 gap-3 py-4 transition-colors sm:py-5 md:grid-cols-12 md:items-start md:gap-4"
                >
                  {/* 1. Sıra + Terracotta ANA Rozeti */}
                  <div className="flex min-w-0 items-center gap-2 md:col-span-2 md:pt-0.5">
                    <span className="font-mono text-xs font-medium text-stone">
                      {formatPosition(item.position)}
                    </span>
                    {item.isCore && (
                      <span
                        title="İlk 5 sırada yer alan yüksek oranlı ana bileşen"
                        className="rounded-full bg-terracotta-wash px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-terracotta-ink"
                      >
                        ANA
                      </span>
                    )}
                  </div>

                  {/* 2. Üstte Kalın Türkçe Ad (/icerik/[slug] linkli), Altta Monospace INCI */}
                  <div className="min-w-0 md:col-span-4">
                    <div className="break-words [overflow-wrap:anywhere] text-[15px] font-semibold leading-snug text-ink">
                      {ing ? (
                        <Link
                          href={`/icerik/${ing.slug}`}
                          className="group inline-flex items-baseline gap-1 transition-colors hover:text-brand"
                        >
                          <span className="underline-offset-4 group-hover:underline">
                            {ing.trName}
                          </span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0 group-hover:text-brand"
                          />
                        </Link>
                      ) : (
                        formatFallbackTitle(item.raw)
                      )}
                    </div>
                    <div className="mt-0.5 break-words [overflow-wrap:anywhere] font-mono text-xs text-stone">
                      INCI: {ing ? ing.inci : item.raw}
                    </div>
                    {ing &&
                      item.matchedBy === "alias" &&
                      ing.inci.toLowerCase() !== item.raw.toLowerCase() && (
                        <div className="mt-0.5 break-words [overflow-wrap:anywhere] font-mono text-[11px] text-stone">
                          Etiket: {item.raw}
                        </div>
                      )}
                  </div>

                  {/* 3. İşlev & 0/5 Komedojenik */}
                  <div className="min-w-0 space-y-1 md:col-span-3 md:pt-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {ing ? (
                        <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
                          {ing.category}
                        </span>
                      ) : (
                        <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-stone">
                          Yardımcı Bileşen
                        </span>
                      )}

                      {typeof comedogenic === "number" ? (
                        <span
                          className={`font-mono text-xs font-medium ${
                            comedogenic >= 4
                              ? "text-risk"
                              : comedogenic === 3
                                ? "text-caution"
                                : "text-stone"
                          }`}
                        >
                          Komedojenik: {comedogenic}/5
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-stone">
                          Komedojenik: Belirsiz
                        </span>
                      )}
                    </div>

                    <p
                      title={
                        ing
                          ? ing.role
                          : "Temel INCI sözlüğü dışındaki yardımcı formül bileşeni."
                      }
                      className="line-clamp-2 text-xs leading-relaxed text-stone print:line-clamp-none"
                    >
                      {ing
                        ? ing.role
                        : "Temel INCI sözlüğü dışındaki yardımcı formül bileşeni."}
                    </p>
                  </div>

                  {/* 4. Durum Noktası (6px) & Notlar */}
                  <div className="min-w-0 space-y-1.5 md:col-span-3 md:pt-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.textClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dotClass}`}
                        />
                        <span>{statusMeta.label}</span>
                      </span>

                      {ing?.fragrance && (
                        <span className="rounded-full bg-caution-wash px-2 py-0.5 text-[10px] font-medium text-caution">
                          Parfüm
                        </span>
                      )}
                      {ing?.dryingAlcohol && (
                        <span className="rounded-full bg-caution-wash px-2 py-0.5 text-[10px] font-medium text-caution">
                          Kurutucu Alkol
                        </span>
                      )}
                      {ing && !ing.pregnancySafe && (
                        <span className="rounded-full bg-risk-wash px-2 py-0.5 text-[10px] font-medium text-risk">
                          Hamilelikte Dikkat
                        </span>
                      )}
                    </div>

                    {item.reasons.length > 0 && (
                      <p
                        className={`text-xs font-medium leading-relaxed ${
                          item.blacklisted || item.effectiveRisk === "high"
                            ? "text-risk"
                            : "text-caution"
                        }`}
                      >
                        {item.reasons.join(" · ")}
                      </p>
                    )}

                    {ing?.note && (
                      <p
                        title={ing.note}
                        className="line-clamp-2 text-xs leading-relaxed text-stone print:line-clamp-none"
                      >
                        {ing.note}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {optionalIngredients.length > 0 && (
          <p className="mt-5 border-l-2 border-hairline py-1 pl-3 text-xs leading-relaxed text-stone">
            <span className="font-semibold text-ink">
              Opsiyonel / Renklendirici ({optionalIngredients.length}):
            </span>{" "}
            <span className="font-mono text-[11px]">
              {optionalIngredients.join(", ")}
            </span>{" "}
            — skor hesabına ve ilk 5 ANA sıralamasına dahil edilmedi.
          </p>
        )}

      </div>

      {/* 4. Kesinlikle Tıbbi Tavsiye Değildir — Sorumluluk Bilgilendirmesi (Yazdırmada Korunur) */}
      <aside
        aria-labelledby="medical-disclaimer-heading"
        data-testid="medical-disclaimer-box"
        className="break-inside-avoid rounded-2xl border border-hairline border-l-4 border-l-terracotta bg-canvas p-4 sm:p-5 print:break-inside-avoid print:bg-surface"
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
                id="medical-disclaimer-heading"
                className="mt-0.5 font-display text-base font-semibold text-ink sm:text-[17px]"
              >
                Kesinlikle Tıbbi Tavsiye Değildir
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-stone sm:text-[13px]">
              Safİçerik analizleri yalnızca kozmetik içerik okuryazarlığı
              amacıyla hazırlanmıştır;{" "}
              <strong className="font-semibold text-ink">
                kesinlikle tıbbi teşhis, tedavi veya dermatolog görüşü yerine
                geçmez.
              </strong>
            </p>

            <p className="text-xs leading-relaxed text-stone sm:text-[13px]">
              Markalar ürün formüllerini haber vermeden güncelleyebilir; kesin
              kontrol için her zaman elinizdeki ambalajın arkasındaki güncel
              INCI listesini esas alın. Alerji, egzama, rozasea veya
              hamilelik/emzirme durumlarında ürünü kullanmadan önce mutlaka bir
              uzman hekime danışın.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs print:hidden">
              <Link
                href="/hakkinda"
                className={buttonClassName({ variant: "chip", size: "sm" })}
              >
                <span>Skorlama Metodolojisi</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/kaynaklar"
                className={buttonClassName({ variant: "chip", size: "sm" })}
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
      </div>
    </section>
  );
}
