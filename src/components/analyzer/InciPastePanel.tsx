"use client";

import type { RefObject } from "react";
import { ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import {
  PASTE_PRESETS,
  type ActiveSourceMeta,
  type PastePreset,
} from "@/hooks/useAnalyzer";
import { CTA } from "@/lib/cta";

interface InciPastePanelProps {
  compact: boolean;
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
    <div ref={pasteSectionRef} id="inci-paste-panel">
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
            <strong className="font-semibold">{CTA.analyze}</strong> düğmesine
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
            <strong>{CTA.analyze}</strong> düğmesine basın.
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
              <Button
                key={preset.id}
                variant="chip"
                size="sm"
                aria-pressed={isSelected}
                onClick={() => onSelectPastePreset(preset)}
              >
                {preset.label}
              </Button>
            );
          })}
        </div>

        {/* Tek Birincil Submit CTA */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
          <Button
            type="submit"
            size="lg"
            variant="primary"
            disabled={ocrRunning}
            className={
              compact
                ? "min-h-[48px] flex-1"
                : "min-h-[48px] flex-1 sm:min-w-[200px] sm:flex-initial"
            }
            iconRight={
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            }
          >
            {CTA.analyze}
          </Button>

          {inciInput.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onClearText}
              aria-label="INCI metnini temizle"
            >
              {CTA.clear}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
