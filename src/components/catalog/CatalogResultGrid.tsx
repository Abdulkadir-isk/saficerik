"use client";

import Link from "next/link";
import { ArrowRight, Camera } from "lucide-react";
import FormulaFlagBadges from "@/components/FormulaFlagBadges";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import {
  PACKAGING_THEMES,
  type PackagingTheme,
} from "@/components/packaging3d/packagingConfig";
import Card from "@/components/ui/Card";
import type { FormulaFlags } from "@/lib/formulaFlags";
import { formatInciPreview } from "@/lib/inciPreview";
import { getScoreTone } from "@/lib/scoreTone";
import {
  SKIN_PROFILE_LABELS,
  type Product,
  type ScoreResult,
  type SkinProfile,
} from "@/lib/types";

interface CatalogResultGridProps {
  products: Product[];
  flagsByProductId: Record<string, FormulaFlags>;
  packagingByProductId: Map<string, PackagingTheme>;
  scoresByProductId: Map<string, ScoreResult>;
  prefsReady: boolean;
  profile: SkinProfile;
  onResetFilters: () => void;
}

export default function CatalogResultGrid({
  products,
  flagsByProductId,
  packagingByProductId,
  scoresByProductId,
  prefsReady,
  profile,
  onResetFilters,
}: CatalogResultGridProps) {
  if (products.length === 0) {
    return (
      <Card id="catalog-panel" className="mt-4 p-6 sm:p-8">
        <p className="font-serif text-xl font-medium text-ink">
          Eşleşen ürün bulunamadı
        </p>
        <p className="mt-1.5 text-sm text-stone">
          Arama terimini değiştirebilir veya filtreleri sıfırlayarak tüm
          kataloğa dönebilirsiniz.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
          >
            Filtreleri Sıfırla
          </button>
        </div>

        <Link
          href="/"
          className="group mt-5 flex min-h-[48px] items-center justify-between gap-3 rounded-xl border border-brand/20 bg-brand-wash/60 px-4 py-3.5 text-left transition-colors hover:border-brand/40 hover:bg-brand-wash"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-brand shadow-sm"
            >
              <Camera className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold leading-snug text-ink group-hover:text-brand sm:text-sm">
              Aradığınız ürün katalogda yok mu? Etiketini kamerayla okutun veya
              INCI listesini yapıştırın
            </span>
          </div>
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-brand transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </Link>
      </Card>
    );
  }

  return (
    <div
      id="catalog-panel"
      className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6"
    >
      {products.map((product) => {
        const { preview, remaining } = formatInciPreview(product.inci, 6);
        const packagingTheme =
          packagingByProductId.get(product.id) ?? PACKAGING_THEMES.dropper;
        const scoreResult = scoresByProductId.get(product.id);
        const scoreTone = scoreResult
          ? getScoreTone(scoreResult.score, scoreResult.isReliable)
          : null;
        const flags = flagsByProductId[product.id];

        return (
          <Card
            as="article"
            interactive
            key={product.id}
            className="flex min-w-0 flex-col justify-between p-5 sm:p-6"
          >
            <div>
              {/* Üst Rozet Satırı: Sol Ambalaj & Kategori / Sağ Canlı Profil Skoru */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/kategori/${product.categorySlug}`}
                  aria-label={`${product.category} kategorisi, ${packagingTheme.formLabel}`}
                  className="group inline-flex min-h-[44px] min-w-0 max-w-full items-center focus-visible:rounded-full lg:min-h-0"
                >
                  <span
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink transition-opacity group-hover:opacity-90"
                    style={{
                      backgroundColor: packagingTheme.wash,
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

                {!prefsReady ? (
                  <span
                    aria-hidden="true"
                    className="inline-block h-6 w-16 shrink-0 animate-pulse rounded-full bg-linen motion-reduce:animate-none"
                  />
                ) : (
                  scoreResult &&
                  scoreTone && (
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
                  )
                )}
              </div>

              <div className="mt-2.5 flex items-center">
                <Link
                  href={`/marka/${product.brandSlug}`}
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand underline-offset-4 hover:underline"
                >
                  {product.brand}
                </Link>
              </div>

              <h2 className="mt-1.5 font-serif text-xl font-medium leading-snug text-ink">
                {product.name}
              </h2>

              {/* Analizden Türetilmiş Formül Bulgu Rozetleri (pazarlama iddiası yok) */}
              {flags && <FormulaFlagBadges flags={flags} className="mt-3" />}

              <div className="mt-3.5 rounded-xl bg-linen px-3.5 py-2.5">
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

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
              <Link
                href={`/kiyasla?a=${product.slug}`}
                aria-label={`${product.brand} ${product.name} ürününü kıyasla`}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0 lg:min-w-0"
              >
                Kıyasla
              </Link>

              <Link
                href={`/?product=${product.slug}`}
                aria-label={`${product.brand} ${product.name} etiketini çözümle`}
                className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
              >
                <span>Etiketi Çözümle</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
