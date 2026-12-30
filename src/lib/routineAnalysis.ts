import { normalizeInciKey } from "./normalize";
import type {
  ClashRule,
  ClashStatus,
  RoutineActiveName,
  RoutineProductOption,
} from "./types";

export const MAX_ROUTINE_PRODUCTS = 6;

const STRONG_DUPLICATE_ACTIVES = new Set<RoutineActiveName>([
  "Retinol",
  "AHA",
  "BHA",
  "Saf C Vitamini",
  "Benzoil Peroksit",
]);

const GENTLE_ANYTIME_ACTIVES = new Set<RoutineActiveName>([
  "Niacinamide",
  "Hyaluronik Asit",
]);

export interface CrossProductInteraction {
  id: string;
  productA: RoutineProductOption;
  activeA: RoutineActiveName;
  productB: RoutineProductOption;
  activeB: RoutineActiveName;
  status: ClashStatus;
  title: string;
  description: string;
  tip: string;
  isDuplicateActive?: boolean;
}

export interface SameProductFormulation {
  id: string;
  product: RoutineProductOption;
  activeA: RoutineActiveName;
  activeB: RoutineActiveName;
  status: Extract<ClashStatus, "danger" | "warn">;
  title: string;
}

export interface AlternatingEveningSlot {
  label: string;
  products: RoutineProductOption[];
}

export interface RoutineDistributionPlan {
  strategyLabel: string;
  morning: RoutineProductOption[];
  evening: RoutineProductOption[];
  alternatingEvenings: AlternatingEveningSlot[];
  bothTimes: RoutineProductOption[];
  hasMorningConflict: boolean;
}

export interface ProductRoutineAnalysis {
  interactions: CrossProductInteraction[];
  dangerCount: number;
  warnCount: number;
  safeCount: number;
  sameProductFormulations: SameProductFormulation[];
  schedule: RoutineDistributionPlan;
}

export function makeActivePairKey(a: string, b: string): string {
  return [normalizeInciKey(a), normalizeInciKey(b)].sort().join("::");
}

export function buildClashRuleMap(
  rules: readonly ClashRule[]
): Map<string, ClashRule> {
  const map = new Map<string, ClashRule>();
  for (const rule of rules) {
    map.set(makeActivePairKey(rule.pair[0], rule.pair[1]), rule);
  }
  return map;
}

function getDuplicateActiveWarning(active: RoutineActiveName): {
  title: string;
  description: string;
  tip: string;
} {
  return {
    title: `İki Farklı Üründe Aynı Güçlü Aktif (${active})`,
    description: `Seçtiğiniz iki ayrı ürün de ${active} içeriyor. Aynı rutinde üst üste uygulamak kümülatif aktif yükünü artırarak kuruluk, kızarıklık veya bariyer hassasiyeti yaratabilir.`,
    tip: `Aynı rutinde iki ${active} ürününü üst üste sürmek yerine farklı günlerde dönüşümlü kullanın veya birini rutinden çıkarın.`,
  };
}

function isSunscreenProduct(product: RoutineProductOption): boolean {
  const cat = normalizeInciKey(product.category);
  const name = normalizeInciKey(product.name);
  return cat.includes("gunes") || name.includes("spf");
}

function hasOnlyGentleOrNoActives(product: RoutineProductOption): boolean {
  return product.actives.every((active) => GENTLE_ANYTIME_ACTIVES.has(active));
}

function productsHaveConflict(
  a: RoutineProductOption,
  b: RoutineProductOption,
  ruleMap: Map<string, ClashRule>
): boolean {
  for (const activeA of a.actives) {
    for (const activeB of b.actives) {
      if (activeA === activeB) {
        if (STRONG_DUPLICATE_ACTIVES.has(activeA)) {
          return true;
        }
        continue;
      }
      const rule = ruleMap.get(makeActivePairKey(activeA, activeB));
      if (rule && (rule.status === "danger" || rule.status === "warn")) {
        return true;
      }
    }
  }
  return false;
}

function conflictsWithGroup(
  candidate: RoutineProductOption,
  group: readonly RoutineProductOption[],
  ruleMap: Map<string, ClashRule>
): boolean {
  return group.some((existing) =>
    productsHaveConflict(candidate, existing, ruleMap)
  );
}

function buildSchedule(
  products: readonly RoutineProductOption[],
  ruleMap: Map<string, ClashRule>,
  dangerCount: number,
  warnCount: number
): RoutineDistributionPlan {
  const morning: RoutineProductOption[] = [];
  const eveningPool: RoutineProductOption[] = [];
  const bothTimes: RoutineProductOption[] = [];
  const flexible: RoutineProductOption[] = [];

  // 1. Kesin zaman eğilimi olan ürünleri yerleştir
  for (const product of products) {
    if (isSunscreenProduct(product)) {
      morning.push(product);
      continue;
    }

    if (hasOnlyGentleOrNoActives(product)) {
      bothTimes.push(product);
      continue;
    }

    const set = new Set<RoutineActiveName>(product.actives);
    if (set.has("Retinol") || set.has("AHA")) {
      eveningPool.push(product);
    } else if (set.has("Saf C Vitamini")) {
      morning.push(product);
    } else {
      flexible.push(product);
    }
  }

  // 2. BHA, Benzoil Peroksit ve Peptitler gibi esnek aktifleri çakışmasız slota ata
  for (const product of flexible) {
    const set = new Set<RoutineActiveName>(product.actives);
    const morningConflicts = conflictsWithGroup(product, morning, ruleMap);
    const eveningConflicts = conflictsWithGroup(product, eveningPool, ruleMap);

    if (set.has("Peptitler")) {
      // Peptitler C vitamini yoksa sabah, varsa ve akşamda AHA/BHA yoksa (Retinolle uyumlu!) akşam uygundur
      if (!morningConflicts) {
        morning.push(product);
      } else if (!eveningConflicts) {
        eveningPool.push(product);
      } else {
        eveningPool.push(product);
      }
    } else if (set.has("BHA")) {
      // BHA akşam boşsa akşam, akşamda Retinol/AHA varsa sabah (çakışmasızsa)
      if (!eveningConflicts) {
        eveningPool.push(product);
      } else if (!morningConflicts) {
        morning.push(product);
      } else {
        eveningPool.push(product);
      }
    } else if (set.has("Benzoil Peroksit")) {
      if (!morningConflicts) {
        morning.push(product);
      } else if (!eveningConflicts) {
        eveningPool.push(product);
      } else {
        eveningPool.push(product);
      }
    } else {
      bothTimes.push(product);
    }
  }

  // 3. Akşam havuzundaki ürünleri çakışmasız gecelere böl (Skin Cycling)
  const nightBuckets: RoutineProductOption[][] = [];
  for (const product of eveningPool) {
    let placed = false;
    for (const bucket of nightBuckets) {
      if (!conflictsWithGroup(product, bucket, ruleMap)) {
        bucket.push(product);
        placed = true;
        break;
      }
    }
    if (!placed) {
      nightBuckets.push([product]);
    }
  }

  // Sabah grubunda aynı gün çakışan (ör. iki ayrı Saf C Vitamini) ürün var mı?
  let hasMorningConflict = false;
  for (let i = 0; i < morning.length; i += 1) {
    for (let j = i + 1; j < morning.length; j += 1) {
      if (productsHaveConflict(morning[i], morning[j], ruleMap)) {
        hasMorningConflict = true;
        break;
      }
    }
    if (hasMorningConflict) break;
  }

  const alternatingEvenings: AlternatingEveningSlot[] =
    nightBuckets.length > 1
      ? nightBuckets.map((bucket, idx) => ({
          label: `${idx + 1}. Gece`,
          products: bucket,
        }))
      : [];

  const evening = nightBuckets.length === 1 ? nightBuckets[0] : [];

  let strategyLabel = "Aynı Rutinde Uyumlu";
  if (alternatingEvenings.length > 0 && morning.length > 0) {
    strategyLabel = "Sabah / Akşam + Dönüşümlü Gece";
  } else if (alternatingEvenings.length > 0) {
    strategyLabel = "Dönüşümlü Akşam Planı";
  } else if (dangerCount > 0 || warnCount > 0) {
    strategyLabel = "Sabah / Akşam Ayrımı";
  }

  return {
    strategyLabel,
    morning,
    evening,
    alternatingEvenings,
    bothTimes,
    hasMorningConflict,
  };
}

const STATUS_SORT_ORDER: Record<ClashStatus, number> = {
  danger: 0,
  warn: 1,
  safe: 2,
};

/**
 * Seçili katalog ürünleri arasındaki ürünler-arası çakışmaları, aynı ürün
 * içinde birlikte formüle edilmiş aktif ikililerini ve uygulanabilir sabah/akşam
 * dağıtım özetini üretir.
 */
export function analyzeProductRoutine(
  selectedProducts: readonly RoutineProductOption[],
  rules: readonly ClashRule[]
): ProductRoutineAnalysis {
  const ruleMap = buildClashRuleMap(rules);
  const interactions: CrossProductInteraction[] = [];
  const seenCrossKeys = new Set<string>();

  // 1. İki FARKLI ürün arasındaki etkileşimler
  for (let i = 0; i < selectedProducts.length; i += 1) {
    const productA = selectedProducts[i];
    for (let j = i + 1; j < selectedProducts.length; j += 1) {
      const productB = selectedProducts[j];
      const prodPairKey = [productA.slug, productB.slug].sort().join("<>");

      for (const activeA of productA.actives) {
        for (const activeB of productB.actives) {
          if (activeA === activeB) {
            if (!STRONG_DUPLICATE_ACTIVES.has(activeA)) continue;

            const dedupeKey = `${prodPairKey}::dup::${activeA}`;
            if (seenCrossKeys.has(dedupeKey)) continue;
            seenCrossKeys.add(dedupeKey);

            const dup = getDuplicateActiveWarning(activeA);
            interactions.push({
              id: dedupeKey,
              productA,
              activeA,
              productB,
              activeB,
              status: "warn",
              title: dup.title,
              description: dup.description,
              tip: dup.tip,
              isDuplicateActive: true,
            });
            continue;
          }

          const activePairKey = makeActivePairKey(activeA, activeB);
          const dedupeKey = `${prodPairKey}::${activePairKey}`;
          if (seenCrossKeys.has(dedupeKey)) continue;

          const rule = ruleMap.get(activePairKey);
          if (!rule) continue;

          seenCrossKeys.add(dedupeKey);
          interactions.push({
            id: dedupeKey,
            productA,
            activeA,
            productB,
            activeB,
            status: rule.status,
            title: rule.title,
            description: rule.description,
            tip: rule.tip,
          });
        }
      }
    }
  }

  interactions.sort(
    (a, b) => STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status]
  );

  // 2. Aynı ürün içinde birlikte formüle edilmiş ikililer (ürünler-arası çakışma değildir)
  const sameProductFormulations: SameProductFormulation[] = [];
  for (const product of selectedProducts) {
    if (product.actives.length < 2) continue;
    for (let i = 0; i < product.actives.length; i += 1) {
      for (let j = i + 1; j < product.actives.length; j += 1) {
        const activeA = product.actives[i];
        const activeB = product.actives[j];
        const rule = ruleMap.get(makeActivePairKey(activeA, activeB));
        if (rule && (rule.status === "danger" || rule.status === "warn")) {
          sameProductFormulations.push({
            id: `${product.slug}::${activeA}::${activeB}`,
            product,
            activeA,
            activeB,
            status: rule.status,
            title: rule.title,
          });
        }
      }
    }
  }

  let dangerCount = 0;
  let warnCount = 0;
  let safeCount = 0;
  for (const item of interactions) {
    if (item.status === "danger") dangerCount += 1;
    else if (item.status === "warn") warnCount += 1;
    else safeCount += 1;
  }

  const schedule = buildSchedule(
    selectedProducts,
    ruleMap,
    dangerCount,
    warnCount
  );

  return {
    interactions,
    dangerCount,
    warnCount,
    safeCount,
    sameProductFormulations,
    schedule,
  };
}
