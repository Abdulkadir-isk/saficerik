"use client";

import type { RefObject } from "react";
import { Camera, Loader2, Upload } from "lucide-react";

interface OcrTabPanelProps {
  ocrRunning: boolean;
  ocrProgress: number;
  ocrStatusText: string;
  ocrError: string | null;
  cameraInputRef: RefObject<HTMLInputElement | null>;
  galleryInputRef: RefObject<HTMLInputElement | null>;
  compact?: boolean;
}

/**
 * Araç kartı içindeki kompakt "Etiketi Tara" şeridi.
 * İki giriş akışını korur: "Fotoğraf Çek" (capture) ve "Galeriden Seç".
 * Gizli file input'lar AnalyzerClient üst seviyesinde tekil olarak tutulur.
 */
export default function OcrTabPanel({
  ocrRunning,
  ocrProgress,
  ocrStatusText,
  ocrError,
  cameraInputRef,
  galleryInputRef,
  compact = false,
}: OcrTabPanelProps) {
  return (
    <div data-testid="ocr-scan-strip" className="space-y-2.5">
      <div
        className={`flex flex-col justify-between gap-2.5 rounded-xl bg-linen px-3.5 py-2.5 ${
          compact ? "" : "sm:flex-row sm:items-center"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand"
          >
            {ocrRunning ? (
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-ink sm:text-[13px]">
              Etiketi Tara
            </div>
            <p className="text-[11px] leading-snug text-stone">
              Arka etiketi tarayıcıda okut
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={ocrRunning}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-surface px-3 py-2 text-xs font-semibold text-brand transition-colors hover:bg-brand-wash disabled:cursor-wait disabled:opacity-60 sm:flex-initial lg:min-h-[38px]"
          >
            {ocrRunning ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{ocrRunning ? "Okunuyor..." : "Fotoğraf Çek"}</span>
          </button>

          <button
            type="button"
            disabled={ocrRunning}
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand disabled:cursor-wait disabled:opacity-60 sm:flex-initial lg:min-h-[38px]"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Galeriden Seç</span>
          </button>
        </div>
      </div>

      {ocrRunning && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-1.5 rounded-xl bg-linen/70 p-3"
        >
          <div className="flex items-center justify-between text-xs font-medium text-ink">
            <span>{ocrStatusText}</span>
            <span className="font-mono tabular-nums text-brand">
              %{ocrProgress}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-200 ease-out"
              style={{ width: `${ocrProgress}%` }}
            />
          </div>
        </div>
      )}

      {ocrError && (
        <div
          role="alert"
          className="border-l-2 border-risk py-0.5 pl-3 text-xs leading-relaxed text-risk"
        >
          {ocrError}
        </div>
      )}
    </div>
  );
}
