import clashesRaw from "@/data/clashes.json";
import inciDbRaw from "@/data/inci-db.json";
import productsRaw from "@/data/products.json";
import symbolsRaw from "@/data/symbols.json";
import { normalizeInciKey, parseInci } from "./parser";
import { scoreIngredients } from "./scorer";
import type {
  BrandSummary,
  CategorySummary,
  ClashRule,
  CleanAlternativesOptions,
  Ingredient,
  PackagingSymbol,
  Product,
  ProductScope,
} from "./types";

const ingredientsData = inciDbRaw as Ingredient[];
const productsData = productsRaw as Product[];
const clashesData = clashesRaw as ClashRule[];
const symbolsData = symbolsRaw as PackagingSymbol[];

/**
 * Veritabanındaki tüm INCI maddelerini döndürür.
 * İleride Supabase geçişinde yalnızca bu katman güncellenir.
 */
export function getAllIngredients(): Ingredient[] {
  return ingredientsData;
}

/**
 * Tek bir etken maddeyi URL slug değerine göre bulur.
 */
export function getIngredientBySlug(slug: string): Ingredient | undefined {
  const target = slug.trim().toLowerCase();
  return ingredientsData.find((item) => item.slug.toLowerCase() === target);
}

/**
 * Tüm ürünleri (veya isteğe bağlı olarak belirli bir faz kapsamındaki ürünleri) döndürür.
 */
export function getAllProducts(scope?: ProductScope): Product[] {
  if (!scope) {
    return productsData;
  }
  return productsData.filter((product) => product.scope === scope);
}

/**
 * Tek bir ürünü slug değerine göre döndürür.
 */
export function getProductBySlug(slug: string): Product | undefined {
  const target = slug.trim().toLowerCase();
  return productsData.find((product) => product.slug.toLowerCase() === target);
}

/**
 * Belirli bir markaya ait ürünleri döndürür.
 */
export function getProductsByBrand(
  brandSlug: string,
  scope?: ProductScope
): Product[] {
  const target = brandSlug.trim().toLowerCase();
  return getAllProducts(scope).filter(
    (product) => product.brandSlug.toLowerCase() === target
  );
}

/**
 * Belirli bir kategoriye ait ürünleri döndürür.
 */
export function getProductsByCategory(
  categorySlug: string,
  scope?: ProductScope
): Product[] {
  const target = categorySlug.trim().toLowerCase();
  return getAllProducts(scope).filter(
    (product) => product.categorySlug.toLowerCase() === target
  );
}

/**
 * Skor < 75 çıkan ürünlerin altında önerilecek parfümsüz, kurutucu alkolsüz,
 * kişisel kara listeyle çakışmayan ve seçilen cilt profiline uyumlu temiz alternatifleri döndürür.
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
    profile = "dry_sensitive",
    blacklist = [],
    limit = 3,
  } = options;

  const cosmeticProducts = productsData.filter(
    (p) => p.scope === "kozmetik" && p.slug !== excludeSlug
  );

  const scoredCandidates = cosmeticProducts
    .map((product) => {
      const parsed = parseInci(product.inci, ingredientsData);
      const hasFragrance = parsed.some((item) => item.ingredient?.fragrance);
      const hasDryingAlcohol = parsed.some(
        (item) => item.ingredient?.dryingAlcohol
      );
      const result = scoreIngredients(parsed, {
        profile,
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
    .sort((a, b) => b.score - a.score);

  if (!categorySlug) {
    return scoredCandidates.slice(0, limit).map((entry) => entry.product);
  }

  const targetCategory = categorySlug.trim().toLowerCase();
  const sameCategory = scoredCandidates.filter(
    (entry) => entry.product.categorySlug.toLowerCase() === targetCategory
  );

  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit).map((entry) => entry.product);
  }

  // Aynı kategoride yeterli ürün yoksa kalan kontenjanı diğer yüksek puanlı temiz ürünlerle tamamla
  const otherCategories = scoredCandidates.filter(
    (entry) => entry.product.categorySlug.toLowerCase() !== targetCategory
  );

  return [...sameCategory, ...otherCategories]
    .slice(0, limit)
    .map((entry) => entry.product);
}

/**
 * Tüm kozmetik ambalaj işaretlerini döndürür.
 */
export function getAllSymbols(): PackagingSymbol[] {
  return symbolsData;
}

/**
 * Tek bir ambalaj işaretini ID değerine göre döndürür.
 */
export function getSymbolById(id: string): PackagingSymbol | undefined {
  const target = id.trim().toLowerCase();
  return symbolsData.find((item) => item.id.toLowerCase() === target);
}

/**
 * Tüm etken madde çakışma kurallarını döndürür.
 */
export function getClashRules(): ClashRule[] {
  return clashesData;
}

/**
 * Seçilen etken madde listesi (2-4 madde) arasındaki tüm ikili çakışma kurallarını döndürür.
 */
export function getClashesForActives(selectedActives: string[]): ClashRule[] {
  const normalizedSet = new Set(selectedActives.map((a) => normalizeInciKey(a)));
  if (normalizedSet.size < 2) {
    return [];
  }

  const statusPriority: Record<ClashRule["status"], number> = {
    danger: 0,
    warn: 1,
    safe: 2,
  };

  return clashesData
    .filter((rule) => {
      const [first, second] = rule.pair;
      return (
        normalizedSet.has(normalizeInciKey(first)) &&
        normalizedSet.has(normalizeInciKey(second))
      );
    })
    .sort((a, b) => statusPriority[a.status] - statusPriority[b.status]);
}

/**
 * Belirli bir etken maddeyi (slug ile) içeren tüm katalog ürünlerini döndürür.
 * Hem doğrudan INCI hem de alias eşleşmelerini yakalamak için parseInci kullanır.
 */
export function getProductsByIngredient(ingredientSlug: string): Product[] {
  const target = ingredientSlug.trim().toLowerCase();
  return productsData.filter((product) => {
    const parsed = parseInci(product.inci, ingredientsData);
    return parsed.some(
      (item) => item.ingredient?.slug.toLowerCase() === target
    );
  });
}

/**
 * Her etken maddenin (slug bazında) kaç katalog ürününde geçtiğini hesaplar.
 */
export function getIngredientProductCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const ing of ingredientsData) {
    counts[ing.slug] = 0;
  }

  for (const product of productsData) {
    const parsed = parseInci(product.inci, ingredientsData);
    const seenSlugs = new Set<string>();
    for (const item of parsed) {
      if (item.ingredient) {
        seenSlugs.add(item.ingredient.slug);
      }
    }
    for (const slug of seenSlugs) {
      counts[slug] = (counts[slug] ?? 0) + 1;
    }
  }

  return counts;
}

/**
 * Tek bir markanın özet bilgisini slug değerine göre döndürür.
 */
export function getBrandBySlug(
  brandSlug: string,
  scope?: ProductScope
): BrandSummary | undefined {
  const target = brandSlug.trim().toLowerCase();
  return getAllBrands(scope).find((b) => b.slug.toLowerCase() === target);
}

/**
 * Tek bir kategorinin özet bilgisini slug değerine göre döndürür.
 */
export function getCategoryBySlug(
  categorySlug: string,
  scope?: ProductScope
): CategorySummary | undefined {
  const target = categorySlug.trim().toLowerCase();
  return getAllCategories(scope).find((c) => c.slug.toLowerCase() === target);
}

/**
 * Katalog ve SEO sayfaları için benzersiz marka özetlerini döndürür.
 */
export function getAllBrands(scope?: ProductScope): BrandSummary[] {
  const map = new Map<string, BrandSummary>();

  for (const product of getAllProducts(scope)) {
    const existing = map.get(product.brandSlug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(product.brandSlug, {
        name: product.brand,
        slug: product.brandSlug,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "tr")
  );
}

/**
 * Katalog ve SEO sayfaları için benzersiz kategori özetlerini döndürür.
 */
export function getAllCategories(scope?: ProductScope): CategorySummary[] {
  const map = new Map<string, CategorySummary>();

  for (const product of getAllProducts(scope)) {
    const existing = map.get(product.categorySlug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(product.categorySlug, {
        name: product.category,
        slug: product.categorySlug,
        scope: product.scope,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "tr")
  );
}
