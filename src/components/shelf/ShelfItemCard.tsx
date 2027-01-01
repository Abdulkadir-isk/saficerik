"use client";

import { ArrowRight, Trash2 } from "lucide-react";
import SymbolIcon from "@/components/SymbolIcon";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { CTA } from "@/lib/cta";
import { getScoreTone } from "@/lib/scoreTone";
import {
  SKIN_PROFILE_LABELS,
  type ScoreResult,
  type ShelfProductEntry,
  type SkinProfile,
} from "@/lib/types";
import { getStatusUiMeta, type ComputedShelfStatus } from "./shelfUtils";

interface ShelfItemCardProps {
  entry: ShelfProductEntry;
  computed: ComputedShelfStatus;
  scoreResult: ScoreResult | null;
  profile: SkinProfile;
  hydrated: boolean;
  onDelete: (id: string) => void;
}

export default function ShelfItemCard({
  entry,
  computed,
  scoreResult,
  profile,
  hydrated,
  onDelete,
}: ShelfItemCardProps) {
  const ui = getStatusUiMeta(computed.status, computed.daysRemaining);
  const scoreTone = scoreResult
    ? getScoreTone(scoreResult.score, scoreResult.isReliable)
    : null;
  const openedFormatted = new Date(
    `${entry.openedAt}T12:00:00`
  ).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Card as="article" className="flex h-full flex-col justify-between p-5 sm:p-6">
      {/* Üst Satır: SymbolIcon + Ürün Başlığı + Durum & Canlı Profil Skoru & Silme */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <SymbolIcon
            id={`pao-${entry.paoMonths}m`}
            className="mt-0.5 h-9 w-9 shrink-0 text-brand"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {entry.brand && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                  {entry.brand}
                </span>
              )}
              <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-stone">
                {entry.category}
                {entry.size ? ` · ${entry.size}` : ""}
              </span>
            </div>

            <h3
              title={entry.name}
              className="mt-1 line-clamp-2 break-words font-serif text-xl font-medium leading-snug text-ink"
            >
              {entry.name}
            </h3>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
          {!hydrated ? (
            <span
              aria-hidden="true"
              className="inline-block h-6 w-16 animate-pulse rounded-full bg-linen motion-reduce:animate-none"
            />
          ) : (
            scoreResult &&
            scoreTone && (
              <span
                data-testid="shelf-score-badge"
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
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${scoreTone.pill}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${scoreTone.dot}`}
                />
                <span>
                  {scoreResult.isReliable ? `${scoreResult.score}/100` : "—/100"}
                </span>
              </span>
            )
          )}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${ui.pillClass}`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${ui.dotClass}`}
            />
            <span>{ui.badgeLabel}</span>
          </span>

          <Button
            size="icon"
            variant="ghost"
            onClick={() => onDelete(entry.id)}
            aria-label={`${entry.name} — ${CTA.removeFromShelf}`}
            title={CTA.removeFromShelf}
            className="hover:!bg-risk-wash hover:!text-risk"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Alt Satır: Renkli PAO Kalan Ömür Geri Sayım Çubuğu & Tarihler */}
      <div className="mt-4 sm:pl-[50px]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <span className={`font-semibold ${ui.countdownClass}`}>
            {computed.countdownLabel}
          </span>
          <span
            className={`font-mono text-xs font-medium tabular-nums ${ui.countdownClass}`}
          >
            {computed.status === "expired" || computed.daysRemaining === 0
              ? "Kalan ömür: %0"
              : `%${computed.remainingPercent} ömür kaldı`}
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={computed.remainingPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${entry.name} kalan kullanım ömrü yüzde ${computed.remainingPercent}`}
          className={`mt-2 h-2.5 w-full overflow-hidden rounded-full ${ui.trackClass}`}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ease-out ${ui.barClass}`}
            style={{ width: `${computed.remainingPercent}%` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-stone">
            <span>Açılış: {openedFormatted}</span>
            <span>Bitiş: {computed.expiryFormatted}</span>
          </div>

          {entry.productSlug && (
            <Button
              as="a"
              href={`/?product=${entry.productSlug}`}
              variant="chip"
              size="sm"
              aria-label={`${entry.name} etiketini analiz et`}
              iconRight={
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              }
            >
              {CTA.analyze}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
