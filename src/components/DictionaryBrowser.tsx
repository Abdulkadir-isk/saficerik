"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import Card, { cardClassName } from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { normalizeInciKey } from "@/lib/parser";
import type { Ingredient } from "@/lib/types";

type BenefitFilterKey =
  | "all"
  | "acne_pore"
  | "hydration_barrier"
  | "brightening"
  | "anti_aging"
  | "sun_protection"
  | "caution_allergen";

interface BenefitFilterOption {
  key: BenefitFilterKey;
  label: string;
}

const BENEFIT_FILTERS: BenefitFilterOption[] = [
  { key: "all", label: "Tümü" },
  { key: "acne_pore", label: "Akne & Gözenek" },
  { key: "hydration_barrier", label: "Nem & Bariyer" },
  { key: "brightening", label: "Leke & Aydınlatma" },
  { key: "anti_aging", label: "Yaşlanma Karşıtı" },
  { key: "sun_protection", label: "Güneş Koruması" },
  { key: "caution_allergen", label: "Dikkat / Alerjen" },
];

const ACNE_PORE_SLUGS = new Set([
  "niacinamide",
  "salicylic-acid",
  "capryloyl-salicylic-acid",
  "betaine-salicylate",
  "azelaic-acid",
  "potassium-azeloyl-diglycinate",
  "zinc-pca",
  "zinc-gluconate",
  "benzoyl-peroxide",
  "retinol",
  "retinal",
  "hydroxypinacolone-retinoate",
  "melaleuca-alternifolia-leaf-oil",
  "glycolic-acid",
  "lactic-acid",
  "squalane",
  "linoleic-acid",
  "silybum-marianum-fruit-extract",
  "silymarin",
  "salix-alba-bark-water",
  "salix-alba-bark-extract",
  "centella-asiatica-extract",
  "asiaticoside",
  "aloe-barbadensis-leaf-juice",
]);

const HYDRATION_BARRIER_SLUGS = new Set([
  "glycerin",
  "sodium-hyaluronate",
  "hyaluronic-acid",
  "hydrolyzed-hyaluronic-acid",
  "panthenol",
  "ceramide-np",
  "ceramide-ap",
  "ceramide-eop",
  "cholesterol",
  "phytosphingosine",
  "sphingosine",
  "squalane",
  "urea",
  "hydroxyethyl-urea",
  "beta-glucan",
  "sodium-carboxymethyl-beta-glucan",
  "pentylene-glycol",
  "1-2-hexanediol",
  "caprylyl-glycol",
  "propanediol",
  "butylene-glycol",
  "butyrospermum-parkii-butter",
  "petrolatum",
  "paraffinum-liquidum",
  "dimethicone",
  "allantoin",
  "bisabolol",
  "chamomilla-recutita-flower-extract",
  "aloe-barbadensis-leaf-juice",
  "aloe-barbadensis-leaf-extract",
  "aloe-barbadensis-leaf-water",
  "centella-asiatica-extract",
  "asiaticoside",
  "madecassoside",
  "snail-secretion-filtrate",
  "bifida-ferment-lysate",
  "saccharomyces-ferment",
  "vitreoscilla-ferment",
  "aquaphilus-dolomiae-ferment-filtrate",
  "lactobacillus-ferment",
  "cetearyl-alcohol",
  "cetyl-alcohol",
  "stearyl-alcohol",
  "behenyl-alcohol",
  "myristyl-alcohol",
  "caprylic-capric-triglyceride",
  "linoleic-acid",
  "linolenic-acid",
  "phospholipids",
  "betaine",
  "sodium-pca",
  "pca",
  "sodium-lactate",
  "arginine",
  "glycine",
  "alanine",
  "serine",
  "proline",
  "trehalose",
  "saccharide-isomerate",
  "biosaccharide-gum-1",
  "tamarindus-indica-seed-gum",
]);

const BRIGHTENING_SLUGS = new Set([
  "niacinamide",
  "ascorbic-acid",
  "3-o-ethyl-ascorbic-acid",
  "sodium-ascorbyl-phosphate",
  "ascorbyl-glucoside",
  "alpha-arbutin",
  "arbutin",
  "azelaic-acid",
  "potassium-azeloyl-diglycinate",
  "glycyrrhiza-glabra-root-extract",
  "glabridin",
  "glutathione",
  "oxidized-glutathione",
  "glycolic-acid",
  "lactic-acid",
  "retinol",
  "retinal",
  "hydroxypinacolone-retinoate",
]);

const ANTI_AGING_SLUGS = new Set([
  "retinol",
  "retinal",
  "retinyl-palmitate",
  "hydroxypinacolone-retinoate",
  "bakuchiol",
  "adenosine",
  "palmitoyl-tripeptide-1",
  "palmitoyl-tetrapeptide-7",
  "acetyl-hexapeptide-8",
  "copper-tripeptide-1",
  "acetyl-tetrapeptide-5",
  "ascorbic-acid",
  "3-o-ethyl-ascorbic-acid",
  "sodium-ascorbyl-phosphate",
  "ascorbyl-glucoside",
  "niacinamide",
  "glycolic-acid",
  "lactic-acid",
  "tocopherol",
  "tocopheryl-acetate",
  "tocopheryl-glucoside",
  "caffeine",
  "sodium-hyaluronate",
  "hyaluronic-acid",
  "hydrolyzed-hyaluronic-acid",
  "ceramide-np",
  "ceramide-ap",
  "ceramide-eop",
  "squalane",
  "bis-ethylhexyloxyphenol-methoxyphenyl-triazine",
  "ethylhexyl-triazone",
  "diethylamino-hydroxybenzoyl-hexyl-benzoate",
  "zinc-oxide",
  "titanium-dioxide",
]);

function matchesBenefitFilter(
  item: Ingredient,
  filter: BenefitFilterKey
): boolean {
  if (filter === "all") return true;
  if (filter === "acne_pore") return ACNE_PORE_SLUGS.has(item.slug);
  if (filter === "hydration_barrier")
    return HYDRATION_BARRIER_SLUGS.has(item.slug);
  if (filter === "brightening") return BRIGHTENING_SLUGS.has(item.slug);
  if (filter === "anti_aging") return ANTI_AGING_SLUGS.has(item.slug);
  if (filter === "sun_protection") return item.category === "UV Filtresi";
  if (filter === "caution_allergen") {
    return (
      item.risk === "high" ||
      item.risk === "med" ||
      item.fragrance ||
      item.dryingAlcohol ||
      !item.pregnancySafe ||
      item.comedogenic >= 4
    );
  }
  return true;
}

function getGoodForTags(item: Ingredient): {
  tags: string[];
  tone: "positive" | "neutral";
} {
  if (
    item.fragrance ||
    item.slug === "methylisothiazolinone" ||
    item.slug === "methylchloroisothiazolinone" ||
    item.slug === "dmdm-hydantoin" ||
    item.slug === "methylparaben" ||
    item.slug === "propylparaben" ||
    item.slug === "ethylparaben" ||
    item.slug === "butylparaben" ||
    item.slug === "sodium-lauryl-sulfate"
  ) {
    return {
      tags: ["Doğrudan Cilt Bakım Faydası Yok"],
      tone: "neutral",
    };
  }

  if (item.dryingAlcohol) {
    return {
      tags: ["Yalnızca Çok Yağlı Ciltte Hafif Doku"],
      tone: "neutral",
    };
  }

  const tags: string[] = [];

  if (ACNE_PORE_SLUGS.has(item.slug)) {
    tags.push("Yağlı & Akneli");
  }
  if (
    item.category === "Bariyer Onarıcı" ||
    item.category === "Nemlendirici" ||
    item.slug === "butyrospermum-parkii-butter" ||
    item.slug === "petrolatum" ||
    item.slug === "paraffinum-liquidum"
  ) {
    tags.push("Kuru & Bariyeri Yorgun");
  }
  if (item.category === "Yatıştırıcı") {
    tags.push("Hassas & Kızarık");
  }
  if (BRIGHTENING_SLUGS.has(item.slug)) {
    tags.push("Leke & Ton Eşitsizliği");
  }
  if (
    item.slug === "retinol" ||
    item.slug === "retinal" ||
    item.slug === "retinyl-palmitate" ||
    item.slug === "hydroxypinacolone-retinoate" ||
    item.slug === "bakuchiol" ||
    item.slug === "adenosine" ||
    item.slug === "palmitoyl-tripeptide-1" ||
    item.slug === "palmitoyl-tetrapeptide-7" ||
    item.slug === "acetyl-hexapeptide-8" ||
    item.slug === "copper-tripeptide-1" ||
    item.slug === "acetyl-tetrapeptide-5"
  ) {
    tags.push("İnce Çizgi & Yaşlanma Karşıtı");
  }
  if (item.category === "UV Filtresi") {
    tags.push("Güneş & Foto-Yaşlanma Koruması");
  }
  if (item.category === "Yüzey Aktif" && item.risk === "low") {
    tags.push("Nazik Günlük Arındırma");
  }
  if (
    item.slug === "sodium-fluoride" ||
    item.slug === "stannous-fluoride" ||
    item.slug === "olaflur"
  ) {
    tags.push("Mine Güçlendirme");
  }

  if (tags.length === 0) {
    return {
      tags: ["Tüm Cilt Tipleri (Formül Bazı)"],
      tone: "neutral",
    };
  }

  return { tags: tags.slice(0, 3), tone: "positive" };
}

function getWatchOutTags(item: Ingredient): {
  tags: string[];
  hasCaution: boolean;
} {
  const tags: string[] = [];

  if (!item.pregnancySafe) {
    tags.push("Hamilelik / Emzirme");
  }
  if (item.fragrance) {
    tags.push("Parfüm & Alerji Hassasiyeti");
  }
  if (item.dryingAlcohol) {
    tags.push("Kuru & Hassas Bariyer");
  }
  if (item.comedogenic >= 4) {
    tags.push(`Gözenek Tıkanması (${item.comedogenic}/5)`);
  } else if (item.comedogenic === 3) {
    tags.push("Akneye Çok Yatkın T Bölgesi");
  }
  if (
    item.slug === "retinol" ||
    item.slug === "retinal" ||
    item.slug === "glycolic-acid" ||
    item.slug === "salicylic-acid" ||
    item.slug === "benzoyl-peroxide"
  ) {
    tags.push("Çok Hassas / Rozasealı Ciltler");
  }
  if (
    item.slug === "sodium-lauryl-sulfate" ||
    item.slug === "sodium-laureth-sulfate" ||
    item.slug === "ammonium-laureth-sulfate"
  ) {
    tags.push("Çok Kuru & Egzamalı Ciltler");
  }
  if (
    item.slug === "methylisothiazolinone" ||
    item.slug === "methylchloroisothiazolinone" ||
    item.slug === "dmdm-hydantoin"
  ) {
    tags.push("Kontakt Dermatit Eğilimi");
  }

  if (tags.length === 0) {
    return {
      tags: ["Bilinen Özel Kısıt Yok"],
      hasCaution: false,
    };
  }

  return {
    tags: tags.slice(0, 3),
    hasCaution: true,
  };
}

interface DictionaryBrowserProps {
  ingredients: Ingredient[];
  productCounts: Record<string, number>;
}

export default function DictionaryBrowser({
  ingredients,
  productCounts,
}: DictionaryBrowserProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [benefitFilter, setBenefitFilter] = useState<BenefitFilterKey>("all");
  const [pregnancySafeOnly, setPregnancySafeOnly] = useState<boolean>(false);
  const [nonComedogenicOnly, setNonComedogenicOnly] = useState<boolean>(false);

  const searchIndex = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of ingredients) {
      const combined = normalizeInciKey(
        `${item.trName} ${item.inci} ${item.aliases.join(" ")} ${item.category}`
      );
      map.set(item.slug, combined);
    }
    return map;
  }, [ingredients]);

  const benefitCounts = useMemo(() => {
    const counts: Record<BenefitFilterKey, number> = {
      all: ingredients.length,
      acne_pore: 0,
      hydration_barrier: 0,
      brightening: 0,
      anti_aging: 0,
      sun_protection: 0,
      caution_allergen: 0,
    };

    for (const item of ingredients) {
      for (const opt of BENEFIT_FILTERS) {
        if (opt.key !== "all" && matchesBenefitFilter(item, opt.key)) {
          counts[opt.key] += 1;
        }
      }
    }

    return counts;
  }, [ingredients]);

  const filteredIngredients = useMemo(() => {
    const normalizedQuery = normalizeInciKey(searchQuery);

    return ingredients.filter((item) => {
      if (!matchesBenefitFilter(item, benefitFilter)) {
        return false;
      }

      if (pregnancySafeOnly && !item.pregnancySafe) {
        return false;
      }

      if (nonComedogenicOnly && item.comedogenic > 1) {
        return false;
      }

      if (normalizedQuery) {
        const haystack = searchIndex.get(item.slug) ?? "";
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [
    ingredients,
    benefitFilter,
    pregnancySafeOnly,
    nonComedogenicOnly,
    searchQuery,
    searchIndex,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    benefitFilter !== "all" ||
    pregnancySafeOnly ||
    nonComedogenicOnly;

  const handleReset = () => {
    setSearchQuery("");
    setBenefitFilter("all");
    setPregnancySafeOnly(false);
    setNonComedogenicOnly(false);
  };

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      {/* 1. Editöryal Başlık Şeridi */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Çift Dilli Aktif &amp; INCI Ansiklopedisi
        </span>

        <div className="mt-2.5 max-w-2xl">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Türkçe İçerik Sözlüğü
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
            Etiketlerdeki bilimsel INCI kodlarını cilt faydasına, 5 kademeli
            komedojenik gözenek tıkama derecesine ve hamilelik uyumuna göre
            tarayın.
          </p>
        </div>
      </header>

      {/* 2. Arama, Hızlı Etki Hapları & Anahtarlar Kartı */}
      <Card
        as="section"
        aria-label="Sözlük arama ve hızlı filtreler"
        className="mt-8 p-5 sm:p-6"
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
            aria-hidden="true"
          />
          <input
            id="dictionary-search"
            type="search"
            aria-label="Türkçe ad, INCI kodu veya diğer adıyla ara"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Türkçe ad, INCI veya diğer adıyla ara (Örn: E Vitamini, Tocopherol, Seramid, BHA)..."
            className="min-h-[44px] w-full rounded-xl bg-surface py-3 pl-11 pr-4 text-sm text-ink placeholder:text-stone ring-1 ring-inset ring-field transition-shadow focus:ring-brand"
          />
        </div>

        {/* Hızlı Etki / Fayda Filtre Hapları */}
        <div className="mt-4">
          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
            Etki &amp; Faydaya Göre Süz
          </span>
          <div role="radiogroup" aria-label="Etki ve faydaya göre süz" onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')} className="flex flex-wrap gap-2 lg:gap-1.5">
            {BENEFIT_FILTERS.map((opt) => {
              const active = benefitFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setBenefitFilter(opt.key)}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                    active
                      ? "bg-brand font-semibold text-surface"
                      : "bg-linen font-medium text-ink hover:bg-brand-wash hover:text-brand"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      active ? "text-surface/80" : "text-stone"
                    }`}
                  >
                    {benefitCounts[opt.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hamile Dostu & Komedojenik Olmayan (0–1) Anahtarları */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-hairline pt-4 sm:grid-cols-2 sm:gap-8">
          <button
            type="button"
            role="switch"
            aria-checked={pregnancySafeOnly}
            onClick={() => setPregnancySafeOnly((prev) => !prev)}
            className="flex min-h-[44px] min-w-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl py-1 text-left"
          >
            <div>
              <span className="block text-xs font-semibold text-ink">
                Hamile Dostu
              </span>
              <span className="block text-[11px] text-stone">
                Hamilelik ve emzirme döneminde güvenli kabul edilenler
              </span>
            </div>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                pregnancySafeOnly ? "bg-brand" : "bg-hairline"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-surface shadow-sm transition-transform ${
                  pregnancySafeOnly ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={nonComedogenicOnly}
            onClick={() => setNonComedogenicOnly((prev) => !prev)}
            className="flex min-h-[44px] min-w-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl py-1 text-left"
          >
            <div>
              <span className="block text-xs font-semibold text-ink">
                Komedojenik Olmayan (0–1)
              </span>
              <span className="block text-[11px] text-stone">
                Gözenek tıkama olasılığı en düşük olanlar
              </span>
            </div>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                nonComedogenicOnly ? "bg-brand" : "bg-hairline"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-surface shadow-sm transition-transform ${
                  nonComedogenicOnly ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </span>
          </button>
        </div>

        {/* Özet & Sıfırla */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs text-stone">
          <span aria-live="polite">
            Gösterilen madde:{" "}
            <strong className="font-mono font-semibold tabular-nums text-ink">
              {filteredIngredients.length}
            </strong>{" "}
            / {ingredients.length}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-1 font-semibold text-brand underline-offset-4 transition-colors hover:underline lg:min-h-0 lg:min-w-0 lg:px-0"
            >
              Filtreleri sıfırla
            </button>
          )}
        </div>
      </Card>

      {/* 3. 3 Sütunlu Madde Monograf Kartları Izgarası */}
      {filteredIngredients.length === 0 ? (
        <Card className="mt-8 p-6 sm:p-8">
          <p className="font-serif text-xl font-medium text-ink">
            Aradığınız filtrelerle eşleşen madde bulunamadı
          </p>
          <p className="mt-1.5 text-sm text-stone">
            Farklı bir terim arayabilir veya aktif filtreleri
            sıfırlayabilirsiniz.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
          >
            Tüm İçerikleri Göster
          </button>
        </Card>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6">
          {filteredIngredients.map((item) => {
            const goodFor = getGoodForTags(item);
            const watchOut = getWatchOutTags(item);
            const prodCount = productCounts[item.slug] ?? 0;

            return (
              <Link
                key={item.slug}
                href={`/icerik/${item.slug}`}
                className={cardClassName({
                  interactive: true,
                  className:
                    "group flex min-w-0 flex-col justify-between p-5 sm:p-6",
                })}
              >
                <div>
                  {/* Üst Satır: Kategori, Ürün Sayısı & İncele */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
                        {item.category}
                      </span>
                      <span className="font-mono text-xs text-stone">
                        {prodCount} ürün
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand">
                      <span className="underline-offset-4 group-hover:underline">
                        İncele
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  {/* Üstte Kalın Türkçe Ad + Altta INCI: Kodu */}
                  <h2 className="mt-3 font-sans text-[17px] font-semibold leading-snug tracking-normal text-ink transition-colors group-hover:text-brand">
                    {item.trName}
                  </h2>
                  <p className="mt-0.5 break-words [overflow-wrap:anywhere] font-mono text-xs text-stone">
                    INCI: {item.inci}
                  </p>

                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-stone">
                    {item.note}
                  </p>

                  {/* İyi Geldiği & Dikkat Gerektiren Noktalı Etiketler */}
                  <div className="mt-4 space-y-2.5">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                        İyi Geldiği Alanlar
                      </span>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        {goodFor.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`inline-flex items-start gap-1.5 text-xs font-medium ${
                              goodFor.tone === "positive"
                                ? "text-safe"
                                : "text-stone"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${
                                goodFor.tone === "positive"
                                  ? "bg-safe"
                                  : "bg-stone/45"
                              }`}
                            />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                        Dikkat Gerektirenler
                      </span>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        {watchOut.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`inline-flex items-start gap-1.5 text-xs font-medium ${
                              watchOut.hasCaution
                                ? "text-caution"
                                : "text-stone"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${
                                watchOut.hasCaution
                                  ? "bg-caution"
                                  : "bg-stone/45"
                              }`}
                            />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alt Satır: 5 Kademeli Komedojenik Çizgisi & Hamilelik Etiketi */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline/70 pt-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-stone">
                      Komedojenik
                    </span>
                    <div
                      className="flex items-center gap-1"
                      aria-label={`Komedojenik gözenek tıkama derecesi: 5 üzerinden ${item.comedogenic}`}
                    >
                      {[1, 2, 3, 4, 5].map((step) => {
                        const filled = step <= item.comedogenic;
                        const fillClass = !filled
                          ? "bg-linen"
                          : item.comedogenic >= 4
                            ? "bg-risk"
                            : item.comedogenic === 3
                              ? "bg-caution"
                              : "bg-safe";

                        return (
                          <span
                            key={step}
                            className={`h-1.5 w-3.5 rounded-full ${fillClass}`}
                            aria-hidden="true"
                          />
                        );
                      })}
                    </div>
                    <span className="font-mono text-xs font-semibold text-ink">
                      {item.comedogenic}/5
                    </span>
                  </div>

                  {item.pregnancySafe ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-wash px-2.5 py-0.5 text-[10px] font-semibold text-safe">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-safe"
                      />
                      Hamile Dostu
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-risk-wash px-2.5 py-0.5 text-[10px] font-semibold text-risk">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-risk"
                      />
                      Hamilelikte Dikkat
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
