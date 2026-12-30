"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  FlaskConical,
  Moon,
  Package,
  Sun,
} from "lucide-react";
import ProductRoutineTab from "@/components/routine/ProductRoutineTab";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import SectionHeader from "@/components/ui/SectionHeader";
import { normalizeInciKey } from "@/lib/normalize";
import { handleRovingKeyDown } from "@/lib/roving";
import { PAIR_DAY_NIGHT_PLANS, type DayNightPlan } from "@/lib/routinePlans";
import {
  ROUTINE_ACTIVES,
  type ClashRule,
  type ClashStatus,
  type RoutineActiveName,
  type RoutineProductOption,
} from "@/lib/types";

type RoutineMode = "products" | "manual";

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
  products: RoutineProductOption[];
}

export default function RoutineChecker({
  rules,
  products,
}: RoutineCheckerProps) {
  const [activeTab, setActiveTab] = useState<RoutineMode>("products");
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
    <PageContainer className="pb-10 pt-8 sm:pt-12">
      {/* 1. Editöryal Başlık Şeridi & Mod Sekmeleri */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <SectionHeader
          as="h1"
          overline="Aktif Bileşen & Ürün Etkileşim Rehberi"
          title="Rutin Çakışma Kontrolü"
          subtitle="Kullandığınız kozmetik ürünleri seçerek içerikteki aktifler arasındaki çakışmaları otomatik kontrol edin ya da iki güçlü etken maddeyi manuel karşılaştırın."
        />

        {/* Erişilebilir 2 Sekme */}
        <div
          role="tablist"
          aria-label="Rutin kontrol yöntemi"
          onKeyDown={(e) =>
            handleRovingKeyDown(e, '[role="tab"]', true, "horizontal")
          }
          className="mt-6 inline-flex w-full max-w-full rounded-2xl bg-linen p-1 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            id="routine-tab-products"
            aria-selected={activeTab === "products"}
            aria-controls="routine-panel-products"
            tabIndex={activeTab === "products" ? 0 : -1}
            onClick={() => setActiveTab("products")}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs transition-colors sm:flex-initial sm:text-sm lg:min-h-0 ${
              activeTab === "products"
                ? "bg-surface font-semibold text-ink shadow-sm"
                : "font-medium text-stone hover:text-ink"
            }`}
          >
            <Package className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ürünlerime Göre</span>
          </button>

          <button
            type="button"
            role="tab"
            id="routine-tab-manual"
            aria-selected={activeTab === "manual"}
            aria-controls="routine-panel-manual"
            tabIndex={activeTab === "manual" ? 0 : -1}
            onClick={() => setActiveTab("manual")}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs transition-colors sm:flex-initial sm:text-sm lg:min-h-0 ${
              activeTab === "manual"
                ? "bg-surface font-semibold text-ink shadow-sm"
                : "font-medium text-stone hover:text-ink"
            }`}
          >
            <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Aktif Maddeye Göre (Manuel)</span>
          </button>
        </div>
      </header>

      {/* 2. Sekme 1: Ürünlerime Göre */}
      <div
        role="tabpanel"
        id="routine-panel-products"
        aria-labelledby="routine-tab-products"
        hidden={activeTab !== "products"}
        className="mt-8"
      >
        <ProductRoutineTab products={products} rules={rules} />
      </div>

      {/* 3. Sekme 2: Aktif Maddeye Göre (Manuel — Mevcut 8 Aktif & 28 Kural) */}
      <div
        role="tabpanel"
        id="routine-panel-manual"
        aria-labelledby="routine-tab-manual"
        hidden={activeTab !== "manual"}
        className="mt-8"
      >
        {activeTab === "manual" && (
          <>
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-stone">
                Sık sorulan kombinasyonlar:
              </span>

              {POPULAR_COMBINATIONS.map((preset) => {
                const isCurrent =
                  (productOne === preset.first &&
                    productTwo === preset.second) ||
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

            {/* 2 Etken Madde Seçici Kartı (İç Seçenekler bg-linen) */}
            <Card
              as="section"
              aria-label="Etken madde seçimi"
              className="p-5 sm:p-7"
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

            {/* border-l-4 Anlamsal Sonuç Şeridi & Sabah-Akşam Planı */}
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
          </>
        )}
      </div>

      {/* 4. Kesinlikle Tıbbi Tavsiye Değildir — ReportCard.tsx ile Tutarlı Sorumluluk Notu */}
      <aside
        aria-labelledby="routine-medical-disclaimer-heading"
        data-testid="medical-disclaimer-box"
        className="mt-10 break-inside-avoid rounded-2xl border border-hairline border-l-4 border-l-terracotta bg-canvas p-4 sm:p-5 print:break-inside-avoid print:bg-surface"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-terracotta-wash text-terracotta-ink"
          >
            <AlertTriangle className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-terracotta-ink">
                Önemli Bilgilendirme
              </span>
              <h2
                id="routine-medical-disclaimer-heading"
                className="mt-0.5 font-display text-base font-semibold text-ink sm:text-[17px]"
              >
                Kesinlikle Tıbbi Tavsiye Değildir
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-stone sm:text-[13px]">
              Rutin çakışma kontrolleri yalnızca kozmetik içerik okuryazarlığı
              amacıyla hazırlanmıştır;{" "}
              <strong className="font-semibold text-ink">
                kesinlikle tıbbi teşhis, tedavi veya dermatolog görüşü yerine
                geçmez.
              </strong>
            </p>

            <p className="text-xs leading-relaxed text-stone sm:text-[13px]">
              Markalar ürün formüllerini haber vermeden güncelleyebilir ve her
              cildin tolerans eşiği farklıdır. Aktif bileşenleri kademeli
              ekleyin; rozasea, egzama, reçeteli dermatoloji tedavisi veya
              hamilelik/emzirme dönemlerinde mutlaka uzman hekime danışın.
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs">
              <Link
                href="/hakkinda"
                className="group inline-flex min-h-[44px] items-center gap-1 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
              >
                <span>Skorlama Metodolojisi</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/kaynaklar"
                className="group inline-flex min-h-[44px] items-center gap-1 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
              >
                <span>Bilimsel Kaynaklar</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </PageContainer>
  );
}
