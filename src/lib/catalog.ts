import {
  getAllIngredients,
  getAllProducts,
} from "./data";
import { deriveFormulaFlags, type FormulaFlags } from "./formulaFlags";
import { parseInci } from "./parser";
import { scoreIngredients } from "./scorer";
import { DEFAULT_USER_PREFERENCES } from "./storage";
import type {
  CleanAlternativesOptions,
  ParsedIngredientItem,
  Product,
} from "./types";

const parsedProductCache = new Map<string, ParsedIngredientItem[]>();
const formulaFlagsCache = new Map<string, FormulaFlags>();
let ingredientProductsIndexCache: Map<string, Product[]> | null = null;

export const CATALOG_PAGE_SIZE = 24;

/**
 * Kademeli yükleme (Load More) için 1-tabanlı sayfa numarasına göre
 * listenin baştan itibaren görünür dilimini döndürür.
 */
export function paginateList<T>(
  list: readonly T[],
  page: number,
  pageSize: number = CATALOG_PAGE_SIZE
): T[] {
  const safePageSize =
    Number.isFinite(pageSize) && pageSize > 0
      ? Math.floor(pageSize)
      : CATALOG_PAGE_SIZE;
  const safePage =
    Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  return list.slice(0, safePage * safePageSize);
}

/**
 * Toplam listede henüz gösterilmeyen kalan öğe sayısını döndürür (>= 0).
 */
export function remainingCount<T>(list: readonly T[], shown: number): number {
  const safeShown =
    Number.isFinite(shown) && shown > 0 ? Math.floor(shown) : 0;
  return Math.max(0, list.length - safeShown);
}

/**
 * Katalog ürününün ayrıştırılmış INCI listesini ürün slug'ına göre
 * modül seviyesinde tembel olarak önbelleğe alır ve döndürür.
 */
export function getParsedProductInci(product: Product): ParsedIngredientItem[] {
  const cached = parsedProductCache.get(product.slug);
  if (cached) {
    return cached;
  }

  const parsed = parseInci(product.inci, getAllIngredients());
  parsedProductCache.set(product.slug, parsed);
  return parsed;
}

/**
 * Katalog ürününün analizden türetilmiş formül bulgularını (parfüm, kurutucu alkol sırası,
 * silikon, sülfat, komedojenik üst sınır) ürün slug'ına göre önbelleğe alır.
 */
export function getProductFormulaFlags(product: Product): FormulaFlags {
  const cached = formulaFlagsCache.get(product.slug);
  if (cached) {
    return cached;
  }

  const flags = deriveFormulaFlags(getParsedProductInci(product));
  formulaFlagsCache.set(product.slug, flags);
  return flags;
}

/**
 * SSG sırasında katalog ürünlerinin tamamı için bulguları bir kez hesaplayıp
 * istemciye düz nesne olarak aktarır.
 */
export function getCatalogFormulaFlagsMap(
  products: Product[]
): Record<string, FormulaFlags> {
  const map: Record<string, FormulaFlags> = {};
  for (const product of products) {
    map[product.id] = getProductFormulaFlags(product);
  }
  return map;
}

function getIngredientProductsIndex(): Map<string, Product[]> {
  if (ingredientProductsIndexCache) {
    return ingredientProductsIndexCache;
  }

  const index = new Map<string, Product[]>();
  for (const product of getAllProducts()) {
    const parsed = getParsedProductInci(product);
    const seenSlugs = new Set<string>();

    for (const item of parsed) {
      const slug = item.ingredient?.slug.toLowerCase();
      if (!slug || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      const list = index.get(slug);
      if (list) {
        list.push(product);
      } else {
        index.set(slug, [product]);
      }
    }
  }

  ingredientProductsIndexCache = index;
  return index;
}

/**
 * Belirli bir etken maddeyi (slug ile) içeren tüm katalog ürünlerini döndürür.
 * Tembel kurulan ters indeksten okur.
 */
export function getProductsByIngredient(ingredientSlug: string): Product[] {
  const target = ingredientSlug.trim().toLowerCase();
  const matches = getIngredientProductsIndex().get(target);
  return matches ? [...matches] : [];
}

/**
 * Her etken maddenin (slug bazında) kaç katalog ürününde geçtiğini hesaplar.
 * Tembel kurulan ters indeksten okur.
 */
export function getIngredientProductCounts(): Record<string, number> {
  const index = getIngredientProductsIndex();
  const counts: Record<string, number> = {};

  for (const ing of getAllIngredients()) {
    counts[ing.slug] = index.get(ing.slug.toLowerCase())?.length ?? 0;
  }

  return counts;
}

/**
 * Skor < 75 çıkan ürünlerin altında önerilecek parfümsüz, kurutucu alkolsüz,
 * kişisel kara listeyle çakışmayan ve seçilen cilt profiline uyumlu temiz alternatifleri döndürür.
 *
 * Yalnızca aynı kategori içinden öneri üretir; kategori
 * bilinmiyorsa (ör. özel yapıştırılan INCI) ilgisiz öneri çıkmaması için [] döndürür.
 */
export function getCleanAlternatives(
  categoryOrOptions?: string | CleanAlternativesOptions
): Product[] {
  const options: CleanAlternativesOptions =
    typeof categoryOrOptions === "string"
      ? { categorySlug: categoryOrOptions }
      : (categoryOrOptions ?? {});

  const {
    categorySlug,
    excludeSlug,
    profile = DEFAULT_USER_PREFERENCES.profile,
    blacklist = [],
    limit = 3,
  } = options;

  const targetCategory = categorySlug?.trim().toLowerCase();
  if (!targetCategory) {
    return [];
  }

  const excludedTarget = excludeSlug?.trim().toLowerCase();

  const candidates = getAllProducts().filter(
    (product) =>
      product.categorySlug.toLowerCase() === targetCategory &&
      product.slug.toLowerCase() !== excludedTarget
  );

  return candidates
    .map((product) => {
      const parsed = getParsedProductInci(product);
      const hasFragrance = parsed.some((item) => item.ingredient?.fragrance);
      const hasDryingAlcohol = parsed.some(
        (item) => item.ingredient?.dryingAlcohol
      );
      const result = scoreIngredients(parsed, {
        profile,
        // Parfümsüz alternatif önerisi olduğu için bilinçli olarak true sabitlenir.
        fragranceFree: true,
        blacklist,
      });
      const hasBlacklisted = result.items.some((item) => item.blacklisted);

      return {
        product,
        score: result.score,
        isClean:
          result.isReliable &&
          !hasFragrance &&
          !hasDryingAlcohol &&
          !hasBlacklisted &&
          result.score >= 75,
      };
    })
    .filter((entry) => entry.isClean)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);
}
