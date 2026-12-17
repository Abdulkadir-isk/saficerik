"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useMemo, useState } from "react";
import { ArrowLeftRight, Moon, Sun } from "lucide-react";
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

function getClashSemanticStyle(status: ClashStatus) {
  if (status === "danger") {
    return {
      badgeLabel: "Aynı Anda Kullanmayın",
      lineClass: "border-risk",
      dotClass: "bg-risk",
      pillClass: "bg-risk-wash text-risk",
    };
  }
  if (status === "warn") {
    return {
      badgeLabel: "Farklı Saatlerde Kullanın",
      lineClass: "border-caution",
      dotClass: "bg-caution",
      pillClass: "bg-caution-wash text-caution",
    };
  }
  return {
    badgeLabel: "Uyumlu Kombinasyon",
    lineClass: "border-safe",
    dotClass: "bg-safe",
    pillClass: "bg-safe-wash text-safe",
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
    evening: `${second} (farklı rutinde veya dönüşümlü gece) + Onarıcı krem`,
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
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* 1. Editöryal Başlık Şeridi & 4 Sık Sorulan Kombinasyon */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-botanical">
          Aktif Bileşen Etkileşim Rehberi
        </span>

        <div className="mt-2.5 max-w-3xl">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Rutin Çakışma Kontrolü
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
            Aynı cilt bakım rutininde kullanmayı düşündüğünüz iki güçlü etken
            maddeyi seçin; birlikte katmanlanıp katmanlanamayacağını ve doğru
            sabah-akşam sırasını öğrenin.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-stone">
            Sık sorulan kombinasyonlar:
          </span>

          {POPULAR_COMBINATIONS.map((preset) => {
            const isCurrent =
              (productOne === preset.first && productTwo === preset.second) ||
              (productOne === preset.second && productTwo === preset.first);

            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isCurrent}
                onClick={() => handleSelectPreset(preset)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 py-2 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                  isCurrent
                    ? "bg-botanical font-semibold text-surface"
                    : "bg-linen font-medium text-ink hover:bg-botanical-wash hover:text-botanical"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* 2. Keten 2 Etken Madde Seçici Alanı (İç Çerçevesiz) */}
      <section
        aria-label="Etken madde seçimi"
        className="mt-8 rounded-2xl bg-linen/80 p-5 sm:p-7"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-11 lg:items-center">
          {/* 1. Etken Madde */}
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                1. Etken Madde
              </span>
              <span className="font-mono text-xs font-semibold text-botanical">
                {productOne}
              </span>
            </div>

            <div
              role="radiogroup"
              onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
              aria-label="1. etken madde seçimi"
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
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleSelectFirst(active)}
                    className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                      selected
                        ? "bg-botanical text-surface"
                        : "bg-surface/85 text-ink hover:bg-surface"
                    }`}
                  >
                    <div className="text-xs font-semibold sm:text-sm">
                      {active}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] ${
                        selected ? "text-surface/80" : "text-stone"
                      }`}
                    >
                      {ACTIVE_SUBTITLES[active]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Orta Yer Değiştir Butonu */}
          <div className="flex items-center justify-center lg:col-span-1">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="İki etken madde seçimini yer değiştir"
              title="Seçimleri yer değiştir"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-botanical transition-colors hover:bg-botanical-wash lg:h-10 lg:w-10"
            >
              <ArrowLeftRight
                className="h-4 w-4 rotate-90 lg:rotate-0"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* 2. Etken Madde */}
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                2. Etken Madde
              </span>
              <span className="font-mono text-xs font-semibold text-botanical">
                {productTwo}
              </span>
            </div>

            <div
              role="radiogroup"
              onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
              aria-label="2. etken madde seçimi"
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
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleSelectSecond(active)}
                    className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                      selected
                        ? "bg-botanical text-surface"
                        : "bg-surface/85 text-ink hover:bg-surface"
                    }`}
                  >
                    <div className="text-xs font-semibold sm:text-sm">
                      {active}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] ${
                        selected ? "text-surface/80" : "text-stone"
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

      {/* 3. border-l-2 Anlamsal Sonuç Şeridi (#1E6B4B / #9A5B13 / #B42318) & Sabah-Akşam Planı */}
      {matchedRule && (
        <section
          aria-live="polite"
          aria-label="Çakışma analiz sonucu"
          className="mt-10"
        >
          {(() => {
            const meta = getClashSemanticStyle(matchedRule.status);

            return (
              <div>
                <div
                  className={`border-l-2 py-1 pl-5 sm:pl-7 ${meta.lineClass}`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-stone">
                      {productOne} + {productTwo}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${meta.pillClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                      />
                      <span>{meta.badgeLabel}</span>
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                    {matchedRule.title}
                  </h2>

                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone sm:text-base">
                    {matchedRule.description}
                  </p>

                  <div className="mt-5 max-w-3xl">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta-ink">
                      Uygulama Notu
                    </span>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-ink">
                      {matchedRule.tip}
                    </p>
                  </div>
                </div>

                {/* Sabah - Akşam Uygulama Planı (Kutu Yok — İnce Çizgili 2 Sütun) */}
                {schedule && (
                  <div className="mt-9 grid grid-cols-1 divide-y divide-hairline border-b border-t border-hairline py-6 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                    <div className="pb-5 sm:pb-0 sm:pr-8">
                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                        <Sun
                          className="h-4 w-4 text-caution"
                          aria-hidden="true"
                        />
                        <span>Sabah Rutini (Gündüz)</span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone">
                        {schedule.morning}
                      </p>
                    </div>

                    <div className="pt-5 sm:pl-8 sm:pt-0">
                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                        <Moon
                          className="h-4 w-4 text-botanical"
                          aria-hidden="true"
                        />
                        <span>Akşam Rutini (Gece)</span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone">
                        {schedule.evening}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </section>
      )}
    </div>
  );
}
