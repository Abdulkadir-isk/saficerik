"use client";

import type { RefObject } from "react";
import { ArrowRight, ChevronDown, FileText } from "lucide-react";
import {
  PASTE_PRESETS,
  type ActiveSourceMeta,
  type PastePreset,
} from "@/hooks/useAnalyzer";

interface InciPastePanelProps {
  compact: boolean;
  pasteOpen: boolean;
  onTogglePasteOpen: () => void;
  pendingOcrFileName: string | null;
  inciInput: string;
  onTextareaChange: (value: string) => void;
  inputError: string | null;
  hasUnsavedEdit: boolean;
  hasResult: boolean;
  activeSource: ActiveSourceMeta | null;
  ocrRunning: boolean;
  pasteSectionRef: RefObject<HTMLDivElement | null>;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onAnalyzeSubmit: (e?: React.FormEvent) => void;
  onClearText: () => void;
  onSelectPastePreset: (preset: PastePreset) => void;
}

export default function InciPastePanel({
  compact,
  pasteOpen,
  onTogglePasteOpen,
  pendingOcrFileName,
  inciInput,
  onTextareaChange,
  inputError,
  hasUnsavedEdit,
  hasResult,
  activeSource,
  ocrRunning,
  pasteSectionRef,
  textareaRef,
  onAnalyzeSubmit,
  onClearText,
  onSelectPastePreset,
}: InciPastePanelProps) {
  return (
    <div ref={pasteSectionRef}>
      <button
        type="button"
        onClick={onTogglePasteOpen}
        aria-expanded={pasteOpen}
        aria-controls="inci-paste-panel"
        className="group flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-linen/70 px-3.5 py-2.5 text-left transition-colors hover:bg-linen"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <FileText
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-stone transition-colors group-hover:text-brand"
          />
          <div className="min-w-0">
            <span className="text-xs font-semibold text-ink group-hover:text-brand sm:text-[13px]">
              {pendingOcrFileName
                ? "Okunan Etiket Metnini Onayla"
                : "INCI Yapıştır"}
            </span>
            <span className="ml-2 hidden text-[11px] text-stone sm:inline">
              {pendingOcrFileName
                ? pendingOcrFileName
                : "İçindekiler listesini kopyalayıp yapıştır"}
            </span>
          </div>
        </div>

        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-stone transition-transform duration-150 ${
            pasteOpen ? "rotate-180 text-ink" : ""
          }`}
        />
      </button>

      {pasteOpen && (
        <div id="inci-paste-panel" className="mt-2.5">
          <form onSubmit={onAnalyzeSubmit} noValidate>
            {pendingOcrFileName && (
              <div
                role="status"
                aria-live="polite"
                className="mb-2.5 rounded-xl bg-brand-wash px-3.5 py-2.5 text-xs leading-relaxed text-brand"
              >
                <strong className="font-semibold">
                  Etiket fotoğrafı okundu ({pendingOcrFileName}).
                </strong>{" "}
                Metni kontrol edip gerekirse düzelttikten sonra{" "}
                <strong className="font-semibold">Analiz Et</strong> düğmesine
                basın.
              </div>
            )}

            <label htmlFor="inci-textarea" className="sr-only">
              İçindekiler (INCI) metni
            </label>

            <textarea
              id="inci-textarea"
              ref={textareaRef}
              rows={4}
              value={inciInput}
              onChange={(e) => onTextareaChange(e.target.value)}
              aria-invalid={Boolean(inputError)}
              aria-describedby={
                inputError ? "inci-textarea-error" : "inci-textarea-hint"
              }
              placeholder="Ürün arkasındaki İçindekiler (INCI) listesini buraya yapıştırın — örn: Aqua, Glycerin, Niacinamide, Panthenol, Phenoxyethanol..."
              className="w-full resize-y rounded-xl border border-field bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink placeholder:text-stone transition-colors focus:border-brand focus:bg-surface sm:text-[13px]"
            />

            {inputError ? (
              <p
                id="inci-textarea-error"
                role="alert"
                className="mt-2 border-l-2 border-caution py-0.5 pl-3 text-xs font-medium leading-relaxed text-caution"
              >
                {inputError}
              </p>
            ) : hasUnsavedEdit ? (
              <p
                id="inci-textarea-hint"
                role="status"
                className="mt-2 text-xs font-medium leading-relaxed text-brand"
              >
                Etiket metni değişti — yeni skoru hesaplamak için{" "}
                <strong>Analiz Et</strong> düğmesine basın.
              </p>
            ) : (
              <p
                id="inci-textarea-hint"
                className="mt-2 text-xs leading-relaxed text-stone"
              >
                Virgül veya satır sonuyla ayrılmış INCI ya da Türkçe bileşen
                adlarını yapıştırabilirsiniz.
              </p>
            )}

            {/* Hızlı Yapıştırma Örnekleri */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 text-xs font-medium text-stone">
                Hazır formül:
              </span>
              {PASTE_PRESETS.map((preset) => {
                const isSelected =
                  hasResult && activeSource?.exampleId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectPastePreset(preset)}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3 py-1.5 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-1 ${
                      isSelected
                        ? "bg-brand-wash font-semibold text-brand"
                        : "bg-linen font-medium text-ink hover:bg-brand-wash hover:text-brand"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Birincil "Analiz Et →" CTA (yalnızca yapıştırma ve fotoğraf sonrası metin onayı akışında) */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={ocrRunning}
                className={`group inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-surface shadow-brand-cta transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-45 ${
                  compact
                    ? "flex-1"
                    : "flex-1 sm:flex-initial sm:min-w-[200px]"
                }`}
              >
                <span>Analiz Et</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              {inciInput.length > 0 && (
                <button
                  type="button"
                  onClick={onClearText}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-linen px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand"
                >
                  Metni Temizle
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
