"use client";

import type { ReactNode, RefObject } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FlaskConical,
  PencilLine,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { DISCOVERY_TOOLS } from "@/components/analyzer/DiscoverySections";
import CleanAlternatives from "@/components/CleanAlternatives";
import LabHeroIllustration from "@/components/LabHeroIllustration";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import ProfileBar from "@/components/ProfileBar";
import ReportCard from "@/components/ReportCard";
import Button from "@/components/ui/Button";
import Card, { cardClassName } from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import type { ActiveSourceMeta } from "@/hooks/useAnalyzer";
import { CTA } from "@/lib/cta";
import type {
  BlacklistEntry,
  Product,
  ScoreResult,
  SkinProfile,
} from "@/lib/types";

interface AnalyzerStudioProps {
  activeSource: ActiveSourceMeta | null;
  analyzedInci: string;
  analysisResult: ScoreResult;
  optionalIngredients?: string[];
  profile: SkinProfile;
  blacklist: BlacklistEntry[];
  mobileEditorOpen: boolean;
  reportAnchorRef: RefObject<HTMLDivElement | null>;
  analyzerCard: ReactNode;
  onToggleMobileEditor: () => void;
  onFocusDesktopEditor: () => void;
  onNewAnalysis: () => void;
  onLoadProduct: (product: Product, shouldScroll?: boolean) => void;
}

export default function AnalyzerStudio({
  activeSource,
  analyzedInci,
  analysisResult,
  optionalIngredients,
  profile,
  blacklist,
  mobileEditorOpen,
  reportAnchorRef,
  analyzerCard,
  onToggleMobileEditor,
  onFocusDesktopEditor,
  onNewAnalysis,
  onLoadProduct,
}: AnalyzerStudioProps) {
  return (
    <PageContainer className="pb-10 pt-6 sm:pt-8">
      {/* Üst Analiz Durum Çubuğu: Formülü Düzenle & Yeni Analiz */}
      <Card
        as="section"
        aria-label="Aktif analiz özeti ve hızlı kontroller"
        data-print-hide="true"
        className="px-5 py-4 sm:px-6 print:hidden"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand"
            >
              <FlaskConical className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                Canlı Formül Analizi
              </span>
              <h1 className="truncate font-display text-xl font-semibold text-ink sm:text-2xl">
                {activeSource?.title ?? "İçerik Analiz Sonucu"}
              </h1>
              {(activeSource?.brandSlug || activeSource?.categorySlug) && (
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  {activeSource.brandSlug && activeSource.brandName && (
                    <Link
                      href={`/marka/${activeSource.brandSlug}`}
                      className="inline-flex min-h-[44px] items-center font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
                    >
                      {activeSource.brandName}
                    </Link>
                  )}
                  {activeSource.brandSlug &&
                    activeSource.categorySlug &&
                    activeSource.categoryLabel && (
                      <span aria-hidden="true" className="text-hairline">
                        ·
                      </span>
                    )}
                  {activeSource.categorySlug && activeSource.categoryLabel && (
                    <Link
                      href={`/kategori/${activeSource.categorySlug}`}
                      className="inline-flex min-h-[44px] items-center font-medium text-stone underline-offset-4 transition-colors hover:text-brand hover:underline lg:min-h-0"
                    >
                      {activeSource.categoryLabel}
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {activeSource?.productSlug && (
              <Button
                as="a"
                href={`/kiyasla?a=${activeSource.productSlug}`}
                variant="chip"
                size="sm"
                aria-label={`${activeSource.title} ürününü kıyasla`}
              >
                {CTA.compare}
              </Button>
            )}

            <button
              type="button"
              onClick={onToggleMobileEditor}
              aria-expanded={mobileEditorOpen}
              aria-controls="formula-editor-desk"
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors lg:hidden ${
                mobileEditorOpen
                  ? "bg-brand text-surface"
                  : "bg-linen text-brand hover:bg-brand-wash"
              }`}
            >
              {mobileEditorOpen ? (
                <>
                  <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{CTA.close}</span>
                </>
              ) : (
                <>
                  <SlidersHorizontal
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{CTA.edit}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onFocusDesktopEditor}
              aria-label="Formülü düzenle"
              className="hidden items-center justify-center gap-1.5 rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-brand transition-colors hover:bg-brand-wash lg:inline-flex"
            >
              <PencilLine
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{CTA.edit}</span>
            </button>

            <button
              type="button"
              onClick={onNewAnalysis}
              aria-label="Yeni analiz başlatmak için ana sayfaya dön"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
            >
              <RotateCcw
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{CTA.home}</span>
            </button>
          </div>
        </div>

        {activeSource?.symbols && activeSource.symbols.length > 0 && (
          <div className="mt-3.5 border-t border-hairline/70 pt-3">
            <ProductSymbolRow symbols={activeSource.symbols} className="mt-0" />
          </div>
        )}
      </Card>

      {/* Mobil analiz sonrası canlı profil seçici (düzenleyici kapalıyken 1 dokunuşla erişim) */}
      {!mobileEditorOpen && (
        <div className="mt-4 lg:hidden print:hidden">
          <ProfileBar variant="inline" />
        </div>
      )}

      {/* 12 Sütunlu Analiz Sonrası Çalışma Alanı (Sol 4 Düzenleme Kartı / Sağ 8 Monograf Rapor) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10 print:mt-0 print:block">
        <section
          id="formula-editor-desk"
          aria-label="Formül düzenleme masası"
          data-print-hide="true"
          className={`min-w-0 lg:col-span-4 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] print:hidden ${
            mobileEditorOpen ? "block" : "hidden lg:block"
          }`}
        >
          {analyzerCard}
        </section>

        <div
          ref={reportAnchorRef}
          id="analiz-raporu"
          className="min-w-0 scroll-mt-20 lg:col-span-8 print:w-full"
        >
          {/* Canlı WebGL 3D Ambalaj Sahnesi (15 Form & Kategori Renk Tonlaması) */}
          <Card
            data-print-hide="true"
            className="mb-6 p-4 sm:p-5 print:hidden"
          >
            <LabHeroIllustration
              mode="analysis"
              result={analysisResult}
              categorySlug={activeSource?.categorySlug}
              categoryLabel={activeSource?.categoryLabel}
              productName={activeSource?.title}
            />
          </Card>

          <Card className="p-5 sm:p-7 xl:p-8">
            <ReportCard
              key={
                activeSource?.productSlug ??
                activeSource?.exampleId ??
                analyzedInci.slice(0, 60)
              }
              result={analysisResult}
              sourceTitle={activeSource?.title ?? null}
              sizes={activeSource?.sizes}
              sourceUrl={activeSource?.sourceUrl}
              sourceLabel={activeSource?.sourceLabel}
              verifiedAt={activeSource?.verifiedAt}
              optionalIngredients={optionalIngredients}
            />
          </Card>

          <CleanAlternatives
            currentScore={analysisResult.score}
            isScoreReliable={analysisResult.isReliable}
            profile={profile}
            categorySlug={activeSource?.categorySlug}
            excludeSlug={activeSource?.productSlug}
            blacklist={blacklist}
            onSelectProduct={(prod) => onLoadProduct(prod, true)}
          />
        </div>
      </div>

      {/* Analiz Sonrası Hızlı Keşif Kısayolları */}
      <section
        aria-label="Diğer Safİçerik araçları"
        data-print-hide="true"
        className="mt-14 border-t border-hairline pt-10 print:hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-ink">
            Diğer Formül Araçlarına Geç
          </h2>
          <button
            type="button"
            onClick={onNewAnalysis}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0"
          >
            <span>{CTA.home}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {DISCOVERY_TOOLS.slice(0, 4).map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={`post-${tool.href}`}
                href={tool.href}
                className={cardClassName({
                  interactive: true,
                  className:
                    "group flex items-center justify-between gap-3 px-4 py-3.5",
                })}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-ink group-hover:text-brand">
                      {tool.title}
                    </div>
                    <div className="truncate font-mono text-[11px] text-stone">
                      {tool.badge}
                    </div>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </PageContainer>
  );
}
