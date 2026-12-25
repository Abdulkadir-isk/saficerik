import clashesRaw from "@/data/clashes.json";
import inciDbRaw from "@/data/inci-db.json";
import productsRaw from "@/data/products.json";
import symbolsRaw from "@/data/symbols.json";
import type {
  BrandSummary,
  CategorySummary,
  ClashRule,
  Ingredient,
  PackagingSymbol,
  Product,
} from "./types";

const ingredientsData = inciDbRaw as Ingredient[];
const productsData = productsRaw as Product[];
const clashesData = clashesRaw as ClashRule[];
const symbolsData = symbolsRaw as PackagingSymbol[];

let ingredientBySlugCache: Map<string, Ingredient> | null = null;

function getIngredientBySlugMap(): Map<string, Ingredient> {
  if (!ingredientBySlugCache) {
    ingredientBySlugCache = new Map<string, Ingredient>();
    for (const item of ingredientsData) {
      ingredientBySlugCache.set(item.slug.toLowerCase(), item);
    }
  }
  return ingredientBySlugCache;
}

/**
 * Veritabanındaki tüm INCI maddelerini döndürür.
 * İleride Supabase geçişinde yalnızca bu katman güncellenir.
 */
export function getAllIngredients(): Ingredient[] {
  return ingredientsData;
}

/**
 * Tek bir etken maddeyi URL slug değerine göre O(1) harita aramasıyla bulur.
 */
export function getIngredientBySlug(slug: string): Ingredient | undefined {
  const target = slug.trim().toLowerCase();
  return getIngredientBySlugMap().get(target);
}

/**
 * Katalogdaki tüm kozmetik ve dermokozmetik ürünleri döndürür.
 */
export function getAllProducts(): Product[] {
  return productsData;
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
export function getProductsByBrand(brandSlug: string): Product[] {
  const target = brandSlug.trim().toLowerCase();
  return getAllProducts().filter(
    (product) => product.brandSlug.toLowerCase() === target
  );
}

/**
 * Belirli bir kategoriye ait ürünleri döndürür.
 */
export function getProductsByCategory(categorySlug: string): Product[] {
  const target = categorySlug.trim().toLowerCase();
  return getAllProducts().filter(
    (product) => product.categorySlug.toLowerCase() === target
  );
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
 * Tek bir markanın özet bilgisini slug değerine göre döndürür.
 */
export function getBrandBySlug(brandSlug: string): BrandSummary | undefined {
  const target = brandSlug.trim().toLowerCase();
  return getAllBrands().find((b) => b.slug.toLowerCase() === target);
}

/**
 * Tek bir kategorinin özet bilgisini slug değerine göre döndürür.
 */
export function getCategoryBySlug(
  categorySlug: string
): CategorySummary | undefined {
  const target = categorySlug.trim().toLowerCase();
  return getAllCategories().find((c) => c.slug.toLowerCase() === target);
}

/**
 * Katalog ve SEO sayfaları için benzersiz marka özetlerini döndürür.
 */
export function getAllBrands(): BrandSummary[] {
  const map = new Map<string, BrandSummary>();

  for (const product of getAllProducts()) {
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
export function getAllCategories(): CategorySummary[] {
  const map = new Map<string, CategorySummary>();

  for (const product of getAllProducts()) {
    const existing = map.get(product.categorySlug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(product.categorySlug, {
        name: product.category,
        slug: product.categorySlug,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "tr")
  );
}
