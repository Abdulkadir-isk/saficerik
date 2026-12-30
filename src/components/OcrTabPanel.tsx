"use client";

import type { RefObject } from "react";
import { Camera, Loader2, Upload } from "lucide-react";
import Button from "@/components/ui/Button";
import { CTA } from "@/lib/cta";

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
 * Hero tek arama kutusu içindeki "Fotoğraftan Oku" (OCR) sekme paneli.
 * İki giriş akışını korur: birincil kamera çekimi (`CTA.scan`) ve ikincil galeri seçimi (`CTA.gallery`).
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
    <div data-testid="ocr-scan-strip" className="space-y-3">
      <div
        className={`flex flex-col justify-between gap-3 rounded-xl bg-linen px-4 py-3.5 ${
          compact ? "" : "sm:flex-row sm:items-center"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand"
          >
            {ocrRunning ? (
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-ink">Etiketi Tara</div>
            <p className="text-xs leading-snug text-stone">
              Arka etiketi tarayıcıda okut; fotoğrafın cihazından çıkmaz.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            size="lg"
            variant="primary"
            disabled={ocrRunning}
            onClick={() => cameraInputRef.current?.click()}
            className="flex-1 sm:flex-initial"
            iconLeft={
              ocrRunning ? (
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              )
            }
          >
            {ocrRunning ? `Okunuyor... %${ocrProgress}` : CTA.scan}
          </Button>

          <Button
            size="sm"
            variant="secondary"
            disabled={ocrRunning}
            onClick={() => galleryInputRef.current?.click()}
            iconLeft={
              <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            }
          >
            {CTA.gallery}
          </Button>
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
