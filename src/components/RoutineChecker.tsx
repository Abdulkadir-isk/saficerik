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

interface DayNightPlan {
  strategy: string;
  morning: string;
  evening: string;
}

function makePairKey(a: string, b: string): string {
  return [normalizeInciKey(a), normalizeInciKey(b)].sort().join("::");
}

const PAIR_DAY_NIGHT_PLANS: Record<string, DayNightPlan> = {
  // --- Çakışan (danger) 6 kural ---
  "benzoil peroksit::retinol": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Benzoil Peroksit (durulanan temizleyici veya lokal uygulama) → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Nazik temizleyici → Tamamen kuru cilde yalnızca Retinol → Bariyer onarıcı nemlendirici.",
  },
  "aha::retinol": {
    strategy: "Dönüşümlü Akşam Planı",
    morning:
      "Nazik temizleyici → Yatıştırıcı ve onarıcı nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "1. Gece AHA → 2. Gece Retinol → 3. ve 4. Gece yalnızca onarıcı nemlendirici (Skin Cycling).",
  },
  "bha::retinol": {
    strategy: "Sabah / Akşam veya Dönüşümlü",
    morning:
      "BHA tonik/serum (hassas ciltte atlayın) → Yağsız nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Retinol gecesinde yalnızca Retinol + Bariyer kremi; BHA'yı dilerseniz Retinol sürmediğiniz ayrı bir geceye alın.",
  },
  "benzoil peroksit::saf c vitamini": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Temiz cilde Saf C Vitamini → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Nazik temizleyici → Benzoil Peroksit (tercihen lokal) → Bariyer destekleyici nemlendirici.",
  },
  "aha::benzoil peroksit": {
    strategy: "Farklı Günlerde Kullanım",
    morning:
      "Nazik temizleyici → Bariyer onarıcı nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Aynı gün üst üste getirmeyin: bir gece AHA, en az bir dinlenme gecesi sonrası diğer gece lokal Benzoil Peroksit ve bol nemlendirici.",
  },
  "aha::peptitler": {
    strategy: "Sabah / Akşam veya Ayrı Gece",
    morning:
      "Temiz cilde Peptit serumu → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "AHA kullanacaksanız o gece yalnızca AHA + Nemlendirici; Peptit serumunu ayrı bir gece veya sabah rutinine saklayın.",
  },

  // --- Dikkat (warn) 8 kural ---
  "aha::bha": {
    strategy: "Dönüşümlü Akşam Planı",
    morning:
      "Nazik temizleyici → Yatıştırıcı nemlendirici → Geniş Spektrumlu SPF 50+ (ertesi sabah güneş koruması şarttır).",
    evening:
      "İki ayrı asit ürününü aynı gece sürmeyin: haftada 1–2 kez farklı gecelerde dönüşümlü olarak tek asit uygulayın.",
  },
  "retinol::saf c vitamini": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Saf C Vitamini → Hafif nemlendirici → Geniş Spektrumlu SPF 50+ (antioksidan koruma sağlar).",
    evening:
      "Yalnızca Retinol (kuru cilde) → Bariyer onarıcı ve yatıştırıcı krem.",
  },
  "aha::saf c vitamini": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Saf C Vitamini → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz ve kuru cilde AHA → Yatıştırıcı nemlendirici (asit gecelerinde ekstra bariyer desteği ekleyin).",
  },
  "bha::saf c vitamini": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Saf C Vitamini → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz cilde BHA → Yağsız ve yatıştırıcı nemlendirici; hassas ciltlerde araya dinlenme gecesi koyun.",
  },
  "benzoil peroksit::bha": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Durulanan formda BHA veya nazik temizleyici → Yağsız nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Sadece sivilceli bölgelere lokal Benzoil Peroksit → Bariyer destekleyici, gözenek tıkamayan nemlendirici.",
  },
  "bha::peptitler": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Temiz cilde Peptit serumu → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "BHA → Nemlendirici (aynı gece ikisini kullanacaksanız BHA kuruduktan en az 20–30 dakika sonra Peptit sürün).",
  },
  "peptitler::saf c vitamini": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Saf C Vitamini → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz cilde Peptit serumu → Bariyer destekleyici ve besleyici gece kremi.",
  },
  "benzoil peroksit::peptitler": {
    strategy: "Sabah / Akşam Ayrımı",
    morning:
      "Tüm yüze Peptit serumu → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Sivilceli bölgelere lokal Benzoil Peroksit → Yatıştırıcı ve onarıcı nemlendirici.",
  },

  // --- Uyumlu (safe) 14 kural ---
  "niacinamide::retinol": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Niacinamide serum → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz cilt → Niacinamide serum (birkaç dk bekle) → Retinol → Bariyer onarıcı nemlendirici.",
  },
  "hyaluronik asit::retinol": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Hafif nemli cilde Hyaluronik Asit → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Hafif nemli cilde Hyaluronik Asit → Tamamen kuruduktan sonra Retinol → Nemlendirici krem.",
  },
  "peptitler::retinol": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Su bazlı Peptit serumu → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz cilt → Peptit serumu → Retinol → Besleyici ve bariyer destekleyici krem.",
  },
  "aha::niacinamide": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Niacinamide serum → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "AHA tonik/serum → pH dengesi için 10–15 dk bekle → Niacinamide serum → Nemlendirici.",
  },
  "aha::hyaluronik asit": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Hafif nemli cilde Hyaluronik Asit → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "AHA eksfoliasyonu → Birkaç dk emilim molası → Hyaluronik Asit → Yatıştırıcı nemlendirici.",
  },
  "bha::niacinamide": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Niacinamide serum → Yağsız nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz cilde BHA → 5–10 dk bekle → Niacinamide serum → Hafif nemlendirici.",
  },
  "bha::hyaluronik asit": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Hyaluronik Asit → Su bazlı jel nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz cilde BHA → Hyaluronik Asit → Su bazlı jel nemlendirici.",
  },
  "niacinamide::saf c vitamini": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Saf C Vitamini → 2–3 dk bekle → Niacinamide serum → Nemlendirici → SPF 50+.",
    evening:
      "Niacinamide serum (tek başına yeterli) → Bariyer destekleyici nemlendirici.",
  },
  "hyaluronik asit::saf c vitamini": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Temiz cilde Saf C Vitamini → Hyaluronik Asit → Nemlendirici → SPF 50+.",
    evening:
      "Hafif nemli cilde Hyaluronik Asit → Yatıştırıcı nemlendirici.",
  },
  "hyaluronik asit::niacinamide": {
    strategy: "Sabah & Akşam Birlikte",
    morning:
      "Hafif nemli cilde Hyaluronik Asit → Niacinamide → Nemlendirici → SPF 50+.",
    evening:
      "İnceden kalına sırayla Hyaluronik Asit → Niacinamide → Nemlendirici krem.",
  },
  "benzoil peroksit::niacinamide": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Niacinamide serum → Yağsız nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Temiz cilde Niacinamide serum → Kuruduktan sonra lokal Benzoil Peroksit → Bariyer kremi.",
  },
  "niacinamide::peptitler": {
    strategy: "Sabah & Akşam Birlikte",
    morning:
      "Niacinamide ve Peptit serumu (inceden kalına) → Nemlendirici → SPF 50+.",
    evening:
      "Niacinamide ve Peptit serumu arka arkaya → Onarıcı gece nemlendiricisi.",
  },
  "benzoil peroksit::hyaluronik asit": {
    strategy: "Birlikte Kullanım Sırası",
    morning:
      "Hafif nemli cilde Hyaluronik Asit → Nemlendirici → Geniş Spektrumlu SPF 50+.",
    evening:
      "Hyaluronik Asit ile cildi nemlendirip kurutun → Sivilceli bölgeye lokal Benzoil Peroksit → Nemlendirici.",
  },
  "hyaluronik asit::peptitler": {
    strategy: "Sabah & Akşam Birlikte",
    morning:
      "Hafif nemli cilde Hyaluronik Asit → Peptit serumu → Nemlendirici → SPF 50+.",
    evening:
      "Hyaluronik Asit → Peptit serumu → Besleyici nemlendirici krem.",
  },
};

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

                {/* Sabah / Akşam Çözüm Planı Kutusu (2 Sütunlu Uygulanabilir Plan) */}
                {schedule && (
                  <div className="mt-8 overflow-hidden rounded-2xl border border-hairline bg-surface">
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
                            className="h-4 w-4 text-botanical"
                            aria-hidden="true"
                          />
                          <span>Akşam Rutini</span>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone">
                          {schedule.evening}
                        </p>
                      </div>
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
