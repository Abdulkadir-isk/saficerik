"use client";

import type { ChangeEvent, RefObject } from "react";
import { Camera, Loader2, Upload } from "lucide-react";

interface OcrTabPanelProps {
  ocrRunning: boolean;
  ocrProgress: number;
  ocrStatusText: string;
  ocrError: string | null;
  cameraInputRef: RefObject<HTMLInputElement | null>;
  galleryInputRef: RefObject<HTMLInputElement | null>;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export default function OcrTabPanel({
  ocrRunning,
  ocrProgress,
  ocrStatusText,
  ocrError,
  cameraInputRef,
  galleryInputRef,
  onFileChange,
}: OcrTabPanelProps) {
  return (
    <div
      role="tabpanel"
      id="input-panel-ocr"
      aria-labelledby="input-tab-ocr"
      className="mt-4 space-y-3"
    >
      {/* Gizli dosya input'ları */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFileChange}
        className="hidden"
        aria-label="Kameradan etiket fotoğrafı çek"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={onFileChange}
        className="hidden"
        aria-label="Galeriden etiket fotoğrafı seç"
      />

      <div className="rounded-xl border border-dashed border-hairline bg-canvas px-4 py-6 text-center transition-colors hover:border-botanical/45 sm:px-6 sm:py-7">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-botanical-wash text-botanical">
          {ocrRunning ? (
            <Loader2
              className="h-5 w-5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <Camera className="h-5 w-5" aria-hidden="true" />
          )}
        </div>

        <h3 className="mt-3 font-display text-base font-semibold text-ink">
          Ürün etiketini kamerayla okutun
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone">
          Ürünün arkasındaki <em>İçindekiler / Ingredients</em> bölümünü
          parlamayan ışıkta net çekip yükleyin; metin tarayıcınızda çözümlenip
          analiz otomatik başlasın.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={ocrRunning}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-botanical px-5 py-2.5 text-xs font-semibold text-surface shadow-[0_8px_20px_-8px_rgba(38,70,59,0.45)] transition-colors hover:bg-botanical-deep disabled:cursor-wait disabled:opacity-60 sm:text-sm"
          >
            {ocrRunning ? (
              <Loader2
                className="h-4 w-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Camera className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{ocrRunning ? "Etiket Okunuyor..." : "Fotoğraf Çek"}</span>
          </button>

          <button
            type="button"
            disabled={ocrRunning}
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-hairline bg-surface px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-botanical/45 hover:text-botanical disabled:cursor-wait disabled:opacity-60 sm:text-sm"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Galeriden Seç</span>
          </button>
        </div>
      </div>

      {ocrRunning && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-1.5 rounded-xl bg-linen/70 p-3.5"
        >
          <div className="flex items-center justify-between text-xs font-medium text-ink">
            <span>{ocrStatusText}</span>
            <span className="font-mono tabular-nums text-botanical">
              %{ocrProgress}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-botanical transition-[width] duration-200 ease-out"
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
