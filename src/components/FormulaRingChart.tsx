"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { ScoreResult } from "@/lib/types";
import { buildAnalysisRingData, type RingSlice } from "./formulaRingUtils";

interface FormulaRingChartProps {
  result: ScoreResult;
  onScrollToLedger?: () => void;
}

export default function FormulaRingChart({
  result,
  onScrollToLedger,
}: FormulaRingChartProps) {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const ringData = useMemo(() => buildAnalysisRingData(result), [result]);

  const scrollToLedger = useCallback(() => {
    if (onScrollToLedger) {
      onScrollToLedger();
      return;
    }
    if (typeof document === "undefined") return;
    const target = document.getElementById("bilesen-cozumlemesi");
    if (!target) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [onScrollToLedger]);

  const { allSlices, ingredientSlices, otherSlice, showPercentages } = ringData;

  const hoveredSlice = useMemo(
    () => allSlices.find((s) => s.id === hoveredId) ?? null,
    [allSlices, hoveredId]
  );

  // SVG Donut geometri hesaplaması
  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  const totalWeight = allSlices.reduce((sum, s) => sum + s.shareWeight, 0) || 1;
  const gapLength = allSlices.length > 1 ? 5.5 : 0;

  const arcSegments = useMemo(() => {
    let accumulated = 0;
    return allSlices.map((slice) => {
      const rawLen = (slice.shareWeight / totalWeight) * circumference;
      const effectiveGap =
        allSlices.length > 1 ? Math.min(gapLength, rawLen * 0.35) : 0;
      const visibleLen = Math.max(2, rawLen - effectiveGap);
      const offset = accumulated + effectiveGap / 2;
      accumulated += rawLen;
      return {
        slice,
        visibleLen,
        offset,
      };
    });
  }, [allSlices, totalWeight, circumference, gapLength]);

  // F1 güvenilirlik uyarısı aktifse veya yeterli eşleşme yoksa sahte yüzde üretmeden temiz gizle
  if (!result.isReliable || !showPercentages || ingredientSlices.length === 0) {
    return null;
  }

  const scoreAccentClass =
    result.score >= 75
      ? "text-safe"
      : result.score >= 55
        ? "text-caution"
        : "text-risk";

  const renderIngredientCard = (slice: RingSlice) => {
    const isActive = hoveredId === slice.id;
    const isDimmed = hoveredId !== null && !isActive;

    return (
      <Link
        key={slice.id}
        href={`/icerik/${slice.slug}`}
        onMouseEnter={() => setHoveredId(slice.id)}
        onMouseLeave={() => setHoveredId(null)}
        onFocus={() => setHoveredId(slice.id)}
        onBlur={() => setHoveredId(null)}
        className={`group flex min-h-[44px] min-w-0 flex-col justify-center rounded-xl border px-3 py-2.5 transition-[border-color,background-color,box-shadow,transform,opacity] duration-150 ${
          isActive
            ? "-translate-y-0.5 border-botanical bg-botanical-wash/45 shadow-[0_10px_22px_-12px_rgba(38,70,59,0.28)]"
            : "border-hairline bg-surface shadow-[0_4px_14px_-10px_rgba(24,24,22,0.08)] hover:-translate-y-0.5 hover:border-botanical/45"
        } ${isDimmed ? "opacity-75" : "opacity-100"}`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: slice.color }}
            />
            <span className="truncate text-xs font-semibold text-ink transition-colors group-hover:text-botanical">
              {slice.label}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {typeof slice.pct === "number" && (
              <span className="rounded-full bg-linen px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-ink">
                ~%{slice.pct}
              </span>
            )}
            <ArrowUpRight
              aria-hidden="true"
              className="h-3 w-3 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-botanical"
            />
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-1.5">
          <span className="truncate font-mono text-[10px] text-stone">
            INCI: {slice.inci}
          </span>
          {slice.isCore && (
            <span className="shrink-0 rounded-full bg-terracotta-wash px-1.5 py-0.5 font-mono text-[9px] font-semibold leading-none tracking-wider text-terracotta-ink">
              ANA
            </span>
          )}
        </div>
      </Link>
    );
  };

  const isOtherActive = hoveredId === "other";

  return (
    <div className="mt-6 rounded-2xl border border-hairline/90 bg-gradient-to-br from-linen/45 via-canvas to-botanical-wash/30 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-botanical"
          />
          <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-ink">
            Dairesel Formül Halkası
          </span>
        </div>
        <span className="font-mono text-[11px] text-stone">
          INCI sıra ağırlığı · {result.counts.matched}/{result.counts.total}{" "}
          eşleşme
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[196px_minmax(0,1fr)]">
        {/* Sol: Etkileşimli SVG Donut Halkası (SVG <title> olmadan hydration-güvenli) */}
        <div className="relative mx-auto flex aspect-square w-full max-w-[196px] items-center justify-center">
          <svg
            viewBox="0 0 240 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="INCI sıra ağırlığına göre etkileşimli dairesel formül dağılım halkası"
            className="h-full w-full overflow-visible"
          >
            {/* Dış Hassas Laboratuvar Ölçüm Halkası */}
            <circle
              cx="120"
              cy="120"
              r="104"
              stroke="#E6E2D8"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            <g stroke="#D5D0C5" strokeWidth="1">
              <line x1="120" y1="10" x2="120" y2="16" />
              <line x1="120" y1="224" x2="120" y2="230" />
              <line x1="10" y1="120" x2="16" y2="120" />
              <line x1="224" y1="120" x2="230" y2="120" />
            </g>

            {/* Arka Zemin Halka Rayı */}
            <circle
              cx="120"
              cy="120"
              r={radius}
              stroke="#EFECE4"
              strokeWidth="18"
            />

            {/* Etkileşimli Dilimler (Saat 12'den Saat Yönünde) */}
            <g transform="rotate(-90 120 120)">
              {arcSegments.map(({ slice, visibleLen, offset }) => {
                const isActive = hoveredId === slice.id;
                const isDimmed = hoveredId !== null && !isActive;
                const sliceAriaLabel =
                  typeof slice.pct === "number"
                    ? `${slice.label} (~%${slice.pct})`
                    : slice.label;

                return (
                  <circle
                    key={slice.id}
                    cx="120"
                    cy="120"
                    r={radius}
                    stroke={slice.color}
                    strokeWidth={isActive ? 22 : 18}
                    strokeDasharray={`${visibleLen} ${circumference}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="butt"
                    aria-label={sliceAriaLabel}
                    onMouseEnter={() => setHoveredId(slice.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => {
                      if (slice.isOther) {
                        scrollToLedger();
                      } else if (slice.slug) {
                        router.push(`/icerik/${slice.slug}`);
                      }
                    }}
                    className="cursor-pointer transition-[stroke-width,opacity] duration-200 ease-out motion-reduce:transition-none"
                    style={{ opacity: isDimmed ? 0.35 : 1 }}
                  />
                );
              })}
            </g>

            {/* Merkez Beyaz Laboratuvar Madalyonu */}
            <circle
              cx="120"
              cy="120"
              r="62"
              fill="#FFFFFF"
              stroke="#E6E2D8"
              strokeWidth="1"
            />
          </svg>

          {/* Merkez Metin Özeti */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            {hoveredSlice ? (
              <>
                <span className="max-w-full truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                  {hoveredSlice.isOther ? "Kalan Grup" : "Seçili Etken"}
                </span>
                {typeof hoveredSlice.pct === "number" && (
                  <span className="mt-0.5 font-mono text-xl font-semibold leading-tight tabular-nums text-ink">
                    ~%{hoveredSlice.pct}
                  </span>
                )}
                <span className="mt-0.5 max-w-full truncate text-[11px] font-medium text-botanical">
                  {hoveredSlice.label}
                </span>
              </>
            ) : (
              <>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                  Uyum Skoru
                </span>
                <span
                  className={`mt-0.5 font-mono text-2xl font-semibold leading-none tabular-nums ${scoreAccentClass}`}
                >
                  {result.score}
                  <span className="text-xs font-medium text-stone">/100</span>
                </span>
                <span className="mt-1 font-mono text-[10px] text-stone">
                  {result.counts.total} bileşen
                </span>
              </>
            )}
          </div>
        </div>

        {/* Sağ: Tıklanabilir /icerik/[slug] Etken Kartları + Diğer Tablo Kaydırması */}
        <div className="min-w-0 space-y-3">
          <div
            className={`grid gap-2.5 ${
              ingredientSlices.length === 1
                ? "grid-cols-1"
                : "grid-cols-1 sm:grid-cols-2"
            }`}
          >
            {ingredientSlices.map(renderIngredientCard)}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            {otherSlice ? (
              <button
                type="button"
                onClick={scrollToLedger}
                onMouseEnter={() => setHoveredId("other")}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId("other")}
                onBlur={() => setHoveredId(null)}
                className={`group inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors lg:min-h-0 lg:py-1.5 ${
                  isOtherActive
                    ? "border-botanical bg-botanical-wash/60 text-botanical shadow-sm"
                    : "border-hairline bg-surface text-ink shadow-sm hover:border-botanical/45 hover:text-botanical"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: otherSlice.color }}
                />
                <span>{otherSlice.label}</span>
                {typeof otherSlice.pct === "number" && (
                  <span className="rounded-full bg-linen px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-stone group-hover:bg-surface group-hover:text-botanical">
                    ~%{otherSlice.pct}
                  </span>
                )}
                <ArrowDown
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-stone transition-transform duration-150 group-hover:translate-y-0.5 group-hover:text-botanical"
                />
              </button>
            ) : (
              <span />
            )}

            <p className="text-[11px] leading-relaxed text-stone">
              Yüzdeler resmi INCI sırasına göre tahmini ağırlığı gösterir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
