"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  FlaskConical,
  Moon,
  ShieldAlert,
  Sparkles,
  Sun,
} from "lucide-react";
import { normalizeInciKey } from "@/lib/parser";
import {
  ROUTINE_ACTIVES,
  type ClashRule,
  type ClashStatus,
  type RoutineActiveName,
} from "@/lib/types";

interface RoutinePreset {
  id: string;
  label: string;
  first: RoutineActiveName;
  second: RoutineActiveName;
}

const POPULAR_COMBINATIONS: RoutinePreset[] = [
  {
    id: "retinol-aha",
    label: "Retinol + AHA",
    first: "Retinol",
    second: "AHA",
  },
  {
    id: "retinol-vitc",
    label: "Retinol + C Vitamini",
    first: "Retinol",
    second: "Saf C Vitamini",
  },
  {
    id: "niacinamide-ha",
    label: "Niacinamide + Hyaluronik Asit",
    first: "Niacinamide",
    second: "Hyaluronik Asit",
  },
  {
    id: "bpo-retinol",
    label: "Benzoil Peroksit + Retinol",
    first: "Benzoil Peroksit",
    second: "Retinol",
  },
];

const ACTIVE_SUBTITLES: Record<RoutineActiveName, string> = {
  Retinol: "A Vitamini Türevi (Gece)",
  AHA: "Glikolik / Laktik Asit",
  BHA: "Salisilik Asit",
  "Saf C Vitamini": "L-Askorbik Asit",
  Niacinamide: "B3 Vitamini",
  "Hyaluronik Asit": "Nem Tutucu Hümektan",
  "Benzoil Peroksit": "Akne Karşıtı Aktif",
  Peptitler: "Kolajen & Bariyer Desteği",
};

function getStatusBadgeMeta(status: ClashStatus) {
  if (status === "danger") {
    return {
      badgeLabel: "Aynı Anda Kullanma",
      badgeClass: "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]",
      cardBorderClass: "border-[#C94A6A]/60",
      headerBgClass: "bg-[#FDF0F2]/80",
      Icon: ShieldAlert,
      iconClass: "text-[#9B2242]",
    };
  }
  if (status === "warn") {
    return {
      badgeLabel: "Farklı Saatlerde Kullan",
      badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
      cardBorderClass: "border-amber-300",
      headerBgClass: "bg-amber-50/60",
      Icon: AlertTriangle,
      iconClass: "text-amber-700",
    };
  }
  return {
    badgeLabel: "Uyumlu Kombinasyon",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    cardBorderClass: "border-emerald-200",
    headerBgClass: "bg-emerald-50/50",
    Icon: CheckCircle2,
    iconClass: "text-emerald-700",
  };
}

function buildDayNightPlan(
  first: RoutineActiveName,
  second: RoutineActiveName,
  status: ClashStatus
): { morning: string; evening: string } {
  const pairSet = new Set<RoutineActiveName>([first, second]);
  const hasRetinol = pairSet.has("Retinol");
  const hasAHA = pairSet.has("AHA");
  const hasVitC = pairSet.has("Saf C Vitamini");

  if (status === "safe") {
    if (hasRetinol) {
      const partner = first === "Retinol" ? second : first;
      return {
        morning: `${partner} + Nemlendirici + Geniş Spektrumlu SPF 50+`,
        evening: `Temiz cilt → ${partner} → Retinol → Bariyer destekleyici krem`,
      };
    }

    if (hasAHA) {
      const partner = first === "AHA" ? second : first;
      return {
        morning: `${partner} + Nemlendirici + Geniş Spektrumlu SPF 50+`,
        evening: `Temiz cilt → AHA → ${partner} → Nemlendirici krem`,
      };
    }

    return {
      morning: `${first} + ${second} birlikte katmanlanabilir → SPF 50+`,
      evening: `${first} + ${second} birlikte katmanlanabilir → Nemlendirici`,
    };
  }

  // danger veya warn durumunda ayrıştırma planı
  if (hasRetinol && hasAHA) {
    return {
      morning:
        "Nazik temizleyici + Onarıcı nemlendirici + Geniş Spektrumlu SPF 50+",
      evening:
        "Dönüşümlü Gece Planı: 1. Gece AHA, 2. Gece Retinol, 3. Gece yalnızca nemlendirici",
    };
  }

  if (hasRetinol) {
    const dayPartner = first === "Retinol" ? second : first;
    return {
      morning: `${dayPartner} + Nemlendirici + Geniş Spektrumlu SPF 50+`,
      evening: "Yalnızca Retinol (kuru cilde) + Bariyer onarıcı nemlendirici",
    };
  }

  if (hasVitC) {
    const nightPartner = first === "Saf C Vitamini" ? second : first;
    return {
      morning: "Saf C Vitamini + Nemlendirici + Geniş Spektrumlu SPF 50+",
      evening: `${nightPartner} + Yatıştırıcı ve nemlendirici bakım kremi`,
    };
  }

  return {
    morning: `${first} (veya durulanan form) + Nemlendirici + SPF 50+`,
    evening: `${second} (farklı öğün veya dönüşümlü gece) + Onarıcı krem`,
  };
}

interface RoutineCheckerProps {
  rules: ClashRule[];
}

export default function RoutineChecker({ rules }: RoutineCheckerProps) {
  const [productOne, setProductOne] = useState<RoutineActiveName>("Retinol");
  const [productTwo, setProductTwo] = useState<RoutineActiveName>("AHA");

  const handleSelectFirst = (selected: RoutineActiveName) => {
    if (selected === productTwo) {
      setProductTwo(productOne);
    }
    setProductOne(selected);
  };

  const handleSelectSecond = (selected: RoutineActiveName) => {
    if (selected === productOne) {
      setProductOne(productTwo);
    }
    setProductTwo(selected);
  };

  const handleSwap = () => {
    setProductOne(productTwo);
    setProductTwo(productOne);
  };

  const handleSelectPreset = (preset: RoutinePreset) => {
    setProductOne(preset.first);
    setProductTwo(preset.second);
  };

  const matchedRule = useMemo(() => {
    const keyOne = normalizeInciKey(productOne);
    const keyTwo = normalizeInciKey(productTwo);

    return (
      rules.find((rule) => {
        const [a, b] = rule.pair;
        const normA = normalizeInciKey(a);
        const normB = normalizeInciKey(b);
        return (
          (normA === keyOne && normB === keyTwo) ||
          (normA === keyTwo && normB === keyOne)
        );
      }) ?? null
    );
  }, [rules, productOne, productTwo]);

  const schedule = useMemo(() => {
    if (!matchedRule) return null;
    return buildDayNightPlan(productOne, productTwo, matchedRule.status);
  }, [productOne, productTwo, matchedRule]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Başlık */}
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-1 text-xs font-semibold text-[#C94A6A]">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Aktif Bileşen Etkileşim Rehberi</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3D1E2E] sm:text-5xl">
          Rutin Çakışma Kontrolü
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          Aynı cilt bakım rutininde kullanmayı düşündüğünüz iki güçlü etken
          maddeyi seçin; birlikte sürülüp sürülemeyeceğini ve doğru sabah-akşam
          sıralamasını öğrenin.
        </p>
      </div>

      {/* Sık Sorulan 4 Hazır Kombinasyon */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E495A]">
          <Sparkles className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
          Sık Sorulanlar:
        </span>

        {POPULAR_COMBINATIONS.map((preset) => {
          const isCurrent =
            (productOne === preset.first && productTwo === preset.second) ||
            (productOne === preset.second && productTwo === preset.first);

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isCurrent
                  ? "border-[#C94A6A] bg-[#FDF0F2] text-[#C94A6A]"
                  : "border-[#E8C5C8] bg-[#FFFFFF] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Ürün 1 & Ürün 2 Seçici Kartı */}
      <section
        aria-label="Etken madde seçimi"
        className="mt-6 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-7"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-11 lg:items-start">
          {/* Ürün 1 */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
                1. Etken Madde (Ürün 1)
              </span>
              <span className="rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#C94A6A]">
                {productOne}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Ürün 1 etken madde seçimi"
              className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {ROUTINE_ACTIVES.map((active) => {
                const selected = productOne === active;
                return (
                  <button
                    key={`one-${active}`}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectFirst(active)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                      selected
                        ? "border-[#C94A6A] bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                        : "border-[#E8C5C8] bg-[#FAF5F2]/80 text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                    }`}
                  >
                    <div className="text-xs font-semibold sm:text-sm">
                      {active}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] ${
                        selected ? "text-[#FFFFFF]/85" : "text-[#6E495A]"
                      }`}
                    >
                      {ACTIVE_SUBTITLES[active]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Orta Değiştirme (Swap) İkonu */}
          <div className="flex items-center justify-center lg:col-span-1 lg:pt-16">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Ürün 1 ve Ürün 2 seçimlerini yer değiştir"
              title="Seçimleri yer değiştir"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8C5C8] bg-[#FAF5F2] text-[#C94A6A] transition-colors hover:border-[#C94A6A] hover:bg-[#FDF0F2] hover:text-[#9B2242]"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Ürün 2 */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
                2. Etken Madde (Ürün 2)
              </span>
              <span className="rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#C94A6A]">
                {productTwo}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Ürün 2 etken madde seçimi"
              className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {ROUTINE_ACTIVES.map((active) => {
                const selected = productTwo === active;
                return (
                  <button
                    key={`two-${active}`}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectSecond(active)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                      selected
                        ? "border-[#C94A6A] bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                        : "border-[#E8C5C8] bg-[#FAF5F2]/80 text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                    }`}
                  >
                    <div className="text-xs font-semibold sm:text-sm">
                      {active}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] ${
                        selected ? "text-[#FFFFFF]/85" : "text-[#6E495A]"
                      }`}
                    >
                      {ACTIVE_SUBTITLES[active]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Çakışma Sonuç Kartı */}
      {matchedRule && (
        <section
          aria-live="polite"
          aria-label="Çakışma analiz sonucu"
          className={`mt-7 overflow-hidden rounded-2xl border bg-[#FFFFFF] shadow-sm ${
            getStatusBadgeMeta(matchedRule.status).cardBorderClass
          }`}
        >
          {(() => {
            const meta = getStatusBadgeMeta(matchedRule.status);
            const StatusIcon = meta.Icon;

            return (
              <>
                <div
                  className={`border-b border-[#E8C5C8]/70 px-6 py-5 sm:px-8 ${meta.headerBgClass}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wide text-[#6E495A]">
                      {productOne} + {productTwo}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${meta.badgeClass}`}
                    >
                      <StatusIcon className="h-4 w-4" aria-hidden="true" />
                      {meta.badgeLabel}
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-2xl font-semibold text-[#3D1E2E] sm:text-3xl">
                    {matchedRule.title}
                  </h2>
                </div>

                <div className="space-y-6 p-6 sm:p-8">
                  {/* Sade Türkçe Gerekçe */}
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
                      Bilimsel Gerekçe (Sade Türkçe)
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3D1E2E] sm:text-base">
                      {matchedRule.description}
                    </p>
                  </div>

                  {/* Uzman İpucu */}
                  <div className="rounded-xl border border-[#E8C5C8] bg-[#FDF0F2]/70 p-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#C94A6A]">
                      Uygulama Önerisi
                    </span>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-[#3D1E2E]">
                      {matchedRule.tip}
                    </p>
                  </div>

                  {/* Sabah - Akşam Uygulama Planı */}
                  {schedule && (
                    <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] p-4">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3D1E2E]">
                          <Sun
                            className="h-4 w-4 text-[#C94A6A]"
                            aria-hidden="true"
                          />
                          <span>Sabah Rutini (Gündüz)</span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#6E495A] sm:text-sm">
                          {schedule.morning}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] p-4">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3D1E2E]">
                          <Moon
                            className="h-4 w-4 text-[#9B2242]"
                            aria-hidden="true"
                          />
                          <span>Akşam Rutini (Gece)</span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#6E495A] sm:text-sm">
                          {schedule.evening}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </section>
      )}
    </div>
  );
}
