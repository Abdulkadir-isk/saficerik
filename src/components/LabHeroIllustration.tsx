"use client";

import { useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, FlaskConical } from "lucide-react";
import { getAllIngredients } from "@/lib/data";
import { THEME_COLORS } from "@/lib/theme";
import type { ScoreResult } from "@/lib/types";
import {
  buildAnalysisRingData,
  SHOWCASE_SLICES,
  type RingSlice,
} from "./formulaRingUtils";
import {
  PACKAGING_THEMES,
  resolvePackagingForm,
} from "./packaging3d/packagingConfig";

const TOTAL_INCI_COUNT = getAllIngredients().length;

const Packaging3DStage = dynamic(() => import("./Packaging3DStage"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center rounded-xl"
    >
      <div className="flex flex-col items-center gap-2 text-stone">
        <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-linen motion-reduce:animate-none">
          <FlaskConical className="h-6 w-6 text-brand/65" />
        </div>
        <span className="font-mono text-[10px] tracking-wide text-stone">
          3D sahne hazırlanıyor...
        </span>
      </div>
    </div>
  ),
});

export interface LabHeroIllustrationProps {
  mode?: "showcase" | "analysis";
  result?: ScoreResult | null;
  categorySlug?: string | null;
  categoryLabel?: string | null;
  productName?: string | null;
  onScrollToLedger?: () => void;
}

export default function LabHeroIllustration({
  mode = "showcase",
  result = null,
  categorySlug = null,
  categoryLabel = null,
  productName = null,
  onScrollToLedger,
}: LabHeroIllustrationProps) {
  const isAnalysis = mode === "analysis" && result !== null;

  const analysisRing = useMemo(
    () => (isAnalysis && result ? buildAnalysisRingData(result) : null),
    [isAnalysis, result]
  );

  const formId = useMemo(() => {
    if (!isAnalysis) return "dropper";
    return resolvePackagingForm({
      categorySlug,
      categoryLabel,
      productName,
    });
  }, [isAnalysis, categorySlug, categoryLabel, productName]);

  const theme = PACKAGING_THEMES[formId];

  const ingredientSlices =
    isAnalysis && analysisRing ? analysisRing.ingredientSlices : SHOWCASE_SLICES;
  const otherSlice = isAnalysis && analysisRing ? analysisRing.otherSlice : null;
  const showPercentages =
    isAnalysis && analysisRing ? analysisRing.showPercentages : false;

  const leftCards =
    ingredientSlices.length === 2
      ? [ingredientSlices[0]]
      : ingredientSlices.slice(0, 2);
  const rightCards =
    ingredientSlices.length === 2
      ? [ingredientSlices[1]]
      : ingredientSlices.slice(2, 4);
  const hasIngredientCards = ingredientSlices.length > 0;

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

  const renderIngredientCard = (slice: RingSlice) => (
    <Link
      key={slice.id}
      href={`/icerik/${slice.slug}`}
      className="group flex min-h-[44px] min-w-0 flex-col justify-center rounded-xl bg-linen/90 px-3 py-2 backdrop-blur-sm transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-surface"
    >
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-2">
          {/* Yalnızca analiz modunda renk noktası gerçek risk/grup eşlemesini temsil eder; vitrinde süs noktası kaldırıldı */}
          {isAnalysis && (
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: slice.color }}
            />
          )}
          <span className="truncate text-xs font-semibold text-ink transition-colors group-hover:text-brand">
            {slice.label}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {showPercentages && typeof slice.pct === "number" ? (
            <span className="rounded-full bg-linen px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-ink">
              ~%{slice.pct}
            </span>
          ) : (
            slice.isCore && (
              <span className="rounded-full bg-terracotta-wash px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-terracotta-ink">
                ANA
              </span>
            )
          )}
          <ArrowUpRight
            aria-hidden="true"
            className="h-3 w-3 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
          />
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between gap-1.5">
        <span className="truncate font-mono text-[10px] text-stone">
          INCI: {slice.inci}
        </span>
        {showPercentages && slice.isCore && (
          <span className="shrink-0 rounded-full bg-terracotta-wash px-1.5 py-0.5 font-mono text-[9px] font-semibold leading-none tracking-wider text-terracotta-ink">
            ANA
          </span>
        )}
      </div>
    </Link>
  );

  // Analiz (geniş 8 sütun) -> xl'de sol kartlar | 3D sahne | sağ kartlar; Vitrin (dar sağ kolon) -> 3D sahne üstte + 2x2 etken kartları
  const useThreeColWings = isAnalysis && hasIngredientCards;
  const gridBreakpointClass = useThreeColWings
    ? "xl:grid-cols-[minmax(0,1fr)_268px_minmax(0,1fr)]"
    : "";
  const wingDesktopClass = useThreeColWings ? "hidden xl:flex" : "hidden";
  const mobileGridClass = useThreeColWings ? "grid xl:hidden" : "grid";

  return (
    <div className="min-w-0">
      <div
        className={`relative overflow-hidden rounded-xl ${
          isAnalysis ? "p-4 sm:p-5" : "p-3 sm:p-3.5"
        }`}
        style={{
          background: `linear-gradient(145deg, ${theme.wash} 0%, ${THEME_COLORS.surface} 52%, ${theme.wash} 100%)`,
        }}
      >
        {/* Yumuşak kategoriye özel ortam parıltısı (yalnızca bu 3D sahneye özel) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-3xl"
          style={{ backgroundColor: `${theme.accent}1A` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-12 h-44 w-44 rounded-full blur-3xl"
          style={{ backgroundColor: `${theme.accent}14` }}
        />

        {/* Üst Kategori & Form Rozeti Satırı */}
        <div
          className={`relative z-10 flex flex-wrap items-center justify-between gap-2 ${
            isAnalysis ? "mb-3" : "mb-2"
          }`}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-semibold text-ink backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: theme.accent }}
            />
            <span>
              {isAnalysis
                ? `${categoryLabel || "Özel Formül"} · ${theme.formLabel}`
                : `3D Laboratuvar · ${theme.formLabel}`}
            </span>
          </span>

          <span className="font-mono text-[11px] text-stone">
            {isAnalysis && result
              ? `${result.counts.matched}/${result.counts.total} bileşen sözlükte`
              : `${TOTAL_INCI_COUNT} Monograf`}
          </span>
        </div>

        {/* Etkileşimli 3D Sahne + Çevresindeki Tıklanabilir Etken Kartları */}
        <div
          className={`relative z-10 grid grid-cols-1 items-center ${
            isAnalysis ? "gap-4" : "gap-2.5"
          } ${gridBreakpointClass}`}
        >
          {/* Sol Kanat (Masaüstü Analiz Modu) */}
          <div className={`${wingDesktopClass} min-w-0 flex-col gap-3`}>
            {leftCards.map(renderIngredientCard)}
          </div>

          {/* Merkez: Sabit aspect-ratio kapsayıcı (CLS sıfır) içinde WebGL 3D Ambalaj Sahnesi */}
          <div
            data-testid="packaging-3d-aspect-box"
            className={`relative mx-auto w-full ${
              isAnalysis
                ? "aspect-[6/5] max-w-[280px]"
                : "aspect-[16/10] max-w-[288px]"
            }`}
          >
            <Packaging3DStage form={formId} />
          </div>

          {/* Sağ Kanat (Masaüstü Analiz Modu) */}
          <div className={`${wingDesktopClass} min-w-0 flex-col gap-3`}>
            {rightCards.map(renderIngredientCard)}
          </div>

          {/* Mobil, Tablet & Vitrin Modu: Tıklanabilir Etken Kartları */}
          {hasIngredientCards && (
            <div
              className={`${mobileGridClass} ${
                ingredientSlices.length === 1
                  ? "grid-cols-1"
                  : "grid-cols-1 sm:grid-cols-2"
              } gap-2`}
            >
              {ingredientSlices.map(renderIngredientCard)}
            </div>
          )}
        </div>

        {/* Analiz Modu: "Diğer (X madde)" Kartı & Tabloya Yumuşak Kaydırma */}
        {isAnalysis && otherSlice && (
          <div className="relative z-10 mt-4 flex justify-center">
            <button
              type="button"
              onClick={scrollToLedger}
              className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-linen px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0 lg:py-1.5"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: otherSlice.color }}
              />
              <span>{otherSlice.label}</span>
              {showPercentages && typeof otherSlice.pct === "number" && (
                <span className="rounded-full bg-linen px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-stone group-hover:bg-brand-wash/50 group-hover:text-brand">
                  ~%{otherSlice.pct}
                </span>
              )}
              <ArrowDown
                aria-hidden="true"
                className="h-3.5 w-3.5 text-stone transition-transform duration-150 group-hover:translate-y-0.5 group-hover:text-brand"
              />
            </button>
          </div>
        )}
      </div>

      {/* Analiz Modu Alt Notu */}
      {isAnalysis && (
        <p className="mt-2.5 px-1 text-[11px] leading-relaxed text-stone">
          3D ambalaj formu ve renk tonu incelenen ürün kategorisine göre otomatik
          eşleştirilir ({theme.themeName}). Etken detayları için kartlara, tüm
          bileşenler için Diğer butonuna tıklayabilirsiniz.
        </p>
      )}
    </div>
  );
}
