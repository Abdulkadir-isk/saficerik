import type { ScoredIngredientItem, ScoreResult } from "@/lib/types";
import { THEME_CHART_COLORS } from "@/lib/theme";

export interface RingSlice {
  id: string;
  label: string;
  inci?: string;
  slug?: string;
  color: string;
  shareWeight: number;
  pct?: number;
  isCore?: boolean;
  isOther?: boolean;
  otherCount?: number;
  position?: number;
}

export const SHOWCASE_SLICES: RingSlice[] = [
  {
    id: "niacinamide",
    slug: "niacinamide",
    label: "Niasinamid",
    inci: "Niacinamide",
    color: THEME_CHART_COLORS.showcase.primary,
    shareWeight: 30,
    isCore: true,
  },
  {
    id: "panthenol",
    slug: "panthenol",
    label: "Pantenol (B5)",
    inci: "Panthenol",
    color: THEME_CHART_COLORS.showcase.secondary,
    shareWeight: 26,
  },
  {
    id: "sodium-hyaluronate",
    slug: "sodium-hyaluronate",
    label: "Hyaluronik Asit",
    inci: "Sodium Hyaluronate",
    color: THEME_CHART_COLORS.showcase.accent,
    shareWeight: 24,
  },
  {
    id: "tocopherol",
    slug: "tocopherol",
    label: "E Vitamini",
    inci: "Tocopherol",
    color: THEME_CHART_COLORS.showcase.neutral,
    shareWeight: 20,
  },
];

const ACTIVE_BRAND_PALETTE = THEME_CHART_COLORS.activeBrandPalette;
const CAUTION_PALETTE = THEME_CHART_COLORS.cautionPalette;
const RISK_COLOR = THEME_CHART_COLORS.riskColor;
const OTHER_SLICE_COLOR = THEME_CHART_COLORS.otherSlice;

function getShortTurkishName(trName: string): string {
  return trName.split("(")[0]?.trim() || trName.trim();
}

function getInciPositionWeight(position: number): number {
  return Math.pow(0.72, Math.max(0, position - 1));
}

/**
 * En Büyük Kalan (Hamilton) yöntemiyle sıfır-dışı her dilimi >= %1 tutarak
 * toplamı tam %100 olan tam sayı yüzdeler üretir.
 */
function normalizePercentagesTo100(weights: number[]): number[] {
  const count = weights.length;
  if (count === 0) return [];
  if (count === 1) return [100];

  const total = weights.reduce((acc, w) => acc + w, 0);
  if (total <= 0) {
    const base = Math.floor(100 / count);
    const out = Array(count).fill(base);
    let rem = 100 - base * count;
    for (let i = 0; rem > 0; i += 1, rem -= 1) {
      out[i] += 1;
    }
    return out;
  }

  const exact = weights.map((w) => (w / total) * 100);
  const rounded = exact.map((val) => Math.max(1, Math.floor(val)));
  let sum = rounded.reduce((acc, v) => acc + v, 0);

  if (sum < 100) {
    const order = exact
      .map((val, idx) => ({ idx, frac: val - Math.floor(val) }))
      .sort((a, b) => b.frac - a.frac);
    let cursor = 0;
    while (sum < 100 && order.length > 0) {
      rounded[order[cursor % order.length].idx] += 1;
      sum += 1;
      cursor += 1;
    }
  } else if (sum > 100) {
    while (sum > 100) {
      let maxIdx = 0;
      for (let i = 1; i < rounded.length; i += 1) {
        if (rounded[i] > rounded[maxIdx]) maxIdx = i;
      }
      if (rounded[maxIdx] <= 1) break;
      rounded[maxIdx] -= 1;
      sum -= 1;
    }
  }

  return rounded;
}

export interface ComputedAnalysisRing {
  ingredientSlices: RingSlice[];
  otherSlice: RingSlice | null;
  allSlices: RingSlice[];
  showPercentages: boolean;
}

export function buildAnalysisRingData(result: ScoreResult): ComputedAnalysisRing {
  const allItems = result.items;
  if (allItems.length === 0) {
    return {
      ingredientSlices: [],
      otherSlice: null,
      allSlices: [],
      showPercentages: false,
    };
  }

  // Benzersiz eşleşen maddeler (ilk/en yüksek konsantrasyon sırasıyla)
  const seenSlugs = new Set<string>();
  const uniqueMatched: ScoredIngredientItem[] = [];
  for (const item of allItems) {
    if (
      item.matched &&
      item.ingredient &&
      !seenSlugs.has(item.ingredient.slug)
    ) {
      seenSlugs.add(item.ingredient.slug);
      uniqueMatched.push(item);
    }
  }

  // F1 güvenilirlik uyarısı aktifse veya < 3 eşleşme varsa tahmini yüzde gösterme
  const showPercentages = result.isReliable && uniqueMatched.length >= 3;

  if (uniqueMatched.length === 0) {
    const otherSlice: RingSlice = {
      id: "other",
      label: `Diğer (${allItems.length} madde)`,
      color: OTHER_SLICE_COLOR,
      shareWeight: 100,
      isOther: true,
      otherCount: allItems.length,
    };
    return {
      ingredientSlices: [],
      otherSlice,
      allSlices: [otherSlice],
      showPercentages: false,
    };
  }

  // Aktif / etken veya dikkat çeken bileşenlere öncelik ver (yalnızca su/baz yerine)
  const priorityStandoutCore = uniqueMatched.filter(
    (item) =>
      item.isCore && (item.group === "beneficial" || item.group === "caution")
  );
  const priorityStandoutRest = uniqueMatched.filter(
    (item) =>
      !item.isCore && (item.group === "beneficial" || item.group === "caution")
  );
  const priorityCoreBaseNoAqua = uniqueMatched.filter(
    (item) =>
      item.isCore &&
      item.group === "base" &&
      item.ingredient?.slug !== "aqua"
  );
  const priorityFallback = uniqueMatched;

  const selected: ScoredIngredientItem[] = [];
  const selectedPositions = new Set<number>();

  const pickFrom = (pool: ScoredIngredientItem[]) => {
    for (const item of pool) {
      if (selected.length >= 4) break;
      if (selectedPositions.has(item.position)) continue;
      selected.push(item);
      selectedPositions.add(item.position);
    }
  };

  pickFrom(priorityStandoutCore);
  pickFrom(priorityStandoutRest);
  pickFrom(priorityCoreBaseNoAqua);
  pickFrom(priorityFallback);

  // Resmi INCI sırasına göre artan sırala
  selected.sort((a, b) => a.position - b.position);

  const remainingItems = allItems.filter(
    (item) => !selectedPositions.has(item.position)
  );
  const otherCount = remainingItems.length;

  const rawWeights: number[] = selected.map((item) =>
    getInciPositionWeight(item.position)
  );
  if (otherCount > 0) {
    rawWeights.push(
      remainingItems.reduce(
        (sum, item) => sum + getInciPositionWeight(item.position),
        0
      )
    );
  }

  const percentages = showPercentages
    ? normalizePercentagesTo100(rawWeights)
    : [];

  let safeColorIdx = 0;
  let cautionColorIdx = 0;

  const ingredientSlices: RingSlice[] = selected.map((item, idx) => {
    const ing = item.ingredient!;
    let color: string;
    if (item.blacklisted || item.effectiveRisk === "high") {
      color = RISK_COLOR;
    } else if (item.effectiveRisk === "med" || item.group === "caution") {
      color = CAUTION_PALETTE[cautionColorIdx % CAUTION_PALETTE.length];
      cautionColorIdx += 1;
    } else {
      color =
        ACTIVE_BRAND_PALETTE[safeColorIdx % ACTIVE_BRAND_PALETTE.length];
      safeColorIdx += 1;
    }

    return {
      id: ing.slug,
      slug: ing.slug,
      label: getShortTurkishName(ing.trName),
      inci: ing.inci,
      color,
      shareWeight: showPercentages ? percentages[idx] : 1,
      pct: showPercentages ? percentages[idx] : undefined,
      isCore: item.isCore,
      position: item.position,
    };
  });

  const otherSlice: RingSlice | null =
    otherCount > 0
      ? {
          id: "other",
          label: `Diğer (${otherCount} madde)`,
          color: OTHER_SLICE_COLOR,
          shareWeight: showPercentages ? percentages[selected.length] : 1,
          pct: showPercentages ? percentages[selected.length] : undefined,
          isOther: true,
          otherCount,
        }
      : null;

  const allSlices = otherSlice
    ? [...ingredientSlices, otherSlice]
    : ingredientSlices;

  return {
    ingredientSlices,
    otherSlice,
    allSlices,
    showPercentages,
  };
}
