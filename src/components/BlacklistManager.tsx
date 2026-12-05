"use client";

import { useEffect, useMemo, useState } from "react";
import { Ban, ChevronDown, Plus, Trash2, X } from "lucide-react";
import { getAllIngredients } from "@/lib/data";
import { normalizeInciKey } from "@/lib/parser";
import {
  getStoredBlacklist,
  QUICK_BLACKLIST_PRESETS,
  saveStoredBlacklist,
  subscribeBlacklist,
} from "@/lib/storage";
import type { BlacklistEntry } from "@/lib/types";

interface BlacklistManagerProps {
  defaultOpen?: boolean;
  onChange?: (entries: BlacklistEntry[]) => void;
}

export default function BlacklistManager({
  defaultOpen = false,
  onChange,
}: BlacklistManagerProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const [entries, setEntries] = useState<BlacklistEntry[]>([]);
  const [customText, setCustomText] = useState<string>("");

  const allIngredients = useMemo(() => getAllIngredients(), []);

  useEffect(() => {
    const sync = () => {
      const latest = getStoredBlacklist();
      setEntries(latest);
      onChange?.(latest);
    };

    sync();
    return subscribeBlacklist(sync);
  }, [onChange]);

  const updateBlacklist = (next: BlacklistEntry[]) => {
    setEntries(next);
    saveStoredBlacklist(next);
    onChange?.(next);
  };

  const handleTogglePreset = (preset: BlacklistEntry) => {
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

    // Sözlükte eşleşen bir madde mi kontrol et
    const matchedIng = allIngredients.find(
      (ing) =>
        normalizeInciKey(ing.trName) === norm ||
        normalizeInciKey(ing.trName.split("(")[0].trim()) === norm ||
        normalizeInciKey(ing.inci) === norm ||
        ing.aliases.some((a) => normalizeInciKey(a) === norm)
    );

    const newId = matchedIng ? `ing-${matchedIng.slug}` : `custom-${norm}`;
    if (entries.some((item) => item.id === newId)) {
      setCustomText("");
      return;
    }

    const newEntry: BlacklistEntry = matchedIng
      ? {
          id: newId,
          label: matchedIng.trName.split("(")[0].trim(),
          slug: matchedIng.slug,
          terms: [matchedIng.inci, matchedIng.trName, ...matchedIng.aliases],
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
    updateBlacklist(entries.filter((e) => e.id !== id));
  };

  const handleClearAll = () => {
    updateBlacklist([]);
  };

  return (
    <section
      aria-label="Kişisel Alerjen ve Kara Liste Yöneticisi"
      className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] shadow-sm"
    >
      {/* Üst Katlanabilir Başlık Çubuğu */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[#FAF5F2]/60 sm:px-6"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]">
            <Ban className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="font-serif text-base font-bold text-[#3D1E2E]">
              Kişisel Kara Listem
            </span>
            <span className="ml-2 hidden text-xs text-[#6E495A] sm:inline">
              Kaçındığınız bileşenleri seçin; analizde kırmızı uyarıyla (-20 puan) yakalansın.
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
              entries.length > 0
                ? "border-red-300 bg-red-50 text-red-800"
                : "border-[#E8C5C8] bg-[#FAF5F2] text-[#6E495A]"
            }`}
          >
            {entries.length} madde
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6E495A] transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* Kapalıyken bile aktif maddeler varsa hızlı görünüm şeridi */}
      {!isOpen && entries.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E8C5C8]/60 bg-[#FAF5F2]/60 px-5 py-2.5 sm:px-6">
          <span className="text-[11px] font-medium text-[#6E495A]">
            Aktif yasaklılar:
          </span>
          {entries.map((entry) => (
            <span
              key={entry.id}
              className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-800"
            >
              <span>{entry.label}</span>
              <button
                type="button"
                onClick={() => handleRemove(entry.id)}
                aria-label={`${entry.label} maddesini kara listeden çıkar`}
                className="rounded-full p-0.5 hover:bg-red-200/60"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Açılır Yönetim Paneli */}
      {isOpen && (
        <div className="space-y-4 border-t border-[#E8C5C8]/80 px-5 py-4 sm:px-6 sm:py-5">
          {/* 1. Hazır Hızlı Seçimler */}
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#6E495A]">
              Sık Kaçınılan Maddeler (1 Tıkla Ekle / Çıkar)
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_BLACKLIST_PRESETS.map((preset) => {
                const selected = entries.some((e) => e.id === preset.id);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleTogglePreset(preset)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      selected
                        ? "border-red-400 bg-red-600 text-[#FFFFFF]"
                        : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A] hover:bg-[#FDF0F2]"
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
          <form
            onSubmit={handleAddCustom}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="flex-1">
              <input
                type="text"
                list="blacklist-ingredient-suggestions"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Özel alerjen veya INCI adı yazın (Örn: Lanolin, Niasinamid, Sorbitol)..."
                aria-label="Kara listeye özel madde ekle"
                className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2 text-xs text-[#3D1E2E] placeholder-[#6E495A]/65 focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20 sm:text-sm"
              />
              <datalist id="blacklist-ingredient-suggestions">
                {allIngredients.map((ing) => (
                  <option key={ing.slug} value={ing.trName} label={ing.inci} />
                ))}
              </datalist>
            </div>

            <button
              type="submit"
              disabled={!customText.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#3D1E2E] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9B2242] disabled:opacity-45 sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Listeye Ekle</span>
            </button>
          </form>

          {/* 3. Seçili Maddeler & Temizle */}
          {entries.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50/60 p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {entries.map((entry) => (
                  <span
                    key={entry.id}
                    className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-red-800"
                  >
                    <span>{entry.label}</span>
                    <button
                      type="button"
                      onClick={() => handleRemove(entry.id)}
                      aria-label={`${entry.label} maddesini sil`}
                      className="rounded-full p-0.5 text-red-700 hover:bg-red-100"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-800 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tümünü Sil</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
