"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Scale,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import { parseInci } from "@/lib/parser";
import { scoreIngredients } from "@/lib/scorer";
import { getStoredBlacklist, subscribeBlacklist } from "@/lib/storage";
import {
  SKIN_PROFILE_LABELS,
  type BlacklistEntry,
  type Ingredient,
  type Product,
  type ScoredIngredientItem,
  type SkinProfile,
} from "@/lib/types";

interface PopularComparison {
  id: string;
  label: string;
  slugA: string;
  slugB: string;
}

const POPULAR_COMPARISONS: PopularComparison[] = [
  {
    id: "nemlendirici-karsilastirma",
    label: "CeraVe vs Bioderma (Nemlendirici)",
    slugA: "cerave-nemlendirici-krem",
    slugB: "bioderma-atoderm-cream-ultra",
  },
  {
    id: "jel-karsilastirma",
    label: "Sensibio vs Isana (Yüz Yıkama)",
    slugA: "bioderma-sensibio-foaming-gel",
    slugB: "isana-med-ultra-sensitiv-yuz-yikama-jeli",
  },
  {
    id: "spf-karsilastirma",
    label: "Anthelios vs CeraVe (SPF 50)",
    slugA: "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50",
    slugB: "cerave-yuz-icin-gunes-koruyucu-krem-spf50",
  },
];

const PROFILE_ORDER: SkinProfile[] = [
  "oily",
  "dry_sensitive",
  "combo",
  "pregnant",
];

function getItemKey(item: ScoredIngredientItem): string {
  return item.ingredient
    ? `slug:${item.ingredient.slug}`
    : `raw:${item.cleaned || item.raw.toLowerCase()}`;
}

function getScoreStyle(score: number) {
  if (score >= 85) {
    return {
      text: "text-emerald-800",
      pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }
  if (score >= 75) {
    return {
      text: "text-[#3D1E2E]",
      pill: "border-emerald-200/80 bg-emerald-50/70 text-emerald-800",
    };
  }
  if (score >= 55) {
    return {
      text: "text-amber-800",
      pill: "border-amber-300 bg-amber-50 text-amber-900",
    };
  }
  return {
    text: "text-[#9B2242]",
    pill: "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]",
  };
}

function pickCounterpartProduct(
  firstProduct: Product,
  products: Product[]
): Product {
  const sameCategory = products.find(
    (p) =>
      p.slug !== firstProduct.slug &&
      p.categorySlug === firstProduct.categorySlug
  );
  if (sameCategory) return sameCategory;

  return (
    products.find((p) => p.slug !== firstProduct.slug) ?? firstProduct
  );
}

interface CompareClientProps {
  products: Product[];
  ingredients: Ingredient[];
}

export default function CompareClient({
  products,
  ingredients,
}: CompareClientProps) {
  const searchParams = useSearchParams();
  const paramA = searchParams.get("a");
  const paramB = searchParams.get("b");

  const resolvedInitialPair = useMemo(() => {
    const defaultA =
      products.find((p) => p.slug === POPULAR_COMPARISONS[0].slugA) ??
      products[0];
    const defaultB =
      products.find((p) => p.slug === POPULAR_COMPARISONS[0].slugB) ??
      products[1] ??
      products[0];

    const foundA = paramA
      ? products.find((p) => p.slug === paramA.trim().toLowerCase())
      : undefined;
    const foundB = paramB
      ? products.find((p) => p.slug === paramB.trim().toLowerCase())
      : undefined;

    if (foundA && foundB && foundA.slug !== foundB.slug) {
      return { slugA: foundA.slug, slugB: foundB.slug };
    }

    if (foundA) {
      const autoB = pickCounterpartProduct(foundA, products);
      return { slugA: foundA.slug, slugB: autoB.slug };
    }

    if (foundB) {
      const autoA = pickCounterpartProduct(foundB, products);
      return { slugA: autoA.slug, slugB: foundB.slug };
    }

    return { slugA: defaultA.slug, slugB: defaultB.slug };
  }, [paramA, paramB, products]);

  const [slugA, setSlugA] = useState<string>(resolvedInitialPair.slugA);
  const [slugB, setSlugB] = useState<string>(resolvedInitialPair.slugB);
  const [profile, setProfile] = useState<SkinProfile>("combo");
  const [fragranceFree, setFragranceFree] = useState<boolean>(false);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);

  useEffect(() => {
    const sync = () => setBlacklist(getStoredBlacklist());
    sync();
    return subscribeBlacklist(sync);
  }, []);

  useEffect(() => {
    setSlugA(resolvedInitialPair.slugA);
    setSlugB(resolvedInitialPair.slugB);
  }, [resolvedInitialPair]);

  const productA = useMemo(
    () => products.find((p) => p.slug === slugA) ?? products[0],
    [products, slugA]
  );

  const productB = useMemo(
    () => products.find((p) => p.slug === slugB) ?? products[1] ?? products[0],
    [products, slugB]
  );

  const resultA = useMemo(() => {
    const parsed = parseInci(productA.inci, ingredients);
    return scoreIngredients(parsed, { profile, fragranceFree, blacklist });
  }, [productA, ingredients, profile, fragranceFree, blacklist]);

  const resultB = useMemo(() => {
    const parsed = parseInci(productB.inci, ingredients);
    return scoreIngredients(parsed, { profile, fragranceFree, blacklist });
  }, [productB, ingredients, profile, fragranceFree, blacklist]);

  // Ortak, Sadece 1. Ürün ve Sadece 2. Ürün madde ayrıştırması
  const diffBreakdown = useMemo(() => {
    const mapA = new Map<string, ScoredIngredientItem>();
    for (const item of resultA.items) {
      const key = getItemKey(item);
      if (!mapA.has(key)) mapA.set(key, item);
    }

    const mapB = new Map<string, ScoredIngredientItem>();
    for (const item of resultB.items) {
      const key = getItemKey(item);
      if (!mapB.has(key)) mapB.set(key, item);
    }

    const shared: ScoredIngredientItem[] = [];
    const onlyA: ScoredIngredientItem[] = [];
    const onlyB: ScoredIngredientItem[] = [];

    for (const [key, item] of mapA.entries()) {
      if (mapB.has(key)) {
        shared.push(item);
      } else {
        onlyA.push(item);
      }
    }

    for (const [key, item] of mapB.entries()) {
      if (!mapA.has(key)) {
        onlyB.push(item);
      }
    }

    // Ortaklarda faydalı aktifleri üste taşı
    const groupRank = { beneficial: 0, caution: 1, base: 2 };
    shared.sort((x, y) => groupRank[x.group] - groupRank[y.group]);
    onlyA.sort((x, y) => groupRank[x.group] - groupRank[y.group]);
    onlyB.sort((x, y) => groupRank[x.group] - groupRank[y.group]);

    return { shared, onlyA, onlyB };
  }, [resultA, resultB]);

  // Kazanan ve fark özeti
  const winnerSummary = useMemo(() => {
    const diff = resultA.score - resultB.score;
    const fragA = resultA.items.some((i) => i.ingredient?.fragrance);
    const fragB = resultB.items.some((i) => i.ingredient?.fragrance);
    const alcA = resultA.items.some((i) => i.ingredient?.dryingAlcohol);
    const alcB = resultB.items.some((i) => i.ingredient?.dryingAlcohol);

    const notes: string[] = [];
    if (fragA !== fragB) {
      notes.push(
        fragA
          ? `${productB.brand} parfümsüz formülüyle öne çıkarken ${productA.brand} koku bileşeni içeriyor.`
          : `${productA.brand} parfümsüz formülüyle öne çıkarken ${productB.brand} koku bileşeni içeriyor.`
      );
    }
    if (alcA !== alcB) {
      notes.push(
        alcA
          ? `${productA.brand} kurutucu uçucu alkol içeriyor; ${productB.brand} alkolsüz.`
          : `${productB.brand} kurutucu uçucu alkol içeriyor; ${productA.brand} alkolsüz.`
      );
    }
    if (notes.length === 0) {
      notes.push(
        `İki ürün ${diffBreakdown.shared.length} ortak madde paylaşıyor; seçim yaparken aktif konsantrasyon sırasına ve doku tercihinize odaklanabilirsiniz.`
      );
    }

    if (Math.abs(diff) <= 2) {
      return {
        winner: "tie" as const,
        headline: `${SKIN_PROFILE_LABELS[profile]} profili için baş başa uyum (${resultA.score} vs ${resultB.score})`,
        detail: notes.join(" "),
      };
    }

    const winnerProduct = diff > 0 ? productA : productB;
    const pointGap = Math.abs(diff);
    return {
      winner: diff > 0 ? ("A" as const) : ("B" as const),
      headline: `${SKIN_PROFILE_LABELS[profile]} profilinde ${winnerProduct.brand} — ${winnerProduct.name} +${pointGap} puan önde`,
      detail: notes.join(" "),
    };
  }, [productA, productB, resultA, resultB, profile, diffBreakdown.shared.length]);

  const handleChangeA = (nextSlug: string) => {
    if (nextSlug === slugB) {
      setSlugB(slugA);
    }
    setSlugA(nextSlug);
  };

  const handleChangeB = (nextSlug: string) => {
    if (nextSlug === slugA) {
      setSlugA(slugB);
    }
    setSlugB(nextSlug);
  };

  const handleSwap = () => {
    setSlugA(slugB);
    setSlugB(slugA);
  };

  const renderIngredientPillList = (
    list: ScoredIngredientItem[],
    emptyText: string
  ) => {
    if (list.length === 0) {
      return <p className="text-xs text-[#6E495A]">{emptyText}</p>;
    }

    return (
      <ul className="space-y-2">
        {list.map((item) => {
          const ing = item.ingredient;
          const badgeTone =
            item.group === "beneficial"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : item.group === "caution"
                ? "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]"
                : "border-[#E8C5C8] bg-[#FAF5F2] text-[#6E495A]";

          const badgeLabel =
            item.group === "beneficial"
              ? "Faydalı"
              : item.group === "caution"
                ? "Dikkat"
                : "Temel";

          return (
            <li
              key={`${item.position}-${item.raw}`}
              className="flex items-start justify-between gap-2 rounded-xl border border-[#E8C5C8]/70 bg-[#FAF5F2]/70 px-3 py-2"
            >
              <div className="min-w-0">
                {ing ? (
                  <Link
                    href={`/icerik/${ing.slug}`}
                    className="block text-xs font-semibold text-[#3D1E2E] transition-colors hover:text-[#C94A6A] hover:underline sm:text-sm"
                  >
                    {ing.trName}
                  </Link>
                ) : (
                  <span className="block text-xs font-semibold text-[#3D1E2E] sm:text-sm">
                    {item.raw}
                  </span>
                )}
                <span className="block break-words font-mono text-[11px] text-[#6E495A]">
                  INCI: {ing ? ing.inci : item.raw}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {item.isCore && (
                  <span className="rounded border border-[#E8C5C8] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#C94A6A]">
                    ANA
                  </span>
                )}
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeTone}`}
                >
                  {badgeLabel}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Başlık */}
      <header className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-1 text-xs font-semibold text-[#C94A6A]">
          <Scale className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Yan Yana Formül Karşılaştırma</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3D1E2E] sm:text-5xl">
          İki Ürünü Kıyasla
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          Kararsız kaldığınız iki ürünün cilt tipinize göre uyum skorlarını,
          ortak etken maddelerini ve formül farklarını yan yana inceleyin.
        </p>
      </header>

      {/* 3 Hazır Popüler Kıyaslama Kısayolu */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E495A]">
          <Sparkles className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
          Popüler Kıyaslamalar:
        </span>

        {POPULAR_COMPARISONS.map((preset) => {
          const active =
            (slugA === preset.slugA && slugB === preset.slugB) ||
            (slugA === preset.slugB && slugB === preset.slugA);

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setSlugA(preset.slugA);
                setSlugB(preset.slugB);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#C94A6A] bg-[#FDF0F2] text-[#C94A6A]"
                  : "border-[#E8C5C8] bg-[#FFFFFF] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Kontroller: Cilt Profili + 2 Ürün Seçici */}
      <section
        aria-label="Kıyaslama seçimleri"
        className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-6"
      >
        {/* Cilt Profili & Parfümsüz */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8C5C8]/70 pb-5 lg:flex-row lg:items-center">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
              Cilt Profiliniz
            </span>
            <div
              role="radiogroup"
              aria-label="Kıyaslama cilt profili"
              className="mt-2 flex flex-wrap gap-2"
            >
              {PROFILE_ORDER.map((key) => {
                const selected = profile === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setProfile(key)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      selected
                        ? "border-[#C94A6A] bg-[#C94A6A] text-[#FFFFFF]"
                        : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                    }`}
                  >
                    {SKIN_PROFILE_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] px-3.5 py-2 lg:justify-end">
            <span className="text-xs font-semibold text-[#3D1E2E]">
              Parfümsüz Önceliği
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={fragranceFree}
              aria-label="Parfümsüz önceliği"
              onClick={() => setFragranceFree((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                fragranceFree
                  ? "border-[#C94A6A] bg-[#C94A6A]"
                  : "border-[#E8C5C8] bg-[#F4E7E6]"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-[#FFFFFF] shadow transition-transform ${
                  fragranceFree ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* 1. Ürün & 2. Ürün Seçiciler */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-11 md:items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="compare-select-a"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
            >
              1. Ürün
            </label>
            <select
              id="compare-select-a"
              value={productA.slug}
              onChange={(e) => handleChangeA(e.target.value)}
              className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2.5 text-xs font-medium text-[#3D1E2E] focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20 sm:text-sm"
            >
              {products.map((p) => (
                <option key={`a-${p.id}`} value={p.slug}>
                  {p.brand} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-center md:col-span-1">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="İki ürünün yerini değiştir"
              title="Ürünleri yer değiştir"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8C5C8] bg-[#FAF5F2] text-[#C94A6A] transition-colors hover:border-[#C94A6A] hover:bg-[#FDF0F2] hover:text-[#9B2242]"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="compare-select-b"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
            >
              2. Ürün
            </label>
            <select
              id="compare-select-b"
              value={productB.slug}
              onChange={(e) => handleChangeB(e.target.value)}
              className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2.5 text-xs font-medium text-[#3D1E2E] focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20 sm:text-sm"
            >
              {products.map((p) => (
                <option key={`b-${p.id}`} value={p.slug}>
                  {p.brand} — {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Kazanan / Fark Özeti Bandı */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-[#E8C5C8] bg-[#FDF0F2]/80 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8C5C8] bg-[#FFFFFF] text-[#C94A6A]">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C94A6A]">
              Karşılaştırma Özeti
            </span>
            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#3D1E2E] sm:text-2xl">
              {winnerSummary.headline}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E495A] sm:text-sm">
              {winnerSummary.detail}
            </p>
          </div>
        </div>
      </section>

      {/* Yan Yana 2 Sütun: Skor, Ambalaj Sembolleri ve Uyarılar */}
      <section
        aria-label="Yan yana ürün skor kartları"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {[
          {
            slot: "A" as const,
            label: "1. Ürün",
            product: productA,
            result: resultA,
            isWinner: winnerSummary.winner === "A",
          },
          {
            slot: "B" as const,
            label: "2. Ürün",
            product: productB,
            result: resultB,
            isWinner: winnerSummary.winner === "B",
          },
        ].map(({ slot, label, product, result, isWinner }) => {
          const scoreStyle = getScoreStyle(result.score);

          return (
            <article
              key={slot}
              className={`flex flex-col justify-between rounded-2xl border bg-[#FFFFFF] p-5 shadow-sm sm:p-6 ${
                isWinner
                  ? "border-[#C94A6A] ring-1 ring-[#C94A6A]/25"
                  : "border-[#E8C5C8]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#6E495A]">
                    {label} • {product.category}
                  </span>
                  {isWinner && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C94A6A] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Profilinize Daha Uyumlu
                    </span>
                  )}
                </div>

                <div className="mt-3 text-xs font-bold uppercase tracking-wider text-[#C94A6A]">
                  {product.brand}
                </div>
                <h2 className="mt-1 font-serif text-xl font-bold leading-snug text-[#3D1E2E]">
                  {product.name}
                </h2>
                <p className="mt-1 text-xs text-[#6E495A]">{product.badge}</p>

                {/* 0–100 Cilt Uyum Skoru */}
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-[#E8C5C8]/80 bg-[#FAF5F2] p-4">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E495A]">
                      Uyum Skoru
                    </span>
                    <div className="mt-1 flex items-baseline">
                      <span
                        className={`font-mono text-4xl font-bold ${scoreStyle.text}`}
                      >
                        {result.score}
                      </span>
                      <span className="ml-1 font-mono text-sm text-[#6E495A]">
                        /100
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${scoreStyle.pill}`}
                  >
                    {result.verdict}
                  </span>
                </div>

                {/* Faydalı / Temel / Dikkat Sayıları */}
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-[#E8C5C8]/70 bg-[#FAF5F2]/70 py-2">
                    <span className="block font-mono text-sm font-bold text-emerald-800">
                      {result.counts.beneficial}
                    </span>
                    <span className="text-[11px] text-[#6E495A]">Faydalı</span>
                  </div>
                  <div className="rounded-xl border border-[#E8C5C8]/70 bg-[#FAF5F2]/70 py-2">
                    <span className="block font-mono text-sm font-bold text-[#3D1E2E]">
                      {result.counts.base}
                    </span>
                    <span className="text-[11px] text-[#6E495A]">Temel</span>
                  </div>
                  <div className="rounded-xl border border-[#E8C5C8]/70 bg-[#FDF0F2]/70 py-2">
                    <span className="block font-mono text-sm font-bold text-[#9B2242]">
                      {result.counts.caution}
                    </span>
                    <span className="text-[11px] text-[#6E495A]">Dikkat</span>
                  </div>
                </div>

                {/* Öne Çıkan Uyarı Özeti */}
                <div className="mt-3">
                  {result.warnings.length === 0 ? (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Seçili profil için uyarı tespit edilmedi.</span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {result.warnings.slice(0, 2).map((w, idx) => (
                        <div
                          key={`${slot}-w-${idx}`}
                          className="flex items-start gap-1.5 text-xs text-[#9B2242]"
                        >
                          <AlertTriangle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{w.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Ambalaj Sembolleri */}
                <ProductSymbolRow symbols={product.symbols} />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8C5C8]/70 pt-3.5">
                <Link
                  href={`/muadil?target=${product.slug}`}
                  className="text-xs font-semibold text-[#6E495A] transition-colors hover:text-[#C94A6A]"
                >
                  Muadillerini Gör
                </Link>
                <Link
                  href={`/?product=${product.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C94A6A] transition-colors hover:text-[#9B2242]"
                >
                  <span>Tam Etiket Raporu</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* Ortak Etken & Yardımcı Maddeler */}
      <section className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#3D1E2E]">
              Ortak Maddeler
            </h2>
            <p className="mt-0.5 text-xs text-[#6E495A]">
              Her iki ürünün formülünde de aynı anda yer alan bileşenler
            </p>
          </div>
          <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-3 py-1 font-mono text-xs font-semibold text-[#3D1E2E]">
            {diffBreakdown.shared.length} Ortak Bileşen
          </span>
        </div>

        <div className="mt-4">
          {diffBreakdown.shared.length === 0 ? (
            <p className="text-sm text-[#6E495A]">
              Bu iki ürün arasında ortak bir bileşen bulunmadı.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {diffBreakdown.shared.map((item) => {
                const ing = item.ingredient;
                const isBeneficial = item.group === "beneficial";
                return (
                  <div
                    key={`shared-${item.raw}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E8C5C8]/70 bg-[#FAF5F2] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      {ing ? (
                        <Link
                          href={`/icerik/${ing.slug}`}
                          className="block truncate text-xs font-semibold text-[#3D1E2E] hover:text-[#C94A6A] hover:underline sm:text-sm"
                        >
                          {ing.trName}
                        </Link>
                      ) : (
                        <span className="block truncate text-xs font-semibold text-[#3D1E2E] sm:text-sm">
                          {item.raw}
                        </span>
                      )}
                      <span className="block font-mono text-[11px] text-[#6E495A]">
                        INCI: {ing ? ing.inci : item.raw}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        isBeneficial
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-[#E8C5C8] bg-[#FFFFFF] text-[#6E495A]"
                      }`}
                    >
                      {ing ? ing.category : "Yardımcı"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Sadece 1. Üründe Olanlar vs Sadece 2. Üründe Olanlar */}
      <section
        aria-label="Farklı bileşenler karşılaştırması"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <div className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E8C5C8]/70 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C94A6A]">
                Sadece 1. Üründe Olanlar
              </span>
              <h3 className="font-serif text-lg font-bold text-[#3D1E2E]">
                {productA.brand} Farkı
              </h3>
            </div>
            <span className="rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#3D1E2E]">
              {diffBreakdown.onlyA.length}
            </span>
          </div>

          {renderIngredientPillList(
            diffBreakdown.onlyA,
            "1. ürüne özgü ayrışan bileşen yok."
          )}
        </div>

        <div className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E8C5C8]/70 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C94A6A]">
                Sadece 2. Üründe Olanlar
              </span>
              <h3 className="font-serif text-lg font-bold text-[#3D1E2E]">
                {productB.brand} Farkı
              </h3>
            </div>
            <span className="rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#3D1E2E]">
              {diffBreakdown.onlyB.length}
            </span>
          </div>

          {renderIngredientPillList(
            diffBreakdown.onlyB,
            "2. ürüne özgü ayrışan bileşen yok."
          )}
        </div>
      </section>
    </div>
  );
}
