"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GroupBreakdownBar from "@/components/GroupBreakdownBar";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import Card from "@/components/ui/Card";
import type { CompareProductSummary } from "@/lib/projections";
import { getScoreTone } from "@/lib/scoreTone";
import type { ScoreResult } from "@/lib/types";

interface CompareColumnProps {
  slot: "A" | "B";
  label: string;
  product: CompareProductSummary;
  result: ScoreResult;
  isWinner: boolean;
  prefsReady: boolean;
}

export default function CompareColumn({
  slot,
  label,
  product,
  result,
  isWinner,
  prefsReady,
}: CompareColumnProps) {
  const tone = getScoreTone(result.score);

  return (
    <Card
      as="article"
      className="grid min-w-0 grid-cols-1 p-5 sm:p-6 md:grid-rows-[auto_auto_auto_auto_1fr_auto_auto] md:[@supports(grid-template-rows:subgrid)]:row-span-7 md:[@supports(grid-template-rows:subgrid)]:grid-rows-subgrid"
    >
      {/* Satır 1: Sıra & Kazanan Rozeti */}
      <div className="flex flex-wrap items-center justify-between gap-2 self-start">
        <span className="font-mono text-xs text-stone">
          {label} · {product.category}
        </span>
        {prefsReady && isWinner && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-wash px-3 py-0.5 text-[11px] font-semibold text-brand">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-brand"
            />
            <span>Profilinize Daha Uyumlu</span>
          </span>
        )}
      </div>

      {/* Satır 2: Marka + Ürün Adı + Kısa Rozet */}
      <div className="self-start pt-3">
        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
          {product.brand}
        </div>
        <h2 className="mt-1 font-serif text-2xl font-medium leading-snug text-ink">
          {product.name}
        </h2>
        <p className="mt-1 text-xs text-stone">{product.badge}</p>
      </div>

      {/* Satır 3: Büyük JetBrains Mono Skor */}
      <div className="self-end pt-5">
        {!prefsReady ? (
          <div
            aria-hidden="true"
            className="flex animate-pulse items-center gap-3 motion-reduce:animate-none"
          >
            <span className="h-12 w-24 rounded-xl bg-linen" />
            <span className="h-6 w-28 rounded-full bg-linen" />
          </div>
        ) : result.isReliable ? (
          <div className="flex flex-wrap items-baseline gap-3">
            <div className="flex items-baseline">
              <span
                className={`font-mono text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl ${tone.text}`}
              >
                {result.score}
              </span>
              <span className="ml-1 font-mono text-base text-stone">/100</span>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${tone.pill}`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
              />
              <span>{result.verdict}</span>
            </span>
          </div>
        ) : (
          <div className="space-y-2 border-l-2 border-stone/40 py-0.5 pl-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-linen px-3 py-1 text-xs font-semibold text-ink">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-stone"
              />
              <span>Güvenilir skor üretilemedi</span>
            </span>
            {result.unmatchedIngredients.length > 0 && (
              <p className="break-words [overflow-wrap:anywhere] font-mono text-xs leading-relaxed text-stone">
                Eşleşmeyen:{" "}
                {result.unmatchedIngredients.map((u) => u.raw).join(", ")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Satır 4: 3 Renkli Dağılım Çubuğu & Lejant */}
      <div className="self-start pt-5">
        <GroupBreakdownBar
          beneficial={result.counts.beneficial}
          base={result.counts.base}
          caution={result.counts.caution}
          ariaLabel={`${product.brand} ${product.name} madde dağılımı: ${result.counts.beneficial} faydalı, ${result.counts.base} baz, ${result.counts.caution} dikkat`}
        />
      </div>

      {/* Satır 5: Öne Çıkan Uyarı Özeti */}
      <div className="self-start pt-5">
        {result.warnings.length === 0 ? (
          <div className="border-l-2 border-safe py-0.5 pl-3 text-xs text-stone">
            Seçili profil için öne çıkan bir risk veya kara liste uyarısı yok.
          </div>
        ) : (
          <div className="space-y-2">
            {result.warnings.slice(0, 2).map((w, idx) => (
              <div
                key={`${slot}-w-${idx}`}
                className={`border-l-2 py-0.5 pl-3 text-xs font-medium ${
                  w.isBlacklist || w.severity === "high"
                    ? "border-risk text-risk"
                    : "border-caution text-caution"
                }`}
              >
                {w.title}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Satır 6: Ambalaj Sembolleri */}
      <div className="self-end pt-4">
        <ProductSymbolRow symbols={product.symbols} className="mt-0" />
      </div>

      {/* Satır 7: Alt Aksiyon Bağlantıları */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 self-end border-t border-hairline pt-4">
        <Link
          href={`/muadil?target=${product.slug}`}
          aria-label={`${product.brand} ${product.name} muadillerini gör`}
          className="inline-flex min-h-[44px] items-center text-xs font-medium text-stone underline-offset-4 transition-colors hover:text-brand hover:underline lg:min-h-0"
        >
          Muadillerini Gör
        </Link>
        <Link
          href={`/?product=${product.slug}`}
          aria-label={`${product.brand} ${product.name} etiketini çözümle`}
          className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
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
}
