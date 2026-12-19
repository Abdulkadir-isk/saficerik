"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeftRight, ArrowRight, ArrowUpRight } from "lucide-react";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import { parseInci } from "@/lib/parser";
import { getScoreTone } from "@/lib/scoreTone";
import { scoreIngredients } from "@/lib/scorer";
import {
  getStoredBlacklist,
  getStoredPreferences,
  subscribeBlacklist,
  subscribePreferences,
  updateStoredPreferences,
} from "@/lib/storage";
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
    label: "CeraVe vs Bioderma",
    slugA: "cerave-nemlendirici-krem",
    slugB: "bioderma-atoderm-cream-ultra",
  },
  {
    id: "jel-karsilastirma",
    label: "Sensibio vs Isana",
    slugA: "bioderma-sensibio-foaming-gel",
    slugB: "isana-med-ultra-sensitiv-yuz-yikama-jeli",
  },
  {
    id: "spf-karsilastirma",
    label: "Anthelios vs CeraVe SPF",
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

  return products.find((p) => p.slug !== firstProduct.slug) ?? firstProduct;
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
    const syncBlacklist = () => setBlacklist(getStoredBlacklist());
    const syncPrefs = () => {
      const prefs = getStoredPreferences();
      setProfile(prefs.profile);
      setFragranceFree(prefs.fragranceFree);
    };

    syncBlacklist();
    syncPrefs();

    const unsubBlacklist = subscribeBlacklist(syncBlacklist);
    const unsubPrefs = subscribePreferences(syncPrefs);

    return () => {
      unsubBlacklist();
      unsubPrefs();
    };
  }, []);

  const handleProfileChange = (nextProfile: SkinProfile) => {
    setProfile(nextProfile);
    updateStoredPreferences({ profile: nextProfile });
  };

  const handleFragranceFreeToggle = () => {
    setFragranceFree((prev) => {
      const next = !prev;
      updateStoredPreferences({ fragranceFree: next });
      return next;
    });
  };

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

    const groupRank = { beneficial: 0, caution: 1, base: 2 };
    shared.sort((x, y) => groupRank[x.group] - groupRank[y.group]);
    onlyA.sort((x, y) => groupRank[x.group] - groupRank[y.group]);
    onlyB.sort((x, y) => groupRank[x.group] - groupRank[y.group]);

    return { shared, onlyA, onlyB };
  }, [resultA, resultB]);

  const winnerSummary = useMemo(() => {
    if (!resultA.isReliable || !resultB.isReliable) {
      return {
        winner: "tie" as const,
        pointGap: null as number | null,
        badgeLabel: "Güvenilir Değil",
        badgeTone: "bg-linen text-stone",
        headline: "Karşılaştırma için güvenilir skor üretilemedi",
        detail:
          "Ürünlerden en az birinde sözlük eşleşmesi %50'nin altında kaldığı veya ilk 5 ANA bileşenden biri tanımlanamadığı için sayısal puan karşılaştırması gizlendi.",
      };
    }

    const diff = resultA.score - resultB.score;
    const fragA = resultA.items.some((i) => i.ingredient?.fragrance);
    const fragB = resultB.items.some((i) => i.ingredient?.fragrance);
    const alcA = resultA.items.some((i) => i.ingredient?.dryingAlcohol);
    const alcB = resultB.items.some((i) => i.ingredient?.dryingAlcohol);

    if (diff === 0) {
      let tieReason = `İki ürün ${diffBreakdown.shared.length} ortak bileşen paylaşıyor; doku ve konsantrasyon sırasına göre tercih yapabilirsiniz.`;
      if (fragA !== fragB) {
        tieReason = fragA
          ? `Toplam skorlar eşit olsa da ${productB.brand} parfümsüz formülüyle hassasiyet riskini azaltıyor.`
          : `Toplam skorlar eşit olsa da ${productA.brand} parfümsüz formülüyle hassasiyet riskini azaltıyor.`;
      } else if (alcA !== alcB) {
        tieReason = alcA
          ? `Toplam skorlar eşit olsa da ${productB.brand} kurutucu uçucu alkol içermemesiyle öne çıkıyor.`
          : `Toplam skorlar eşit olsa da ${productA.brand} kurutucu uçucu alkol içermemesiyle öne çıkıyor.`;
      }

      return {
        winner: "tie" as const,
        pointGap: 0,
        badgeLabel: "Eşit Skor",
        badgeTone: "bg-linen text-ink",
        headline: `${SKIN_PROFILE_LABELS[profile]} profilinde iki ürün eşit (${resultA.score}/100)`,
        detail: tieReason,
      };
    }

    const winnerIsA = diff > 0;
    const winnerProduct = winnerIsA ? productA : productB;
    const loserProduct = winnerIsA ? productB : productA;
    const winnerResult = winnerIsA ? resultA : resultB;
    const loserResult = winnerIsA ? resultB : resultA;
    const winnerHasFrag = winnerIsA ? fragA : fragB;
    const loserHasFrag = winnerIsA ? fragB : fragA;
    const winnerHasAlc = winnerIsA ? alcA : alcB;
    const loserHasAlc = winnerIsA ? alcB : alcA;
    const pointGap = Math.abs(diff);

    const winnerBlacklist = winnerResult.warnings.filter((w) => w.isBlacklist).length;
    const loserBlacklist = loserResult.warnings.filter((w) => w.isBlacklist).length;
    const winnerPregUnsafe = winnerResult.items.filter(
      (i) => i.ingredient && !i.ingredient.pregnancySafe
    ).length;
    const loserPregUnsafe = loserResult.items.filter(
      (i) => i.ingredient && !i.ingredient.pregnancySafe
    ).length;
    const winnerComedoHigh = winnerResult.items.filter(
      (i) => i.ingredient && i.ingredient.comedogenic >= 4
    ).length;
    const loserComedoHigh = loserResult.items.filter(
      (i) => i.ingredient && i.ingredient.comedogenic >= 4
    ).length;
    const winnerHighWarnings = winnerResult.warnings.filter(
      (w) => w.severity === "high"
    ).length;
    const loserHighWarnings = loserResult.warnings.filter(
      (w) => w.severity === "high"
    ).length;

    let reason: string;
    if (winnerBlacklist < loserBlacklist) {
      reason =
        winnerBlacklist === 0
          ? `Kişisel kara listenizdeki bileşenleri içermemesi sayesinde ${loserProduct.brand} ürününün önüne geçiyor.`
          : `Kişisel kara listenizdeki kurallarla ${loserBlacklist - winnerBlacklist} adet daha az çakışma içeriyor.`;
    } else if (profile === "pregnant" && winnerPregUnsafe < loserPregUnsafe) {
      reason =
        winnerPregUnsafe === 0
          ? "Hamilelik/emzirmede dikkat gerektiren bileşen içermemesi farkı oluşturuyor."
          : `Hamilelik/emzirmede dikkat gerektiren ${loserPregUnsafe - winnerPregUnsafe} adet daha az bileşen barındırıyor.`;
    } else if (!winnerHasFrag && loserHasFrag) {
      reason = `Parfümsüz formülüyle ${loserProduct.brand} ürününe kıyasla daha düşük hassasiyet riski sunuyor.`;
    } else if (!winnerHasAlc && loserHasAlc) {
      reason = "Kurutucu uçucu alkol içermemesi sayesinde cilt bariyerini daha nazik koruyor.";
    } else if (
      (profile === "oily" || profile === "combo") &&
      winnerComedoHigh < loserComedoHigh
    ) {
      reason = `Gözenek tıkama potansiyeli yüksek ${loserComedoHigh - winnerComedoHigh} adet daha az bileşen içeriyor.`;
    } else if (winnerResult.counts.caution < loserResult.counts.caution) {
      reason = `Seçili profilde ${loserResult.counts.caution - winnerResult.counts.caution} adet daha az dikkat gerektiren bileşen barındırıyor.`;
    } else if (winnerResult.counts.beneficial > loserResult.counts.beneficial) {
      reason = `Formülünde ${winnerResult.counts.beneficial - loserResult.counts.beneficial} adet daha fazla faydalı bileşen yer alıyor.`;
    } else if (winnerHighWarnings < loserHighWarnings) {
      reason = `Seçili profilde ${loserHighWarnings - winnerHighWarnings} adet daha az yüksek dikkat uyarısı üretiyor.`;
    } else {
      reason =
        "İlk 5 ANA bileşen ağırlığı ve risk dengesi açısından seçili profile daha uyumlu görünüyor.";
    }

    return {
      winner: winnerIsA ? ("A" as const) : ("B" as const),
      pointGap,
      badgeLabel: `+${pointGap} puan önde`,
      badgeTone: "bg-safe-wash text-safe",
      headline: `${winnerProduct.brand} — ${winnerProduct.name} (+${pointGap} puan)`,
      detail: reason,
    };
  }, [
    productA,
    productB,
    resultA,
    resultB,
    profile,
    diffBreakdown.shared.length,
  ]);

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

  const renderMonographRows = (
    list: ScoredIngredientItem[],
    emptyText: string
  ) => {
    if (list.length === 0) {
      return <p className="py-4 text-xs text-stone">{emptyText}</p>;
    }

    return (
      <ul className="divide-y divide-hairline border-b border-t border-hairline">
        {list.map((item) => {
          const ing = item.ingredient;
          const dotClass =
            item.group === "beneficial"
              ? "bg-safe"
              : item.group === "caution"
                ? "bg-caution"
                : "bg-[#B8B2A6]";

          const statusTextClass =
            item.group === "beneficial"
              ? "text-safe"
              : item.group === "caution"
                ? "text-caution"
                : "text-stone";

          const statusLabel =
            item.group === "beneficial"
              ? "Faydalı"
              : item.group === "caution"
                ? "Dikkat"
                : "Baz";

          return (
            <li
              key={`${item.position}-${item.raw}`}
              className="flex flex-wrap items-start justify-between gap-2 py-3.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {ing ? (
                    <Link
                      href={`/icerik/${ing.slug}`}
                      className="group inline-flex items-baseline gap-1 text-sm font-semibold text-ink transition-colors hover:text-botanical"
                    >
                      <span className="break-words underline-offset-4 group-hover:underline">
                        {ing.trName}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-3 w-3 shrink-0 translate-y-0.5 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0 group-hover:text-botanical"
                      />
                    </Link>
                  ) : (
                    <span className="break-words text-sm font-semibold text-ink">
                      {item.raw}
                    </span>
                  )}

                  {item.isCore && (
                    <span className="rounded-full bg-terracotta-wash px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-terracotta-ink">
                      ANA
                    </span>
                  )}
                </div>

                <span className="mt-0.5 block break-words font-mono text-xs text-stone">
                  INCI: {ing ? ing.inci : item.raw}
                </span>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${statusTextClass}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${dotClass}`}
                />
                <span>{statusLabel}</span>
              </span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* 1. Editöryal Başlık Şeridi */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-botanical">
          Yan Yana Formül Karşılaştırma
        </span>

        <div className="mt-2.5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              İki Ürünü Kıyasla
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
              Kararsız kaldığınız iki formülün cilt profilinize göre uyum
              skorlarını, ortak etken maddelerini ve ayrışan bileşenlerini tek
              monografide karşılaştırın.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs lg:gap-x-3 lg:gap-y-1.5">
            <span className="font-medium text-stone">Hızlı kıyasla:</span>
            {POPULAR_COMPARISONS.map((preset) => {
              const active =
                (slugA === preset.slugA && slugB === preset.slugB) ||
                (slugA === preset.slugB && slugB === preset.slugA);

              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSlugA(preset.slugA);
                    setSlugB(preset.slugB);
                  }}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center px-1.5 underline-offset-4 transition-colors hover:underline lg:min-h-0 lg:min-w-0 lg:px-0 ${
                    active
                      ? "font-semibold text-botanical underline"
                      : "font-medium text-ink hover:text-botanical"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 2. Keten Seçim Masası: Cilt Profili + 2 Ürün Seçici */}
      <section
        aria-label="Kıyaslama seçimleri"
        className="mt-8 rounded-2xl bg-linen/80 p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-5 lg:flex-row lg:items-center">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
              Cilt Profili
            </span>
            <div
              role="radiogroup"
              onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
              aria-label="Cilt profili seçimi"
              className="mt-2.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-1.5"
            >
              {PROFILE_ORDER.map((key) => {
                const selected = profile === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleProfileChange(key)}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 py-2 text-center text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                      selected
                        ? "bg-botanical font-semibold text-surface"
                        : "bg-surface/80 font-medium text-ink hover:bg-surface"
                    }`}
                  >
                    {SKIN_PROFILE_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={fragranceFree}
            onClick={handleFragranceFreeToggle}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2.5 self-start rounded-xl py-1.5 text-left lg:min-h-0 lg:min-w-0 lg:self-auto lg:py-0"
          >
            <span className="text-xs font-medium text-ink">
              Parfümsüz Tercihi
            </span>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                fragranceFree ? "bg-botanical" : "bg-hairline"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-surface shadow-sm transition-transform ${
                  fragranceFree ? "translate-x-4" : "translate-x-1"
                }`}
              />
            </span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-11 md:items-end md:gap-4">
          <div className="min-w-0 md:col-span-5">
            <label
              htmlFor="compare-select-a"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              1. Ürün
            </label>
            <select
              id="compare-select-a"
              value={productA.slug}
              onChange={(e) => handleChangeA(e.target.value)}
              className="min-h-[44px] w-full truncate rounded-xl bg-surface px-3.5 py-2.5 text-xs font-medium text-ink sm:text-sm lg:min-h-0"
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-botanical transition-colors hover:bg-botanical-wash lg:h-10 lg:w-10"
            >
              <ArrowLeftRight
                className="h-4 w-4 rotate-90 md:rotate-0"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="min-w-0 md:col-span-5">
            <label
              htmlFor="compare-select-b"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              2. Ürün
            </label>
            <select
              id="compare-select-b"
              value={productB.slug}
              onChange={(e) => handleChangeB(e.target.value)}
              className="min-h-[44px] w-full truncate rounded-xl bg-surface px-3.5 py-2.5 text-xs font-medium text-ink sm:text-sm lg:min-h-0"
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

      {/* 3. Seçili Profilin İçin Öne Çıkan Özet Bandı */}
      <section
        aria-live="polite"
        aria-label="Seçili profilin için öne çıkan ürün özeti"
        className="mt-8 rounded-2xl border border-hairline border-l-4 border-l-botanical bg-surface px-5 py-4 sm:px-6 sm:py-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-botanical">
              Seçili Profilin İçin Öne Çıkan
            </span>
            <span className="rounded-full bg-botanical-wash px-2.5 py-0.5 text-[11px] font-medium text-botanical">
              {SKIN_PROFILE_LABELS[profile]}
            </span>
          </div>

          <span
            className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 font-mono text-xs font-semibold tabular-nums ${winnerSummary.badgeTone}`}
          >
            {winnerSummary.badgeLabel}
          </span>
        </div>

        <h2 className="mt-2 font-serif text-xl font-medium text-ink sm:text-2xl">
          {winnerSummary.headline}
        </h2>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-stone sm:text-sm">
          {winnerSummary.detail}
        </p>
      </section>

      {/* 4. Yan Yana Büyük JetBrains Mono Skor Kıyaslaması */}
      <section
        aria-label="Yan yana ürün skor kıyaslaması"
        className="mt-8 grid grid-cols-1 divide-y divide-hairline border-b border-t border-hairline py-8 md:grid-cols-2 md:divide-x md:divide-y-0"
      >
        {[
          {
            slot: "A" as const,
            label: "01 · Birinci Ürün",
            product: productA,
            result: resultA,
            isWinner: winnerSummary.winner === "A",
            spacingClass: "pb-8 md:pb-0 md:pr-8 lg:pr-10",
          },
          {
            slot: "B" as const,
            label: "02 · İkinci Ürün",
            product: productB,
            result: resultB,
            isWinner: winnerSummary.winner === "B",
            spacingClass: "pt-8 md:pt-0 md:pl-8 lg:pl-10",
          },
        ].map(({ slot, label, product, result, isWinner, spacingClass }) => {
          const tone = getScoreTone(result.score);
          const safeTotal = Math.max(result.counts.total, 1);
          const benW = (result.counts.beneficial / safeTotal) * 100;
          const baseW = (result.counts.base / safeTotal) * 100;
          const cautW = (result.counts.caution / safeTotal) * 100;

          return (
            <article
              key={slot}
              className={`flex min-w-0 flex-col justify-between ${spacingClass}`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-stone">
                    {label} · {product.category}
                  </span>
                  {isWinner && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-botanical-wash px-3 py-0.5 text-[11px] font-semibold text-botanical">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-botanical"
                      />
                      <span>Profilinize Daha Uyumlu</span>
                    </span>
                  )}
                </div>

                <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical">
                  {product.brand}
                </div>
                <h2 className="mt-1 font-serif text-2xl font-medium leading-snug text-ink">
                  {product.name}
                </h2>
                <p className="mt-1 text-xs text-stone">{product.badge}</p>

                {/* Büyük JetBrains Mono Skor (veya Güvenilir Skor Üretilemedi) */}
                {result.isReliable ? (
                  <div className="mt-5 flex flex-wrap items-baseline gap-3">
                    <div className="flex items-baseline">
                      <span
                        className={`font-mono text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl ${tone.text}`}
                      >
                        {result.score}
                      </span>
                      <span className="ml-1 font-mono text-base text-stone">
                        /100
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${tone.pill}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
                      />
                      <span>{result.verdict}</span>
                    </span>
                  </div>
                ) : (
                  <div className="mt-5 space-y-2 border-l-2 border-stone/40 py-0.5 pl-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-linen px-3 py-1 text-xs font-semibold text-ink">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-stone"
                      />
                      <span>Güvenilir skor üretilemedi</span>
                    </span>
                    {result.unmatchedIngredients.length > 0 && (
                      <p className="break-words [overflow-wrap:anywhere] font-mono text-xs leading-relaxed text-stone">
                        Eşleşmeyen:{" "}
                        {result.unmatchedIngredients
                          .map((u) => u.raw)
                          .join(", ")}
                      </p>
                    )}
                  </div>
                )}

                {/* 3 Renkli İnce Yatay Dağılım Çubuğu */}
                <div className="mt-5">
                  <div
                    role="img"
                    aria-label={`${product.brand} ${product.name} madde dağılımı: ${result.counts.beneficial} faydalı, ${result.counts.base} baz, ${result.counts.caution} dikkat`}
                    className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-linen"
                  >
                    {result.counts.beneficial > 0 && (
                      <div
                        className="h-full bg-safe transition-[width] duration-300 ease-out"
                        style={{ width: `${benW}%` }}
                      />
                    )}
                    {result.counts.base > 0 && (
                      <div
                        className="h-full bg-[#BEB8AC] transition-[width] duration-300 ease-out"
                        style={{ width: `${baseW}%` }}
                      />
                    )}
                    {result.counts.caution > 0 && (
                      <div
                        className="h-full bg-caution transition-[width] duration-300 ease-out"
                        style={{ width: `${cautW}%` }}
                      />
                    )}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-safe"
                      />
                      Faydalı{" "}
                      <strong className="font-mono font-medium text-ink">
                        {result.counts.beneficial}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#BEB8AC]"
                      />
                      Baz{" "}
                      <strong className="font-mono font-medium text-ink">
                        {result.counts.base}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-caution"
                      />
                      Dikkat{" "}
                      <strong
                        className={`font-mono font-medium ${
                          result.counts.caution > 0
                            ? "text-caution"
                            : "text-ink"
                        }`}
                      >
                        {result.counts.caution}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Öne Çıkan Uyarı Özeti (border-l-2) */}
                <div className="mt-5">
                  {result.warnings.length === 0 ? (
                    <div className="border-l-2 border-safe py-0.5 pl-3 text-xs text-stone">
                      Seçili profil için öne çıkan bir risk veya kara liste
                      uyarısı yok.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {result.warnings.slice(0, 2).map((w, idx) => (
                        <div
                          key={`${slot}-w-${idx}`}
                          className={`border-l-2 py-0.5 pl-3 text-xs font-medium ${
                            w.isBlacklist || w.severity === "high"
                              ? "border-risk text-risk"
                              : "border-caution text-caution"
                          }`}
                        >
                          {w.title}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <ProductSymbolRow symbols={product.symbols} />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                <Link
                  href={`/muadil?target=${product.slug}`}
                  aria-label={`${product.brand} ${product.name} muadillerini gör`}
                  className="inline-flex min-h-[44px] items-center text-xs font-medium text-stone underline-offset-4 transition-colors hover:text-botanical hover:underline lg:min-h-0"
                >
                  Muadillerini Gör
                </Link>
                <Link
                  href={`/?product=${product.slug}`}
                  aria-label={`${product.brand} ${product.name} etiketini çözümle`}
                  className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-botanical underline-offset-4 transition-colors hover:text-botanical-deep hover:underline lg:min-h-0"
                >
                  <span>Etiketi Çözümle</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* 5. Ortak Maddeler Listesi */}
      <section aria-label="Ortak bileşenler" className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              Ortak Bileşenler
            </h2>
            <p className="mt-1 text-xs text-stone">
              Her iki formülde aynı anda yer alan etken ve taşıyıcı maddeler
            </p>
          </div>
          <span className="font-mono text-xs font-medium text-stone">
            {diffBreakdown.shared.length} ortak madde
          </span>
        </div>

        {diffBreakdown.shared.length === 0 ? (
          <p className="border-t border-hairline py-6 text-sm text-stone">
            Bu iki ürün arasında ortak bir bileşen bulunmadı.
          </p>
        ) : (
          <div className="grid grid-cols-1 border-t border-hairline md:grid-cols-2 md:gap-x-10">
            {diffBreakdown.shared.map((item) => {
              const ing = item.ingredient;
              const isBeneficial = item.group === "beneficial";
              return (
                <div
                  key={`shared-${item.raw}`}
                  className="flex items-start justify-between gap-3 border-b border-hairline py-3.5"
                >
                  <div className="min-w-0">
                    {ing ? (
                      <Link
                        href={`/icerik/${ing.slug}`}
                        className="group inline-flex items-baseline gap-1 text-sm font-semibold text-ink transition-colors hover:text-botanical"
                      >
                        <span className="break-words underline-offset-4 group-hover:underline">
                          {ing.trName}
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 translate-y-0.5 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0 group-hover:text-botanical"
                        />
                      </Link>
                    ) : (
                      <span className="block break-words text-sm font-semibold text-ink">
                        {item.raw}
                      </span>
                    )}
                    <span className="mt-0.5 block break-words font-mono text-xs text-stone">
                      INCI: {ing ? ing.inci : item.raw}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      isBeneficial
                        ? "bg-safe-wash text-safe"
                        : "bg-linen text-stone"
                    }`}
                  >
                    {ing ? ing.category : "Yardımcı Bileşen"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. Ayrışan Maddeler Tablosu (Sadece 1. Ürün vs Sadece 2. Ürün) */}
      <section
        aria-label="Farklı bileşenler karşılaştırması"
        className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2 md:divide-x md:divide-hairline md:gap-0"
      >
        <div className="min-w-0 md:pr-8 lg:pr-10">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta-ink">
                Sadece 1. Üründe Olanlar
              </span>
              <h2 className="mt-0.5 font-serif text-xl font-medium text-ink">
                {productA.brand} Farkı
              </h2>
            </div>
            <span className="font-mono text-xs text-stone">
              {diffBreakdown.onlyA.length} madde
            </span>
          </div>

          {renderMonographRows(
            diffBreakdown.onlyA,
            "1. ürüne özgü ayrışan bileşen bulunmuyor."
          )}
        </div>

        <div className="min-w-0 md:pl-8 lg:pl-10">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta-ink">
                Sadece 2. Üründe Olanlar
              </span>
              <h2 className="mt-0.5 font-serif text-xl font-medium text-ink">
                {productB.brand} Farkı
              </h2>
            </div>
            <span className="font-mono text-xs text-stone">
              {diffBreakdown.onlyB.length} madde
            </span>
          </div>

          {renderMonographRows(
            diffBreakdown.onlyB,
            "2. ürüne özgü ayrışan bileşen bulunmuyor."
          )}
        </div>
      </section>
    </div>
  );
}
