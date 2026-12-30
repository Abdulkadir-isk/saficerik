"use client";

import type { ReactNode } from "react";
import {
  Award,
  ChevronDown,
  FlaskConical,
  Package,
  ShieldAlert,
} from "lucide-react";
import DiscoverySections from "@/components/analyzer/DiscoverySections";
import LabHeroIllustration from "@/components/LabHeroIllustration";
import Card from "@/components/ui/Card";
import CountUp from "@/components/ui/CountUp";
import PageContainer from "@/components/ui/PageContainer";
import Reveal from "@/components/ui/Reveal";
import {
  BRAND_COUNT,
  CLASH_COUNT,
  INGREDIENT_COUNT,
  PRODUCT_COUNT,
} from "@/hooks/useAnalyzer";
import type { Ingredient, Product } from "@/lib/types";

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Profilini Seç",
    description:
      "Cilt tipini ve parfümsüz tercihini belirle; tüm skorlar profiline özel hesaplansın.",
  },
  {
    num: "02",
    title: "Ürünü Bul veya Okut",
    description:
      "Katalogdan canlı ara, ürün arkasını OCR kamerayla okut ya da INCI listesini yapıştır.",
  },
  {
    num: "03",
    title: "İlk 5 ANA Analizi",
    description:
      "Formülün ana gövdesi ağırlıklandırılır; komedojenik, hamilelik ve kara liste riskleri taranır.",
  },
  {
    num: "04",
    title: "Temiz Seçkiler",
    description:
      "Güvenilir skor 75 altındaysa kara listene saygılı, parfümsüz temiz alternatifler açılır.",
  },
];

const LIVE_STATS = [
  {
    value: INGREDIENT_COUNT,
    label: "Monograf",
    icon: FlaskConical,
    accentClass: "bg-brand-wash text-brand",
  },
  {
    value: PRODUCT_COUNT,
    label: "Katalog Ürünü",
    icon: Package,
    accentClass: "bg-brand-wash text-brand",
  },
  {
    value: BRAND_COUNT,
    label: "Marka",
    icon: Award,
    accentClass: "bg-terracotta-wash text-terracotta-ink",
  },
  {
    value: CLASH_COUNT,
    label: "Çakışma Kuralı",
    icon: ShieldAlert,
    accentClass: "bg-terracotta-wash text-terracotta-ink",
  },
];

interface AnalyzerLandingProps {
  notFoundSlug: string | null;
  inciInfoOpen: boolean;
  onToggleInciInfo: () => void;
  analyzerCard: ReactNode;
  popularIngredients: { ingredient: Ingredient; productCount: number }[];
  popularProducts: Product[];
  onLoadProduct: (product: Product, shouldScroll?: boolean) => void;
}

export default function AnalyzerLanding({
  notFoundSlug,
  inciInfoOpen,
  onToggleInciInfo,
  analyzerCard,
  popularIngredients,
  popularProducts,
  onLoadProduct,
}: AnalyzerLandingProps) {
  return (
    <>
      {/* 1. GENİŞ 2 KOLONLU HERO KOMPOZİSYONU (ANALİZ ÖNCESİ, 1280px) */}
      <section
        aria-label="Safİçerik etiket analizi laboratuvarı"
        className="bg-gradient-to-b from-linen/65 via-canvas to-canvas"
      >
        <PageContainer className="pb-12 pt-4 sm:pb-14 sm:pt-6">
          {notFoundSlug && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-caution/25 bg-caution-wash/60 px-4 py-3 text-xs leading-relaxed text-ink"
            >
              Aradığınız ürün bağlantısı (
              <code className="font-mono font-semibold text-ink">
                {notFoundSlug}
              </code>
              ) katalogda bulunamadı. Aşağıdan başka bir ürün arayabilir, etiket
              okutabilir veya INCI listesini yapıştırabilirsiniz.
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
            {/* SOL KOLON (7/12): Başlık + Eylem Odaklı Araç Kartı */}
            <div className="min-w-0 lg:col-span-7">
              <div className="hidden items-center gap-2 rounded-full border border-brand/15 bg-brand-wash px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand sm:inline-flex">
                <FlaskConical
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>TÜRKÇE INCI LABORATUVARI</span>
              </div>

              <h1 className="font-display text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:mt-3 sm:text-4xl lg:text-[40px] lg:leading-[1.08] xl:text-[44px]">
                Cildinizin <span className="text-brand">dilinden anlayan</span>{" "}
                içerik analizi.
              </h1>

              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-stone sm:mt-2.5 sm:text-sm">
                Kozmetik ürünlerin arkasındaki teknik INCI listelerini kendi
                cilt profilinize göre sade Türkçeyle çözümleyin; gözenek tıkama,
                parfüm ve hamilelik hassasiyetlerini şeffafça görün.{" "}
                <button
                  type="button"
                  onClick={onToggleInciInfo}
                  aria-expanded={inciInfoOpen}
                  aria-controls="inci-nedir-panel"
                  className="-my-2.5 inline-flex min-h-[44px] min-w-[44px] items-center gap-1 py-2.5 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:my-0 lg:min-h-0 lg:min-w-0 lg:py-0"
                >
                  <span>(INCI nedir?)</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      inciInfoOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </p>

              {inciInfoOpen && (
                <Card
                  id="inci-nedir-panel"
                  className="mt-3 p-4 text-xs leading-relaxed text-stone sm:text-sm"
                >
                  <p className="text-ink">
                    <strong className="font-semibold">INCI</strong> (Uluslararası
                    Kozmetik İçerik Adlandırması), ürün kutularının arkasındaki{" "}
                    <em>&ldquo;Ingredients / İçindekiler&rdquo;</em> bölümünde
                    kullanılan ortak bilimsel dildir.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-xs">
                    <span className="rounded-full bg-linen px-3 py-1 text-ink">
                      Aqua ={" "}
                      <strong className="font-sans text-brand">Su</strong>
                    </span>
                    <span className="rounded-full bg-linen px-3 py-1 text-ink">
                      Tocopherol ={" "}
                      <strong className="font-sans text-brand">
                        E Vitamini
                      </strong>
                    </span>
                    <span className="rounded-full bg-linen px-3 py-1 text-ink">
                      Butyrospermum Parkii Butter ={" "}
                      <strong className="font-sans text-brand">
                        Shea Yağı
                      </strong>
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-stone">
                    Bileşenler etikette{" "}
                    <strong className="font-medium text-ink">
                      en yüksek orandan en düşüğe
                    </strong>{" "}
                    doğru sıralanır; ilk 5 sıradaki{" "}
                    <strong className="font-mono font-semibold text-terracotta-ink">
                      ANA
                    </strong>{" "}
                    maddeler formülün gerçek karakterini belirler.
                  </p>
                </Card>
              )}

              {/* Eylem Odaklı Araç Kartı */}
              <div className="mt-3.5 sm:mt-4">{analyzerCard}</div>
            </div>

            {/* SAĞ KOLON (5/12): 3D Ambalaj Vitrini + "Nasıl Çalışır?" + Canlı İstatistikler */}
            <div className="min-w-0 space-y-4 lg:col-span-5">
              {/* 1. Etkileşimli 3D Ambalaj Sahnesi (Vitrin Modu) */}
              <Card className="p-3 sm:p-3.5">
                <LabHeroIllustration mode="showcase" />
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-hairline/80 px-1 pt-2 text-[11px] text-stone">
                  <span className="font-semibold text-ink">
                    Etkileşimli 3D Ambalaj Vitrini
                  </span>
                  <span className="font-mono">
                    Monograf için etken kartına tıkla
                  </span>
                </div>
              </Card>

              {/* 2. Numaralı 4 Adımlı "Nasıl Çalışır?" Görsel Yol Haritası */}
              <Card className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2
                    data-testid="how-it-works-heading"
                    className="font-display text-lg font-semibold text-ink sm:text-xl"
                  >
                    Nasıl Çalışır?
                  </h2>
                  <span
                    data-testid="how-it-works-badge"
                    className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone"
                  >
                    Üyeliksiz · Reklamsız
                  </span>
                </div>

                <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {HOW_IT_WORKS_STEPS.map((step) => (
                    <li key={step.num} className="rounded-xl bg-linen p-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-terracotta-wash font-mono text-[11px] font-semibold text-terracotta-ink">
                          {step.num}
                        </span>
                        <span className="text-xs font-semibold text-ink">
                          {step.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-stone">
                        {step.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </Card>
            </div>
          </div>

          {/* 3. Tek Satır Canlı İstatistik Şeridi (grid-cols-2 md:grid-cols-4 divide-x) */}
          <Reveal className="mt-6">
            <Card
              aria-label="Safİçerik veritabanı istatistikleri"
              className="grid grid-cols-2 divide-y divide-hairline md:grid-cols-4 md:divide-x md:divide-y-0"
            >
              {LIVE_STATS.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={`flex items-center gap-3 px-4 py-3.5 sm:px-5 sm:py-4 ${
                      idx % 2 === 0
                        ? "border-r border-hairline md:border-r-0"
                        : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stat.accentClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xl font-semibold leading-none text-ink sm:text-2xl">
                        <CountUp value={stat.value} />
                      </div>
                      <div className="mt-1 truncate text-xs font-medium text-stone">
                        {stat.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card>
          </Reveal>
        </PageContainer>
      </section>

      <DiscoverySections
        popularIngredients={popularIngredients}
        popularProducts={popularProducts}
        onLoadProduct={onLoadProduct}
      />
    </>
  );
}
