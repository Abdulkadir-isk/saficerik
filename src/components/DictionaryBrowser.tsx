"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FilterX,
  Package,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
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
  "azelaic-acid",
  "zinc-pca",
  "benzoyl-peroxide",
  "retinol",
  "melaleuca-alternifolia-leaf-oil",
  "glycolic-acid",
  "lactic-acid",
  "squalane",
  "centella-asiatica-extract",
  "aloe-barbadensis-leaf-juice",
]);

const HYDRATION_BARRIER_SLUGS = new Set([
  "glycerin",
  "sodium-hyaluronate",
  "panthenol",
  "ceramide-np",
  "ceramide-ap",
  "cholesterol",
  "phytosphingosine",
  "squalane",
  "urea",
  "beta-glucan",
  "pentylene-glycol",
  "propanediol",
  "butylene-glycol",
  "butyrospermum-parkii-butter",
  "petrolatum",
  "dimethicone",
  "allantoin",
  "bisabolol",
  "aloe-barbadensis-leaf-juice",
  "centella-asiatica-extract",
  "cetearyl-alcohol",
  "caprylic-capric-triglyceride",
]);

const BRIGHTENING_SLUGS = new Set([
  "niacinamide",
  "ascorbic-acid",
  "alpha-arbutin",
  "azelaic-acid",
  "glycolic-acid",
  "lactic-acid",
  "retinol",
]);

const ANTI_AGING_SLUGS = new Set([
  "retinol",
  "palmitoyl-tripeptide-1",
  "ascorbic-acid",
  "niacinamide",
  "glycolic-acid",
  "lactic-acid",
  "tocopherol",
  "caffeine",
  "sodium-hyaluronate",
  "ceramide-np",
  "ceramide-ap",
  "squalane",
  "bis-ethylhexyloxyphenol-methoxyphenyl-triazine",
  "ethylhexyl-triazone",
  "zinc-oxide",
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

/**
 * SkinSort tarzı "İyi Geldiği Ciltler" rozetlerini türetir.
 */
function getGoodForTags(item: Ingredient): {
  tags: string[];
  tone: "positive" | "neutral";
} {
  if (
    item.fragrance ||
    item.slug === "methylisothiazolinone" ||
    item.slug === "methylparaben" ||
    item.slug === "sodium-lauryl-sulfate"
  ) {
    return {
      tags: ["Doğrudan Cilt Bakım Faydası Yok"],
      tone: "neutral",
    };
  }

  if (item.dryingAlcohol) {
    return {
      tags: ["Yalnızca Çok Yağlı Ciltlerde Hafif Doku"],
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
    item.slug === "petrolatum"
  ) {
    tags.push("Kuru & Bariyeri Yorgun");
  }
  if (item.category === "Yatıştırıcı") {
    tags.push("Hassas & Kızarık");
  }
  if (BRIGHTENING_SLUGS.has(item.slug)) {
    tags.push("Leke & Ton Eşitsizliği");
  }
  if (item.slug === "retinol" || item.slug === "palmitoyl-tripeptide-1") {
    tags.push("İnce Çizgi & Yaşlanma Karşıtı");
  }
  if (item.category === "UV Filtresi") {
    tags.push("Güneş & Foto-Yaşlanma Koruması");
  }
  if (item.slug === "coco-glucoside" || item.slug === "disodium-cocoamphodiacetate" || item.slug === "cocamidopropyl-betaine") {
    tags.push("Nazik Günlük Arındırma");
  }
  if (item.slug === "sodium-fluoride") {
    tags.push("Mine Güçlendirme (Ağız Bakımı)");
  }

  if (tags.length === 0) {
    return {
      tags: ["Tüm Cilt Tipleri (Formül Bazı)"],
      tone: "neutral",
    };
  }

  return { tags: tags.slice(0, 3), tone: "positive" };
}

/**
 * SkinSort tarzı "Dikkat Etmesi Gerekenler" rozetlerini türetir.
 */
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
    item.slug === "glycolic-acid" ||
    item.slug === "salicylic-acid" ||
    item.slug === "benzoyl-peroxide"
  ) {
    tags.push("Çok Hassas / Rozasealı Ciltler");
  }
  if (
    item.slug === "sodium-lauryl-sulfate" ||
    item.slug === "sodium-laureth-sulfate"
  ) {
    tags.push("Çok Kuru & Egzamalı Ciltler");
  }
  if (item.slug === "methylisothiazolinone") {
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

  // trName, inci, aliases ve category üzerinden hızlı arama indeksi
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

  // Her hızlı filtre hapındaki eleman sayısı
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
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Başlık */}
      <header className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-1 text-xs font-semibold text-[#C94A6A]">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Çift Dilli Aktif &amp; INCI Ansiklopedisi</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3D1E2E] sm:text-5xl">
          Türkçe İçerik Sözlüğü
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          Etiketlerdeki bilimsel INCI kodlarını cilt faydasına, gözenek tıkama
          derecesine ve hamilelik uyumuna göre hızla tarayın.
        </p>
      </header>

      {/* Arama + Etki/Fayda Hızlı Filtre Hapları + Anahtarlar */}
      <section
        aria-label="Sözlük arama ve hızlı filtreler"
        className="mt-7 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-6"
      >
        {/* Anlık Arama Kutusu */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E495A]"
            aria-hidden="true"
          />
          <input
            id="dictionary-search"
            type="search"
            aria-label="Türkçe ad, INCI veya alias ara"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Türkçe ad, INCI veya diğer adıyla ara (Örn: E Vitamini, Tocopherol, Seramid, BHA)..."
            className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 py-3 pl-11 pr-4 text-sm text-[#3D1E2E] placeholder-[#6E495A]/65 transition-colors focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
          />
        </div>

        {/* Etki / Fayda Hızlı Filtre Hapları */}
        <div className="mt-4">
          <span className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6E495A]">
            <Sparkles className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
            Etki &amp; Faydaya Göre Filtrele
          </span>
          <div className="flex flex-wrap gap-2">
            {BENEFIT_FILTERS.map((opt) => {
              const active = benefitFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setBenefitFilter(opt.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#C94A6A] bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                      : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                        : "bg-[#F4E7E6] text-[#6E495A]"
                    }`}
                  >
                    {benefitCounts[opt.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* İkili Toggle Anahtarlar: Hamile Dostu & Komedojenik Olmayan (0–1) */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E8C5C8]/70 pt-4 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] px-3.5 py-2.5">
            <div>
              <span className="block text-xs font-semibold text-[#3D1E2E]">
                Hamile Dostu
              </span>
              <span className="block text-[11px] text-[#6E495A]">
                Hamilelikte güvenli kabul edilenler
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={pregnancySafeOnly}
              aria-label="Sadece hamile dostu içerikleri göster"
              onClick={() => setPregnancySafeOnly((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                pregnancySafeOnly
                  ? "border-[#C94A6A] bg-[#C94A6A]"
                  : "border-[#E8C5C8] bg-[#F4E7E6]"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-[#FFFFFF] shadow transition-transform ${
                  pregnancySafeOnly ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] px-3.5 py-2.5">
            <div>
              <span className="block text-xs font-semibold text-[#3D1E2E]">
                Komedojenik Olmayan (0–1)
              </span>
              <span className="block text-[11px] text-[#6E495A]">
                Gözenek tıkama riski en düşük olanlar
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={nonComedogenicOnly}
              aria-label="Sadece komedojenik olmayan (0-1) içerikleri göster"
              onClick={() => setNonComedogenicOnly((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                nonComedogenicOnly
                  ? "border-[#C94A6A] bg-[#C94A6A]"
                  : "border-[#E8C5C8] bg-[#F4E7E6]"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-[#FFFFFF] shadow transition-transform ${
                  nonComedogenicOnly ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Alt Özet & Sıfırla */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8C5C8]/70 pt-3.5 text-xs text-[#6E495A]">
          <span>
            Gösterilen madde:{" "}
            <strong className="font-mono text-[#3D1E2E]">
              {filteredIngredients.length}
            </strong>{" "}
            / {ingredients.length}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8C5C8] bg-[#FAF5F2] px-3 py-1 text-xs font-semibold text-[#6E495A] transition-colors hover:border-[#9B2242]/50 hover:bg-[#FDF0F2] hover:text-[#9B2242]"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              Filtreleri Sıfırla
            </button>
          )}
        </div>
      </section>

      {/* SkinSort Tarzı Zengin Madde Kartları */}
      {filteredIngredients.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#E8C5C8] bg-[#FFFFFF] p-10 text-center">
          <p className="font-serif text-xl font-semibold text-[#3D1E2E]">
            Aradığınız filtrelerle eşleşen madde bulunamadı
          </p>
          <p className="mt-1.5 text-sm text-[#6E495A]">
            Farklı bir terim arayabilir veya aktif filtreleri sıfırlayabilirsiniz.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9B2242]"
          >
            <FilterX className="h-4 w-4" aria-hidden="true" />
            Tüm İçerikleri Göster
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredIngredients.map((item) => {
            const goodFor = getGoodForTags(item);
            const watchOut = getWatchOutTags(item);
            const prodCount = productCounts[item.slug] ?? 0;

            return (
              <Link
                key={item.slug}
                href={`/icerik/${item.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C94A6A] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/30"
              >
                <div>
                  {/* Üst: Kategori, Ürün Sayısı & Detay İkonu */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D1E2E]">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E8C5C8]/80 bg-[#FAF5F2] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#6E495A]">
                        <Package className="h-3 w-3 text-[#C94A6A]" aria-hidden="true" />
                        {prodCount} ürün
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#C94A6A] transition-colors group-hover:text-[#9B2242]">
                      <span>İncele</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  {/* Türkçe Ad Üstte Kalın + Altında Küçük Monospace INCI */}
                  <h2 className="mt-3 font-serif text-xl font-bold leading-snug text-[#3D1E2E] transition-colors group-hover:text-[#9B2242]">
                    {item.trName}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[#6E495A]">
                    INCI: {item.inci}
                  </p>

                  {/* Kısa İşlev Özeti */}
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#6E495A]">
                    {item.note}
                  </p>

                  {/* İyi Geldiği Ciltler */}
                  <div className="mt-3.5 space-y-2 border-t border-[#E8C5C8]/60 pt-3">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6E495A]">
                        İyi Geldiği Alanlar
                      </span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {goodFor.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              goodFor.tone === "positive"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-[#E8C5C8] bg-[#F4E7E6]/70 text-[#3D1E2E]"
                            }`}
                          >
                            {goodFor.tone === "positive" && (
                              <CheckCircle2
                                className="h-3 w-3 text-emerald-700"
                                aria-hidden="true"
                              />
                            )}
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Dikkat Etmesi Gerekenler */}
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6E495A]">
                        Dikkat Etmesi Gerekenler
                      </span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {watchOut.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              watchOut.hasCaution
                                ? "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]"
                                : "border-[#E8C5C8]/70 bg-[#FAF5F2] text-[#6E495A]"
                            }`}
                          >
                            {watchOut.hasCaution && (
                              <AlertTriangle
                                className="h-3 w-3 text-[#C94A6A]"
                                aria-hidden="true"
                              />
                            )}
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alt Satır: Görsel Komedojenik 0/5 Barı & Hamilelik Rozeti */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E8C5C8]/60 pt-3">
                  {/* Komedojenik 0/5 Barı */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[#6E495A]">
                      Komedo:
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Komedojenik skor 5 üzerinden ${item.comedogenic}`}
                    >
                      {[1, 2, 3, 4, 5].map((step) => {
                        const filled = step <= item.comedogenic;
                        const fillClass = !filled
                          ? "bg-[#F4E7E6]"
                          : item.comedogenic >= 4
                            ? "bg-[#9B2242]"
                            : item.comedogenic === 3
                              ? "bg-amber-500"
                              : "bg-[#2E7D5B]";

                        return (
                          <span
                            key={step}
                            className={`h-2 w-3.5 rounded-sm ${fillClass}`}
                            aria-hidden="true"
                          />
                        );
                      })}
                    </div>
                    <span className="font-mono text-xs font-bold text-[#3D1E2E]">
                      {item.comedogenic}/5
                    </span>
                  </div>

                  {/* Hamilelik Durumu */}
                  {item.pregnancySafe ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Hamile Dostu
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-2 py-0.5 text-[10px] font-semibold text-[#9B2242]">
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      Hamilelikte Dikkat
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
