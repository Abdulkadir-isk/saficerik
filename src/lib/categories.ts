import { getParsedProductInci, getProductFormulaFlags } from "./catalog";
import type { FormulaFlags } from "./formulaFlags";
import { normalizeInciKey } from "./normalize";
import { createHaystackIndex } from "./searchIndex";
import { getSymbolById } from "./symbols";
import type { ParsedIngredientItem, Product } from "./types";

export interface SubcategoryDefinition {
  slug: string;
  name: string;
}

export interface MainCategoryGroup {
  slug: string;
  name: string;
  subcategories: readonly SubcategoryDefinition[];
}

/**
 * 2 seviyeli merkezi kategori hiyerarşisi.
 * Yeni ana veya alt kategori ekleneceğinde yalnızca bu yapılandırma genişletilir.
 */
export const CATEGORY_GROUPS: readonly MainCategoryGroup[] = [
  {
    slug: "temizleme-tonik",
    name: "Temizleme & Tonik",
    subcategories: [
      { slug: "yuz-temizleme", name: "Yüz Temizleme" },
      { slug: "makyaj-temizleme", name: "Makyaj Temizleme & Misellar" },
      { slug: "tonik", name: "Tonik & Yüz Spreyi" },
    ],
  },
  {
    slug: "aktif-bakim",
    name: "Aktif Bakım & Maske",
    subcategories: [
      { slug: "serum", name: "Serum" },
      { slug: "esans-ampul", name: "Esans & Ampul" },
      { slug: "peeling-maske", name: "Peeling & Maske" },
    ],
  },
  {
    slug: "kremler",
    name: "Kremler & Koruma",
    subcategories: [
      { slug: "nemlendirici", name: "Nemlendirici" },
      { slug: "gunes-kremi", name: "Güneş Kremi" },
      { slug: "goz-kremi", name: "Göz Kremi" },
      { slug: "bariyer-kremi", name: "Bariyer & Onarıcı Krem" },
    ],
  },
  {
    slug: "dudak-vucut",
    name: "Dudak & Vücut Bakımı",
    subcategories: [
      { slug: "dudak-bakimi", name: "Dudak Bakımı" },
      { slug: "vucut-el-bakimi", name: "Vücut & El Bakımı" },
    ],
  },
];

const groupBySlugMap = new Map<string, MainCategoryGroup>();
const groupSubcategorySlugsMap = new Map<string, ReadonlySet<string>>();
const subcategoryBySlugMap = new Map<string, SubcategoryDefinition>();
const parentGroupBySubcategoryMap = new Map<string, MainCategoryGroup>();

for (const group of CATEGORY_GROUPS) {
  const normalizedGroupSlug = group.slug.toLowerCase();
  groupBySlugMap.set(normalizedGroupSlug, group);

  const subSlugSet = new Set<string>();
  for (const sub of group.subcategories) {
    const normalizedSubSlug = sub.slug.toLowerCase();
    subSlugSet.add(normalizedSubSlug);
    subcategoryBySlugMap.set(normalizedSubSlug, sub);
    parentGroupBySubcategoryMap.set(normalizedSubSlug, group);
  }
  groupSubcategorySlugsMap.set(normalizedGroupSlug, subSlugSet);
}

export function getMainCategoryBySlug(
  groupSlug: string
): MainCategoryGroup | undefined {
  return groupBySlugMap.get(groupSlug.trim().toLowerCase());
}

export function getSubcategoryBySlug(
  subcategorySlug: string
): SubcategoryDefinition | undefined {
  return subcategoryBySlugMap.get(subcategorySlug.trim().toLowerCase());
}

export function getMainCategoryForSubcategory(
  subcategorySlug: string
): MainCategoryGroup | undefined {
  return parentGroupBySubcategoryMap.get(subcategorySlug.trim().toLowerCase());
}

export function isSubcategoryInGroup(
  subcategorySlug: string,
  groupSlug: string
): boolean {
  const set = groupSubcategorySlugsMap.get(groupSlug.trim().toLowerCase());
  return set ? set.has(subcategorySlug.trim().toLowerCase()) : false;
}

export interface SubcategoryFacet {
  slug: string;
  name: string;
  count: number;
}

export interface MainCategoryFacet {
  slug: string;
  name: string;
  count: number;
  subcategories: SubcategoryFacet[];
}

export interface BrandFacet {
  slug: string;
  name: string;
  count: number;
}

export interface CatalogFilterState {
  searchQuery?: string;
  groupSlug?: string;
  subcategorySlug?: string;
  brandSlug?: string;
  symbolId?: string;
  ingredientSlug?: string;
}

export interface CatalogFacetsResult {
  /** Aktif Arama + Ana Kategori + Alt Kategori + Marka ile eşleşen ürünler */
  filteredProducts: Product[];
  /** Ana ve alt kategori sayaçlarının baz aldığı havuz (aktif Arama + Marka) */
  categoryPoolCount: number;
  /** Aktif Arama + Marka sonucuna göre hesaplanan ana ve alt kategori sayaçları */
  groups: MainCategoryFacet[];
  /** Aktif Arama + Ana Kategori + Alt Kategori sonucuna göre hesaplanan marka sayaçları */
  brands: BrandFacet[];
}

/**
 * Katalog araması için ürün başına normalize edilmiş metin indeksi üretir.
 * Marka, ürün adı, alt kategori, INCI, Türkçe bileşen adları/alias'ları ve formül bulgularını kapsar.
 */
export function buildCatalogSearchIndex(
  products: readonly Product[],
  options?: {
    parsedByProductId?: ReadonlyMap<string, ParsedIngredientItem[]>;
    flagsByProductId?: Record<string, FormulaFlags>;
  }
): Map<string, string> {
  return createHaystackIndex(
    products,
    (product) => product.id,
    (product) => {
      const parsed =
        options?.parsedByProductId?.get(product.id) ??
        getParsedProductInci(product);
      const trTerms = parsed
        .map((p) =>
          p.ingredient
            ? `${p.ingredient.trName} ${p.ingredient.aliases.join(" ")}`
            : ""
        )
        .join(" ");
      const flags =
        options?.flagsByProductId?.[product.id] ??
        getProductFormulaFlags(product);
      const flagTerms = flags.badges.map((b) => b.label).join(" ");

      return `${product.brand} ${product.name} ${product.category} ${product.inci} ${trTerms} ${flagTerms}`;
    }
  );
}

/**
 * Çapraz filtreli (faceted) katalog sayaçlarını ve süzülmüş ürün listesini saf olarak hesaplar:
 * - Marka sayıları: aktif `Arama + Ana Kategori + Alt Kategori` sonucuna göre
 * - Ana Kategori ve Alt Kategori sayıları: aktif `Arama + Marka` sonucuna göre
 */
export function computeCatalogFacets(
  products: readonly Product[],
  filters: CatalogFilterState = {},
  searchIndex?: ReadonlyMap<string, string>,
  parsedByProductId?: ReadonlyMap<string, ParsedIngredientItem[]>
): CatalogFacetsResult {
  const normalizedQuery = normalizeInciKey(filters.searchQuery ?? "");
  const rawGroup = filters.groupSlug?.trim().toLowerCase() ?? "all";
  const activeGroup =
    rawGroup !== "all" ? getMainCategoryBySlug(rawGroup) : undefined;
  const effectiveGroupSlug = activeGroup ? activeGroup.slug : "all";

  const rawSubcategory = filters.subcategorySlug?.trim().toLowerCase() ?? "all";
  const effectiveSubcategorySlug =
    activeGroup &&
    rawSubcategory !== "all" &&
    isSubcategoryInGroup(rawSubcategory, activeGroup.slug)
      ? rawSubcategory
      : "all";

  const rawBrand = filters.brandSlug?.trim().toLowerCase() ?? "all";
  const effectiveBrandSlug = rawBrand || "all";

  const rawSymbol = filters.symbolId?.trim().toLowerCase() ?? "";
  const validSymbol = rawSymbol ? getSymbolById(rawSymbol) : undefined;
  const effectiveSymbolId = validSymbol ? validSymbol.id.toLowerCase() : "";

  const effectiveIngredientSlug =
    filters.ingredientSlug?.trim().toLowerCase() ?? "";

  const resolvedSearchIndex =
    normalizedQuery && !searchIndex
      ? buildCatalogSearchIndex(products)
      : searchIndex;

  const matchesSearch = (product: Product): boolean => {
    if (!normalizedQuery) return true;
    const haystack = resolvedSearchIndex?.get(product.id) ?? "";
    return haystack.includes(normalizedQuery);
  };

  const matchesSymbol = (product: Product): boolean => {
    if (!effectiveSymbolId) return true;
    return Boolean(
      product.symbols?.some(
        (sym) => sym.toLowerCase() === effectiveSymbolId
      )
    );
  };

  const matchesIngredient = (product: Product): boolean => {
    if (!effectiveIngredientSlug) return true;
    const parsed =
      parsedByProductId?.get(product.id) ?? getParsedProductInci(product);
    return parsed.some(
      (item) => item.ingredient?.slug.toLowerCase() === effectiveIngredientSlug
    );
  };

  const matchesCategory = (product: Product): boolean => {
    if (effectiveGroupSlug === "all") return true;
    const productCatSlug = product.categorySlug.toLowerCase();
    if (effectiveSubcategorySlug !== "all") {
      return productCatSlug === effectiveSubcategorySlug;
    }
    return isSubcategoryInGroup(productCatSlug, effectiveGroupSlug);
  };

  // 1. Ana Kategori ve Alt Kategori sayıları: aktif Arama + Marka havuzundan hesaplanır
  const subcategoryCounts = new Map<string, number>();
  let categoryPoolCount = 0;

  for (const product of products) {
    if (
      !matchesSearch(product) ||
      !matchesSymbol(product) ||
      !matchesIngredient(product)
    ) {
      continue;
    }
    if (
      effectiveBrandSlug !== "all" &&
      product.brandSlug.toLowerCase() !== effectiveBrandSlug
    ) {
      continue;
    }

    categoryPoolCount += 1;
    const catKey = product.categorySlug.toLowerCase();
    subcategoryCounts.set(catKey, (subcategoryCounts.get(catKey) ?? 0) + 1);
  }

  const groups: MainCategoryFacet[] = CATEGORY_GROUPS.map((group) => {
    const subcategories: SubcategoryFacet[] = group.subcategories.map((sub) => ({
      slug: sub.slug,
      name: sub.name,
      count: subcategoryCounts.get(sub.slug.toLowerCase()) ?? 0,
    }));
    const count = subcategories.reduce((sum, sub) => sum + sub.count, 0);

    return {
      slug: group.slug,
      name: group.name,
      count,
      subcategories,
    };
  });

  // 2. Marka sayıları: tüm katalog markaları 0 ile başlatılır, aktif Arama + Ana/Alt Kategori havuzundan sayılır
  const brandMap = new Map<string, BrandFacet>();
  for (const product of products) {
    const brandKey = product.brandSlug.toLowerCase();
    if (!brandMap.has(brandKey)) {
      brandMap.set(brandKey, {
        slug: product.brandSlug,
        name: product.brand,
        count: 0,
      });
    }
  }

  const filteredProducts: Product[] = [];

  for (const product of products) {
    if (
      !matchesSearch(product) ||
      !matchesSymbol(product) ||
      !matchesIngredient(product) ||
      !matchesCategory(product)
    ) {
      continue;
    }

    const brandEntry = brandMap.get(product.brandSlug.toLowerCase());
    if (brandEntry) {
      brandEntry.count += 1;
    }

    if (
      effectiveBrandSlug === "all" ||
      product.brandSlug.toLowerCase() === effectiveBrandSlug
    ) {
      filteredProducts.push(product);
    }
  }

  const brands = Array.from(brandMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "tr")
  );

  return {
    filteredProducts,
    categoryPoolCount,
    groups,
    brands,
  };
}
