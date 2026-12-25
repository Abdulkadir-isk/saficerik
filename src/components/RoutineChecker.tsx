"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useMemo, useState } from "react";
import { ArrowLeftRight, Moon, Sun } from "lucide-react";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { normalizeInciKey } from "@/lib/normalize";
import { PAIR_DAY_NIGHT_PLANS, type DayNightPlan } from "@/lib/routinePlans";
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

function makePairKey(a: string, b: string): string {
  return [normalizeInciKey(a), normalizeInciKey(b)].sort().join("::");
}

function buildDayNightPlan(
  first: RoutineActiveName,
  second: RoutineActiveName,
  status: ClashStatus
): DayNightPlan {
  const canonicalKey = makePairKey(first, second);
  const exactPlan = PAIR_DAY_NIGHT_PLANS[canonicalKey];
  if (exactPlan) return exactPlan;

  if (status === "safe") {
    return {
      strategy: "Birlikte Kullanım Sırası",
      morning: `Temiz cilt → ${first} → ${second} → Nemlendirici → SPF 50+`,
      evening: `Temiz cilt → ${first} → ${second} → Onarıcı nemlendirici`,
    };
  }

  return {
    strategy:
      status === "danger" ? "Farklı Günlerde Kullanım" : "Sabah / Akşam Ayrımı",
    morning: `${first} (hassas ciltte yalnızca nemlendirici) → SPF 50+`,
    evening: `${second} (ayrı rutinde veya dönüşümlü gece) → Onarıcı krem`,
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
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      {/* 1. Editöryal Başlık Şeridi & 4 Sık Sorulan Kombinasyon */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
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
                    ? "bg-brand font-semibold text-surface"
                    : "bg-linen font-medium text-ink hover:bg-brand-wash hover:text-brand"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* 2. 2 Etken Madde Seçici Kartı (İç Seçenekler bg-linen) */}
      <Card
        as="section"
        aria-label="Etken madde seçimi"
        className="mt-8 p-5 sm:p-7"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-11 lg:items-center">
          {/* 1. Etken Madde */}
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                1. Etken Madde
              </span>
              <span className="font-mono text-xs font-semibold text-brand">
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
                        ? "bg-brand text-surface"
                        : "bg-linen text-ink hover:bg-brand-wash hover:text-brand"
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-linen text-brand transition-colors hover:bg-brand-wash lg:h-10 lg:w-10"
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
              <span className="font-mono text-xs font-semibold text-brand">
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
                        ? "bg-brand text-surface"
                        : "bg-linen text-ink hover:bg-brand-wash hover:text-brand"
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
      </Card>

      {/* 3. border-l-2 Anlamsal Sonuç Şeridi (safe / caution / risk) & Sabah-Akşam Planı */}
      {matchedRule && (
        <section
          aria-live="polite"
          aria-label="Çakışma analiz sonucu"
          className="mt-8 space-y-6"
        >
          {(() => {
            const meta = getClashSemanticStyle(matchedRule.status);

            return (
              <>
                <Card
                  className={`border-l-4 p-5 sm:p-7 ${meta.lineClass}`}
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

                  <div className="mt-5 max-w-3xl rounded-xl bg-linen p-4">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta-ink">
                      Uygulama Notu
                    </span>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-ink">
                      {matchedRule.tip}
                    </p>
                  </div>
                </Card>

                {/* Sabah / Akşam Çözüm Planı Kartı */}
                {schedule && (
                  <Card className="overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-linen/60 px-5 py-3 sm:px-6">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                        Uygulanabilir Rutin Çözüm Planı
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-semibold ${meta.pillClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                        />
                        <span>{schedule.strategy}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 divide-y divide-hairline sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                      <div className="p-5 sm:p-6">
                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                          <Sun
                            className="h-4 w-4 text-caution"
                            aria-hidden="true"
                          />
                          <span>Sabah Rutini</span>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone">
                          {schedule.morning}
                        </p>
                      </div>

                      <div className="p-5 sm:p-6">
                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                          <Moon
                            className="h-4 w-4 text-brand"
                            aria-hidden="true"
                          />
                          <span>Akşam Rutini</span>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone">
                          {schedule.evening}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </>
            );
          })()}
        </section>
      )}
    </PageContainer>
  );
}
