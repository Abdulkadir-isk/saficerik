"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, Plus, Trash2, X } from "lucide-react";
import { useBlacklist } from "@/hooks/useStoredCollection";
import { CTA } from "@/lib/cta";
import { normalizeInciKey } from "@/lib/normalize";
import type { BlacklistIngredientOption } from "@/lib/projections";
import { QUICK_BLACKLIST_PRESETS, saveStoredBlacklist } from "@/lib/storage";
import type { BlacklistEntry } from "@/lib/types";

const MAX_DATALIST_OPTIONS = 50;

interface BlacklistManagerProps {
  defaultOpen?: boolean;
  embedded?: boolean;
  surface?: "linen" | "white";
  ingredientOptions?: BlacklistIngredientOption[];
  onChange?: (entries: BlacklistEntry[]) => void;
}

export default function BlacklistManager({
  defaultOpen = false,
  embedded = false,
  surface = "linen",
  ingredientOptions = [],
  onChange,
}: BlacklistManagerProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const { blacklist: entries } = useBlacklist(onChange);
  const [customText, setCustomText] = useState<string>("");
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);
  const [clearedBackup, setClearedBackup] = useState<BlacklistEntry[] | null>(
    null
  );
  const panelId = useId();
  const datalistId = `${panelId}-suggestions`;

  const visibleSuggestions = useMemo(() => {
    if (!isOpen || ingredientOptions.length === 0) return [];
    const normQuery = normalizeInciKey(customText);
    if (!normQuery) {
      return ingredientOptions.slice(0, MAX_DATALIST_OPTIONS);
    }

    const prefixMatches: BlacklistIngredientOption[] = [];
    const substringMatches: BlacklistIngredientOption[] = [];

    for (const ing of ingredientOptions) {
      const normTr = normalizeInciKey(ing.trName);
      const normInci = normalizeInciKey(ing.inci);
      if (normTr.startsWith(normQuery) || normInci.startsWith(normQuery)) {
        prefixMatches.push(ing);
        if (prefixMatches.length >= MAX_DATALIST_OPTIONS) break;
      } else if (normTr.includes(normQuery) || normInci.includes(normQuery)) {
        if (substringMatches.length < MAX_DATALIST_OPTIONS) {
          substringMatches.push(ing);
        }
      }
    }

    return [...prefixMatches, ...substringMatches].slice(
      0,
      MAX_DATALIST_OPTIONS
    );
  }, [isOpen, ingredientOptions, customText]);

  const updateBlacklist = (next: BlacklistEntry[]) => {
    saveStoredBlacklist(next);
    onChange?.(next);
  };

  const handleTogglePreset = (preset: BlacklistEntry) => {
    setDuplicateNotice(null);
    setClearedBackup(null);
    const exists = entries.some((e) => e.id === preset.id);
    if (exists) {
      updateBlacklist(entries.filter((e) => e.id !== preset.id));
    } else {
      updateBlacklist([...entries, preset]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = customText.trim();
    if (!raw) return;

    const norm = normalizeInciKey(raw);
    if (!norm) return;

    const matchedIng = ingredientOptions.find(
      (ing) =>
        normalizeInciKey(ing.trName) === norm ||
        normalizeInciKey(ing.trName.split("(")[0].trim()) === norm ||
        normalizeInciKey(ing.inci) === norm
    );

    const newId = matchedIng ? `ing-${matchedIng.slug}` : `custom-${norm}`;
    const existingItem = entries.find((item) => item.id === newId);
    if (existingItem) {
      setDuplicateNotice(
        `“${existingItem.label}” zaten kişisel kara listenizde yer alıyor.`
      );
      setCustomText("");
      return;
    }

    setDuplicateNotice(null);
    setClearedBackup(null);

    const newEntry: BlacklistEntry = matchedIng
      ? {
          id: newId,
          label: matchedIng.trName.split("(")[0].trim(),
          slug: matchedIng.slug,
          terms: [matchedIng.inci, matchedIng.trName],
        }
      : {
          id: newId,
          label: raw,
          terms: [raw],
        };

    updateBlacklist([...entries, newEntry]);
    setCustomText("");
  };

  const handleRemove = (id: string) => {
    setDuplicateNotice(null);
    setClearedBackup(null);
    updateBlacklist(entries.filter((e) => e.id !== id));
  };

  const handleClearAll = () => {
    if (entries.length === 0) return;
    setDuplicateNotice(null);
    setClearedBackup(entries);
    updateBlacklist([]);
  };

  const handleUndoClearAll = () => {
    if (!clearedBackup || clearedBackup.length === 0) return;
    updateBlacklist(clearedBackup);
    setClearedBackup(null);
  };

  const wrapperClass = embedded
    ? "border-t border-hairline pt-4"
    : "rounded-2xl bg-linen/80 p-5 sm:p-6";

  const chipSurfaceClass =
    surface === "white"
      ? "bg-linen"
      : embedded
        ? "bg-surface/80"
        : "bg-surface";

  return (
    <section
      aria-label="Kişisel Alerjen ve Kara Liste Yöneticisi"
      className={wrapperClass}
    >
      {/* Katlanabilir Üst Satır — Sıfır Kutu Çerçevesi */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="group flex min-h-[44px] w-full items-center justify-between gap-3 py-1.5 text-left transition-colors lg:min-h-0 lg:py-1"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${
              entries.length > 0 ? "bg-risk" : "bg-stone"
            }`}
          />
          <div className="min-w-0">
            <span className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink group-hover:text-brand">
              Kişisel Kara Listem
            </span>
            {!embedded && (
              <span className="ml-2 hidden text-xs text-stone sm:inline">
                Kaçındığınız bileşenler analizde tekil -20 puan uyarısıyla
                işaretlenir.
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
              entries.length > 0
                ? "bg-risk-wash text-risk"
                : `${chipSurfaceClass} text-stone`
            }`}
          >
            {entries.length} madde
          </span>
          <ChevronDown
            className={`h-4 w-4 text-stone transition-transform duration-150 ${
              isOpen ? "rotate-180 text-ink" : ""
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* Kapalıyken aktif yasaklı maddelerin çerçevesiz özeti */}
      {!isOpen && entries.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 lg:gap-1.5">
          {entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => handleRemove(entry.id)}
              aria-label={`${entry.label} maddesini kara listeden çıkar`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-risk-wash px-3.5 py-2 text-xs font-medium text-risk transition-colors hover:bg-risk/15 lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-0.5 lg:text-[11px]"
            >
              <span>{entry.label}</span>
              <X className="h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {/* Açılır Yönetim Alanı */}
      {isOpen && (
        <div id={panelId} className="mt-3.5 space-y-4">
          <p className="text-xs leading-relaxed text-stone">
            Kaçındığınız bileşenleri seçin; eşleşen kural başına skordan 1 kez{" "}
            <span className="font-mono font-medium text-risk">-20</span> puan
            düşülür.
          </p>

          {/* 1. Hazır Hızlı Seçimler (Çerçevesiz Tonal Etiketler) */}
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
              Sık Kaçınılanlar
            </span>
            <div className="mt-2 flex flex-wrap gap-2 lg:gap-1.5">
              {QUICK_BLACKLIST_PRESETS.map((preset) => {
                const selected = entries.some((e) => e.id === preset.id);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleTogglePreset(preset)}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors lg:min-h-0 lg:min-w-0 lg:px-3 lg:py-1 ${
                      selected
                        ? "bg-risk text-surface"
                        : `${chipSurfaceClass} text-ink hover:bg-brand-wash hover:text-brand`
                    }`}
                  >
                    <span>{preset.label}</span>
                    {selected && <X className="h-3 w-3" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Serbest Metin veya Sözlükten Ekle */}
          <form onSubmit={handleAddCustom} className="flex gap-2">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                list={datalistId}
                value={customText}
                onChange={(e) => {
                  setCustomText(e.target.value);
                  if (duplicateNotice) setDuplicateNotice(null);
                }}
                placeholder="Örn: Lanolin, Propilen Glikol..."
                aria-label="Kara listeye özel madde ekle"
                className={`min-h-[44px] w-full rounded-xl ${chipSurfaceClass} px-3 py-2 text-xs text-ink placeholder:text-stone ring-1 ring-inset ring-field transition-shadow focus:bg-surface focus:ring-brand lg:min-h-0`}
              />
              <datalist id={datalistId}>
                {visibleSuggestions.map((ing) => (
                  <option key={ing.slug} value={ing.trName} label={ing.inci} />
                ))}
              </datalist>
            </div>

            <button
              type="submit"
              disabled={!customText.trim()}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-0 lg:min-w-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{CTA.add}</span>
            </button>
          </form>

          {duplicateNotice && (
            <p
              role="status"
              className="border-l-2 border-caution py-0.5 pl-3 text-xs text-caution"
            >
              {duplicateNotice}
            </p>
          )}

          {clearedBackup && entries.length === 0 && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-brand py-0.5 pl-3 text-xs text-stone"
            >
              <span>
                Kara listedeki {clearedBackup.length} madde temizlendi.
              </span>
              <button
                type="button"
                onClick={handleUndoClearAll}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-1 font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0 lg:min-w-0 lg:px-0"
              >
                {CTA.undo}
              </button>
            </div>
          )}

          {/* 3. Seçili Maddeler & Kara Listeyi Temizle */}
          {entries.length > 0 && (
            <div className="space-y-2 border-t border-hairline pt-3">
              <div className="flex flex-wrap items-center gap-2 lg:gap-1.5">
                {entries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleRemove(entry.id)}
                    aria-label={`${entry.label} maddesini kara listeden çıkar`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-risk-wash px-3.5 py-2 text-xs font-medium text-risk transition-colors hover:bg-risk/15 lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-1"
                  >
                    <span>{entry.label}</span>
                    <X className="h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3" aria-hidden="true" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleClearAll}
                aria-label="Kişisel kara listeyi temizle"
                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 text-xs font-medium text-risk underline-offset-4 transition-colors hover:underline lg:min-h-0 lg:min-w-0"
              >
                <Trash2 className="h-3.5 w-3.5 lg:h-3 lg:w-3" aria-hidden="true" />
                <span>{CTA.clear}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
