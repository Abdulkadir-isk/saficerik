"use client";

import Card from "@/components/ui/Card";
import { SKIN_PROFILE_LABELS, type SkinProfile } from "@/lib/types";

export interface WinnerSummaryData {
  winner: "A" | "B" | "tie";
  pointGap: number | null;
  badgeLabel: string;
  badgeTone: string;
  headline: string;
  detail: string;
}

interface WinnerSummaryProps {
  profile: SkinProfile;
  prefsReady: boolean;
  summary: WinnerSummaryData;
}

export default function WinnerSummary({
  profile,
  prefsReady,
  summary,
}: WinnerSummaryProps) {
  return (
    <Card
      as="section"
      aria-live="polite"
      aria-label="Seçili profilin için öne çıkan ürün özeti"
      className="mt-6 border-l-4 border-l-brand px-5 py-4 sm:px-6 sm:py-5"
    >
      {!prefsReady ? (
        <div className="space-y-2.5 animate-pulse motion-reduce:animate-none">
          <div className="flex items-center justify-between gap-2">
            <span className="h-4 w-48 rounded-full bg-linen" />
            <span className="h-5 w-24 rounded-full bg-linen" />
          </div>
          <div className="h-7 w-72 max-w-full rounded-lg bg-linen" />
          <div className="h-4 w-full max-w-xl rounded-lg bg-linen/80" />
          <span className="sr-only">
            Profilinize göre kıyaslama hazırlanıyor
          </span>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                Seçili Profilin İçin Öne Çıkan
              </span>
              <span className="rounded-full bg-brand-wash px-2.5 py-0.5 text-[11px] font-medium text-brand">
                {SKIN_PROFILE_LABELS[profile]}
              </span>
            </div>

            <span
              className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 font-mono text-xs font-semibold tabular-nums ${summary.badgeTone}`}
            >
              {summary.badgeLabel}
            </span>
          </div>

          <h2 className="mt-2 font-serif text-xl font-medium text-ink sm:text-2xl">
            {summary.headline}
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-stone sm:text-sm">
            {summary.detail}
          </p>
        </>
      )}
    </Card>
  );
}
