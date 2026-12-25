import { getParsedProductInci } from "./catalog";
import { getAllProducts, getProductBySlug } from "./data";
import { parseInci } from "./parser";
import { scoreIngredients } from "./scorer";
import type {
  BlacklistEntry,
  Ingredient,
  ParsedIngredientItem,
  Product,
  SkinProfile,
} from "./types";

/**
 * Benzerlik hesabında hariç tutulacak evrensel baz çözücüler, pH düzenleyiciler ve şelatlayıcılar.
 */
export const IGNORED_BASE_SLUGS = new Set([
  "aqua",
  "glycerin",
  "citric-acid",
  "sodium-hydroxide",
  "sodium-citrate",
  "disodium-edta",
]);

const HIGH_VALUE_CATEGORIES = new Set([
  "Aktif Bileşen",
  "UV Filtresi",
  "Bariyer Onarıcı",
  "Eksfoliyan",
  "Antioksidan",
  "Yatıştırıcı",
  "Nemlendirici",
]);

const MEDIUM_VALUE_CATEGORIES = new Set(["Yüzey Aktif", "Yumuşatıcı"]);

/** Güçlü içerik örtüşmesi eşiği (%) */
export const SIMILARITY_STRONG = 40;

/** Zayıf eşleşme ayrım eşiği (%) — bu değerin altındakiler ayrı soluk bölümde gösterilir */
export const SIMILARITY_WEAK = 20;

export interface DupeMatch {
  product: Product;
  /** 0–98 arası saf ağırlıklı Jaccard içerik benzerlik yüzdesi (kategori bonusu hariç) */
  similarity: number;
  /** Aynı kategori sıralama bonusunun uygulanıp uygulanmadığı */
  categoryBonusApplied: boolean;
  /** Seçilen cilt profili, parfümsüz tercihi ve kara listeye göre muadilin uyum skoru */
  compatibilityScore: number;
  /** Muadilin uyum skoru güvenilir biçimde üretilebildi mi? */
  isScoreReliable: boolean;
  /** Muadilde tespit edilen kişisel kara liste eşleşme etiketleri */
  blacklistMatches: string[];
  /** Ortak aktif ve fonksiyonel bileşenler */
  sharedActives: Ingredient[];
  /** Ortak yardımcı maddeler */
  sharedBaseCount: number;
  /** Kullanıcı dostu Türkçe fark özetleri (ör. parfüm, alkol, ekstra aktifler) */
  differences: string[];
}

export interface FindDupesOptions {
  targetProductSlug?: string;
  customInci?: string;
  /** Belirtilirse aday havuzunu yalnızca bu kategori slug'ı ile sınırlar */
  categorySlug?: string;
  profile?: SkinProfile;
  fragranceFree?: boolean;
  blacklist?: BlacklistEntry[];
  limit?: number;
}

interface WeightedFeatureMap {
  weights: Map<string, number>;
  ingredientsByKey: Map<string, Ingredient>;
  hasFragrance: boolean;
  hasDryingAlcohol: boolean;
  hasHighComedogenic: boolean;
  activeIngredients: Ingredient[];
}

const productFeaturesCache = new Map<string, WeightedFeatureMap>();

function getIngredientWeight(item: ParsedIngredientItem): number {
  const ing = item.ingredient;
  const coreBoost = item.isCore ? 1.25 : 1.0;

  if (!ing) {
    // Sözlük dışı ham INCI kelimesi (küçük ağırlıkla yine de tam eşleşmede katkı sağlar)
    return 0.7 * coreBoost;
  }

  if (IGNORED_BASE_SLUGS.has(ing.slug)) {
    return 0;
  }

  if (HIGH_VALUE_CATEGORIES.has(ing.category)) {
    return 3.4 * coreBoost;
  }

  if (MEDIUM_VALUE_CATEGORIES.has(ing.category)) {
    return 1.8 * coreBoost;
  }

  // Kıvam artırıcı, koruyucu, koku vb. tek başına yanıltıcı benzerlik üretmesin
  return 0.55;
}

function extractFeaturesFromParsed(
  parsed: ParsedIngredientItem[]
): WeightedFeatureMap {
  const weights = new Map<string, number>();
  const ingredientsByKey = new Map<string, Ingredient>();
  const activeIngredients: Ingredient[] = [];
  const seenActives = new Set<string>();

  let hasFragrance = false;
  let hasDryingAlcohol = false;
  let hasHighComedogenic = false;

  for (const item of parsed) {
    const ing = item.ingredient;
    if (ing) {
      if (ing.fragrance) hasFragrance = true;
      if (ing.dryingAlcohol) hasDryingAlcohol = true;
      if (ing.comedogenic >= 4) hasHighComedogenic = true;

      if (IGNORED_BASE_SLUGS.has(ing.slug)) {
        continue;
      }

      const key = `slug:${ing.slug}`;
      const weight = getIngredientWeight(item);
      if (weight > (weights.get(key) ?? 0)) {
        weights.set(key, weight);
      }
      ingredientsByKey.set(key, ing);

      if (HIGH_VALUE_CATEGORIES.has(ing.category) && !seenActives.has(ing.slug)) {
        seenActives.add(ing.slug);
        activeIngredients.push(ing);
      }
    } else if (item.cleaned) {
      const key = `raw:${item.cleaned}`;
      const weight = getIngredientWeight(item);
      if (weight > (weights.get(key) ?? 0)) {
        weights.set(key, weight);
      }
    }
  }

  return {
    weights,
    ingredientsByKey,
    hasFragrance,
    hasDryingAlcohol,
    hasHighComedogenic,
    activeIngredients,
  };
}

function getCachedProductFeatures(product: Product): WeightedFeatureMap {
  const cached = productFeaturesCache.get(product.slug);
  if (cached) {
    return cached;
  }

  const features = extractFeaturesFromParsed(getParsedProductInci(product));
  productFeaturesCache.set(product.slug, features);
  return features;
}

function buildDifferenceHighlights(
  target: WeightedFeatureMap,
  candidate: WeightedFeatureMap
): string[] {
  const diffs: string[] = [];

  if (target.hasFragrance && !candidate.hasFragrance) {
    diffs.push("Hedef üründe parfüm/koku bileşeni var, bu muadilde yok.");
  } else if (!target.hasFragrance && candidate.hasFragrance) {
    diffs.push("Hedef ürün parfümsüz; bu alternatif parfüm içeriyor.");
  }

  if (target.hasDryingAlcohol && !candidate.hasDryingAlcohol) {
    diffs.push("Hedef üründe kurutucu alkol var, bu muadilde bulunmuyor.");
  } else if (!target.hasDryingAlcohol && candidate.hasDryingAlcohol) {
    diffs.push("Bu üründe hedef formülden farklı olarak uçucu alkol yer alıyor.");
  }

  if (target.hasHighComedogenic && !candidate.hasHighComedogenic) {
    diffs.push("Hedef üründeki yüksek komedojenik bileşen bu muadilde yok.");
  } else if (!target.hasHighComedogenic && candidate.hasHighComedogenic) {
    diffs.push(
      "Bu üründe hedef formülden farklı olarak yüksek komedojenik bileşen yer alıyor."
    );
  }

  const targetActiveSlugs = new Set(
    target.activeIngredients.map((i) => i.slug)
  );
  const candidateActiveSlugs = new Set(
    candidate.activeIngredients.map((i) => i.slug)
  );

  const bonusActives = candidate.activeIngredients.filter(
    (i) => !targetActiveSlugs.has(i.slug)
  );
  if (bonusActives.length > 0) {
    const names = bonusActives
      .slice(0, 2)
      .map((i) => i.trName.split("(")[0].trim())
      .join(", ");
    diffs.push(`Artı olarak ${names} içerir.`);
  }

  const missingActives = target.activeIngredients.filter(
    (i) => !candidateActiveSlugs.has(i.slug)
  );
  if (missingActives.length > 0 && diffs.length < 3) {
    const names = missingActives
      .slice(0, 2)
      .map((i) => i.trName.split("(")[0].trim())
      .join(", ");
    diffs.push(`Hedef üründeki ${names} bu formülde yer almaz.`);
  }

  if (diffs.length === 0) {
    diffs.push("Ana aktif ve koruyucu profili hedef ürünle büyük ölçüde paraleldir.");
  }

  return diffs.slice(0, 3);
}

interface PreliminaryDupe {
  product: Product;
  features: WeightedFeatureMap;
  similarity: number;
  categoryBonusApplied: boolean;
  rankScore: number;
  sharedActives: Ingredient[];
  sharedBaseCount: number;
}

/**
 * Baz çözücüler (aqua, glycerin, citric-acid) hariç tutularak ağırlıklı Jaccard
 * örtüşmesine göre en yakın katalog muadillerini hesaplar.
 * Kategori bonusu benzerlik yüzdesini şişirmez; yalnızca sıralamada kullanılır.
 */
export function findProductDupes(options: FindDupesOptions): DupeMatch[] {
  const {
    targetProductSlug,
    customInci,
    categorySlug,
    profile = "combo",
    fragranceFree = false,
    blacklist = [],
    limit = 4,
  } = options;

  const allProducts = getAllProducts();
  const targetProduct = targetProductSlug
    ? getProductBySlug(targetProductSlug)
    : undefined;

  let targetFeatures: WeightedFeatureMap;
  if (targetProduct) {
    targetFeatures = getCachedProductFeatures(targetProduct);
  } else {
    const sourceInci = customInci ?? "";
    if (!sourceInci.trim()) {
      return [];
    }
    targetFeatures = extractFeaturesFromParsed(parseInci(sourceInci));
  }

  if (targetFeatures.weights.size === 0) {
    return [];
  }

  const normalizedCategoryFilter = categorySlug?.trim().toLowerCase();
  const candidates = allProducts.filter((p) => {
    if (p.slug === targetProduct?.slug) return false;
    if (
      normalizedCategoryFilter &&
      p.categorySlug.toLowerCase() !== normalizedCategoryFilter
    ) {
      return false;
    }
    return true;
  });

  const preliminary: PreliminaryDupe[] = [];

  for (const candidate of candidates) {
    const candidateFeatures = getCachedProductFeatures(candidate);
    if (candidateFeatures.weights.size === 0) continue;

    const allKeys = new Set<string>([
      ...targetFeatures.weights.keys(),
      ...candidateFeatures.weights.keys(),
    ]);

    let intersectionWeight = 0;
    let unionWeight = 0;
    const sharedActives: Ingredient[] = [];
    let sharedBaseCount = 0;

    for (const key of allKeys) {
      const wA = targetFeatures.weights.get(key) ?? 0;
      const wB = candidateFeatures.weights.get(key) ?? 0;

      intersectionWeight += Math.min(wA, wB);
      unionWeight += Math.max(wA, wB);

      if (wA > 0 && wB > 0) {
        const matchedIng =
          targetFeatures.ingredientsByKey.get(key) ??
          candidateFeatures.ingredientsByKey.get(key);

        if (matchedIng && HIGH_VALUE_CATEGORIES.has(matchedIng.category)) {
          sharedActives.push(matchedIng);
        } else {
          sharedBaseCount += 1;
        }
      }
    }

    if (intersectionWeight <= 0 || unionWeight <= 0) {
      continue;
    }

    const rawRatio = intersectionWeight / unionWeight;
    const similarity = Math.min(98, Math.round(rawRatio * 100));

    // Çok düşük alakasız eşleşmeleri ele
    if (similarity < 18 && sharedActives.length === 0) {
      continue;
    }

    // Hedef ürün katalogdaysa ve aynı ürün kategorisindeyse fonksiyonel kullanım uyumu sıralama bonusu
    const categoryBonusApplied = Boolean(
      targetProduct && candidate.categorySlug === targetProduct.categorySlug
    );
    const rankScore = categoryBonusApplied
      ? Math.min(0.98, rawRatio * 1.18 + 0.06)
      : rawRatio;

    preliminary.push({
      product: candidate,
      features: candidateFeatures,
      similarity,
      categoryBonusApplied,
      rankScore,
      sharedActives,
      sharedBaseCount,
    });
  }

  // Aynı kategoride >= 3 aday varsa listeyi yalnızca aynı kategoriden kur
  const sameCategoryCandidates = preliminary.filter(
    (entry) => entry.categoryBonusApplied
  );
  const candidatePool =
    targetProduct && sameCategoryCandidates.length >= 3
      ? sameCategoryCandidates
      : preliminary;

  // Skor hesabını yalnızca sıralamada önde gelen limit * 2 aday için çalıştır
  const topCandidates = candidatePool
    .sort((a, b) => b.rankScore - a.rankScore)
    .slice(0, Math.max(0, limit * 2));

  return topCandidates
    .map((entry) => {
      const scoreResult = scoreIngredients(getParsedProductInci(entry.product), {
        profile,
        fragranceFree,
        blacklist,
      });
      const blacklistMatches = Array.from(
        new Set(
          scoreResult.items
            .filter((item) => item.blacklisted && item.blacklistLabel)
            .map((item) => item.blacklistLabel as string)
        )
      );

      return {
        rankScore: entry.rankScore,
        match: {
          product: entry.product,
          similarity: entry.similarity,
          categoryBonusApplied: entry.categoryBonusApplied,
          compatibilityScore: scoreResult.score,
          isScoreReliable: scoreResult.isReliable,
          blacklistMatches,
          sharedActives: entry.sharedActives,
          sharedBaseCount: entry.sharedBaseCount,
          differences: buildDifferenceHighlights(targetFeatures, entry.features),
        } satisfies DupeMatch,
      };
    })
    .sort((a, b) => {
      if (b.rankScore !== a.rankScore) {
        return b.rankScore - a.rankScore;
      }
      if (a.match.isScoreReliable !== b.match.isScoreReliable) {
        return a.match.isScoreReliable ? -1 : 1;
      }
      return b.match.compatibilityScore - a.match.compatibilityScore;
    })
    .slice(0, limit)
    .map((entry) => entry.match);
}
