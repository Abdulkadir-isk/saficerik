import { CORE_COUNT } from "./constants";
import { normalizeInciKey } from "./normalize";
import type {
  Ingredient,
  PackagingSymbolId,
  PaoMonths,
  ParsedIngredientItem,
  Product,
  RiskLevel,
} from "./types";

const RISK_LEVELS: readonly RiskLevel[] = ["low", "med", "high"];
const FLAG_PREGNANCY_SAFE = 1;
const FLAG_FRAGRANCE = 2;
const FLAG_DRYING_ALCOHOL = 4;

function packRisk(risk: RiskLevel): 0 | 1 | 2 {
  if (risk === "high") return 2;
  if (risk === "med") return 1;
  return 0;
}

function packFlags(ing: Ingredient): number {
  return (
    (ing.pregnancySafe ? FLAG_PREGNANCY_SAFE : 0) |
    (ing.fragrance ? FLAG_FRAGRANCE : 0) |
    (ing.dryingAlcohol ? FLAG_DRYING_ALCOHOL : 0)
  );
}

function unpackIngredient(
  slug: string,
  trName: string,
  inci: string,
  aliases: string[],
  category: string,
  riskIdx: 0 | 1 | 2,
  comedogenic: Ingredient["comedogenic"],
  flagsMask: number
): Ingredient {
  return {
    slug,
    trName,
    inci,
    aliases,
    category,
    role: "",
    risk: RISK_LEVELS[riskIdx] ?? "low",
    comedogenic,
    pregnancySafe: Boolean(flagsMask & FLAG_PREGNANCY_SAFE),
    fragrance: Boolean(flagsMask & FLAG_FRAGRANCE),
    dryingAlcohol: Boolean(flagsMask & FLAG_DRYING_ALCOHOL),
    note: "",
  };
}

function slugifyInci(inci: string): string {
  return inci
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildParsedFromIndices(
  indices: readonly number[],
  unpackedIngredients: readonly Ingredient[]
): ParsedIngredientItem[] {
  const items: ParsedIngredientItem[] = [];
  for (let i = 0; i < indices.length; i += 1) {
    const ing = unpackedIngredients[indices[i]];
    if (!ing) continue;
    items.push({
      raw: ing.inci,
      cleaned: normalizeInciKey(ing.inci),
      position: i + 1,
      isCore: i < CORE_COUNT,
      matched: true,
      matchedBy: "inci",
      ingredient: ing,
    });
  }
  return items;
}

/* -------------------------------------------------------------------------- */
/* 1. Kara Liste Arama Önerisi (Dar Liste)                                    */
/* -------------------------------------------------------------------------- */

export interface BlacklistIngredientOption {
  slug: string;
  trName: string;
  inci: string;
}

export function toBlacklistIngredientOptions(
  ingredients: readonly Ingredient[]
): BlacklistIngredientOption[] {
  return ingredients.map((ing) => ({
    slug: ing.slug,
    trName: ing.trName,
    inci: ing.inci,
  }));
}

/* -------------------------------------------------------------------------- */
/* 2. /rafim RSC Projeksiyonu (Hedef: <= 40 KB)                               */
/* -------------------------------------------------------------------------- */

export type ShelfIngredientTuple =
  | [slugOrEmpty: string, trName: string, inci: string]
  | [
      slugOrEmpty: string,
      trName: string,
      inci: string,
      categoryIdx: number,
      riskIdx: 0 | 1 | 2,
      comedogenic: Ingredient["comedogenic"],
      flagsMask: number,
    ];

export type ShelfProductTuple =
  | [
      slug: string,
      brandIdx: number,
      name: string,
      categoryIdx: number,
      paoMonths: 0 | 6 | 12,
      ingredientIndices: number[],
    ]
  | [
      slug: string,
      brandIdx: number,
      name: string,
      categoryIdx: number,
      paoMonths: 0 | 6 | 12,
      ingredientIndices: number[],
      sizes: string[],
    ];

export interface ShelfProjectionPayload {
  categories: string[];
  brands: string[];
  productCategories: string[];
  ingredients: ShelfIngredientTuple[];
  products: ShelfProductTuple[];
}

export interface ShelfCatalogProduct {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: string;
  paoMonths?: PaoMonths;
  sizes?: string[];
}

export function buildShelfPayload(
  products: readonly Product[],
  ingredients: readonly Ingredient[],
  getParsed: (product: Product) => ParsedIngredientItem[]
): ShelfProjectionPayload {
  const categories: string[] = [];
  const categoryIndexByName = new Map<string, number>();
  const brands: string[] = [];
  const brandIndexByName = new Map<string, number>();
  const productCategories: string[] = [];
  const productCategoryIndexByName = new Map<string, number>();
  const ingredientIndexBySlug = new Map<string, number>();
  const usedIngredientSlugs = new Set<string>();

  for (const product of products) {
    for (const item of getParsed(product)) {
      if (item.ingredient?.slug) {
        usedIngredientSlugs.add(item.ingredient.slug);
      }
    }
  }

  const packedIngredients: ShelfIngredientTuple[] = ingredients.map(
    (ing, idx) => {
      ingredientIndexBySlug.set(ing.slug, idx);
      const slugOrEmpty = slugifyInci(ing.inci) === ing.slug ? "" : ing.slug;

      if (!usedIngredientSlugs.has(ing.slug)) {
        return [slugOrEmpty, ing.trName, ing.inci];
      }

      let catIdx = categoryIndexByName.get(ing.category);
      if (catIdx === undefined) {
        catIdx = categories.length;
        categories.push(ing.category);
        categoryIndexByName.set(ing.category, catIdx);
      }

      return [
        slugOrEmpty,
        ing.trName,
        ing.inci,
        catIdx,
        packRisk(ing.risk),
        ing.comedogenic,
        packFlags(ing),
      ];
    }
  );

  const packedProducts: ShelfProductTuple[] = products.map((product) => {
    const paoMonths: 0 | 6 | 12 = product.symbols?.includes("pao-6m")
      ? 6
      : product.symbols?.includes("pao-12m")
        ? 12
        : 0;

    let brandIdx = brandIndexByName.get(product.brand);
    if (brandIdx === undefined) {
      brandIdx = brands.length;
      brands.push(product.brand);
      brandIndexByName.set(product.brand, brandIdx);
    }

    let prodCatIdx = productCategoryIndexByName.get(product.category);
    if (prodCatIdx === undefined) {
      prodCatIdx = productCategories.length;
      productCategories.push(product.category);
      productCategoryIndexByName.set(product.category, prodCatIdx);
    }

    const indices: number[] = [];
    for (const item of getParsed(product)) {
      const slug = item.ingredient?.slug;
      if (!slug) continue;
      const idx = ingredientIndexBySlug.get(slug);
      if (idx !== undefined) {
        indices.push(idx);
      }
    }

    if (product.sizes && product.sizes.length > 0) {
      return [
        product.slug,
        brandIdx,
        product.name,
        prodCatIdx,
        paoMonths,
        indices,
        product.sizes,
      ];
    }

    return [
      product.slug,
      brandIdx,
      product.name,
      prodCatIdx,
      paoMonths,
      indices,
    ];
  });

  return {
    categories,
    brands,
    productCategories,
    ingredients: packedIngredients,
    products: packedProducts,
  };
}

export function unpackShelfPayload(payload: ShelfProjectionPayload): {
  blacklistOptions: BlacklistIngredientOption[];
  catalogProducts: ShelfCatalogProduct[];
  parsedBySlug: Map<string, ParsedIngredientItem[]>;
} {
  const blacklistOptions: BlacklistIngredientOption[] = [];
  const unpackedIngredients: Ingredient[] = payload.ingredients.map((tuple) => {
    const slugOrEmpty = tuple[0];
    const trName = tuple[1];
    const inci = tuple[2];
    const slug = slugOrEmpty || slugifyInci(inci);

    blacklistOptions.push({ slug, trName, inci });

    if (tuple.length === 3) {
      return unpackIngredient(slug, trName, inci, [], "", 0, 0, FLAG_PREGNANCY_SAFE);
    }

    const [, , , categoryIdx, riskIdx, comedogenic, flagsMask] = tuple;
    return unpackIngredient(
      slug,
      trName,
      inci,
      [],
      payload.categories[categoryIdx] ?? "",
      riskIdx,
      comedogenic,
      flagsMask
    );
  });

  const catalogProducts: ShelfCatalogProduct[] = [];
  const parsedBySlug = new Map<string, ParsedIngredientItem[]>();

  for (const tuple of payload.products) {
    const [slug, brandIdx, name, prodCatIdx, paoRaw, indices, sizes] = tuple;
    catalogProducts.push({
      id: slug,
      slug,
      brand: payload.brands[brandIdx] ?? "",
      name,
      category: payload.productCategories[prodCatIdx] ?? "",
      ...(paoRaw === 6 || paoRaw === 12 ? { paoMonths: paoRaw } : {}),
      ...(Array.isArray(sizes) && sizes.length > 0 ? { sizes } : {}),
    });
    parsedBySlug.set(
      slug,
      buildParsedFromIndices(indices, unpackedIngredients)
    );
  }

  return {
    blacklistOptions,
    catalogProducts,
    parsedBySlug,
  };
}

/* -------------------------------------------------------------------------- */
/* 3. /kiyasla RSC Projeksiyonu (Hedef: <= 60 KB)                             */
/* -------------------------------------------------------------------------- */

export type CompareIngredientTuple = [
  slug: string,
  trName: string,
  inci: string,
  aliases: string[],
  categoryIdx: number,
  riskIdx: 0 | 1 | 2,
  comedogenic: Ingredient["comedogenic"],
  flagsMask: number,
];

export type CompareProductTuple = [
  id: string,
  slug: string,
  brand: string,
  category: string,
  categorySlug: string,
  name: string,
  badge: string,
  symbols: PackagingSymbolId[],
  ingredientIndices: number[],
];

export interface CompareProjectionPayload {
  categories: string[];
  ingredients: CompareIngredientTuple[];
  products: CompareProductTuple[];
}

export interface CompareProductSummary {
  id: string;
  slug: string;
  brand: string;
  category: string;
  categorySlug: string;
  name: string;
  badge: string;
  symbols: PackagingSymbolId[];
}

export function buildComparePayload(
  products: readonly Product[],
  getParsed: (product: Product) => ParsedIngredientItem[]
): CompareProjectionPayload {
  const categories: string[] = [];
  const categoryIndexByName = new Map<string, number>();
  const usedIngredients: CompareIngredientTuple[] = [];
  const indexBySlug = new Map<string, number>();

  const packedProducts: CompareProductTuple[] = products.map((product) => {
    const indices: number[] = [];

    for (const item of getParsed(product)) {
      const ing = item.ingredient;
      if (!ing) continue;

      let ingIdx = indexBySlug.get(ing.slug);
      if (ingIdx === undefined) {
        let catIdx = categoryIndexByName.get(ing.category);
        if (catIdx === undefined) {
          catIdx = categories.length;
          categories.push(ing.category);
          categoryIndexByName.set(ing.category, catIdx);
        }

        ingIdx = usedIngredients.length;
        indexBySlug.set(ing.slug, ingIdx);
        usedIngredients.push([
          ing.slug,
          ing.trName,
          ing.inci,
          ing.aliases,
          catIdx,
          packRisk(ing.risk),
          ing.comedogenic,
          packFlags(ing),
        ]);
      }

      indices.push(ingIdx);
    }

    return [
      product.id,
      product.slug,
      product.brand,
      product.category,
      product.categorySlug,
      product.name,
      product.badge,
      product.symbols ?? [],
      indices,
    ];
  });

  return {
    categories,
    ingredients: usedIngredients,
    products: packedProducts,
  };
}

export function unpackComparePayload(payload: CompareProjectionPayload): {
  products: CompareProductSummary[];
  parsedBySlug: Map<string, ParsedIngredientItem[]>;
} {
  const unpackedIngredients: Ingredient[] = payload.ingredients.map((tuple) => {
    const [
      slug,
      trName,
      inci,
      aliases,
      categoryIdx,
      riskIdx,
      comedogenic,
      flagsMask,
    ] = tuple;

    return unpackIngredient(
      slug,
      trName,
      inci,
      aliases,
      payload.categories[categoryIdx] ?? "",
      riskIdx,
      comedogenic,
      flagsMask
    );
  });

  const products: CompareProductSummary[] = [];
  const parsedBySlug = new Map<string, ParsedIngredientItem[]>();

  for (const tuple of payload.products) {
    const [
      id,
      slug,
      brand,
      category,
      categorySlug,
      name,
      badge,
      symbols,
      indices,
    ] = tuple;

    products.push({
      id,
      slug,
      brand,
      category,
      categorySlug,
      name,
      badge,
      symbols,
    });

    parsedBySlug.set(
      slug,
      buildParsedFromIndices(indices, unpackedIngredients)
    );
  }

  return {
    products,
    parsedBySlug,
  };
}

/* -------------------------------------------------------------------------- */
/* 4. /sozluk RSC Projeksiyonu (Kart Özeti; Tam note Detay Sayfasında)        */
/* -------------------------------------------------------------------------- */

export type DictionaryIngredientSummary = Omit<Ingredient, "note">;

export type DictionaryIngredientTuple = [
  slugOrEmpty: string,
  trName: string,
  inci: string,
  aliases: string[],
  role: string,
  categoryIdx: number,
  riskIdx: 0 | 1 | 2,
  comedogenic: Ingredient["comedogenic"],
  flagsMask: number,
];

export interface DictionaryProjectionPayload {
  categories: string[];
  ingredients: DictionaryIngredientTuple[];
}

export function buildDictionaryPayload(
  ingredients: readonly Ingredient[]
): DictionaryProjectionPayload {
  const categories: string[] = [];
  const categoryIndexByName = new Map<string, number>();

  const packed: DictionaryIngredientTuple[] = ingredients.map((ing) => {
    let catIdx = categoryIndexByName.get(ing.category);
    if (catIdx === undefined) {
      catIdx = categories.length;
      categories.push(ing.category);
      categoryIndexByName.set(ing.category, catIdx);
    }

    const slugOrEmpty = slugifyInci(ing.inci) === ing.slug ? "" : ing.slug;
    return [
      slugOrEmpty,
      ing.trName,
      ing.inci,
      ing.aliases,
      ing.role,
      catIdx,
      packRisk(ing.risk),
      ing.comedogenic,
      packFlags(ing),
    ];
  });

  return {
    categories,
    ingredients: packed,
  };
}

export function unpackDictionaryPayload(
  payload: DictionaryProjectionPayload
): DictionaryIngredientSummary[] {
  return payload.ingredients.map((tuple) => {
    const [
      slugOrEmpty,
      trName,
      inci,
      aliases,
      role,
      categoryIdx,
      riskIdx,
      comedogenic,
      flagsMask,
    ] = tuple;

    return {
      slug: slugOrEmpty || slugifyInci(inci),
      trName,
      inci,
      aliases,
      role,
      category: payload.categories[categoryIdx] ?? "",
      risk: RISK_LEVELS[riskIdx] ?? "low",
      comedogenic,
      pregnancySafe: Boolean(flagsMask & FLAG_PREGNANCY_SAFE),
      fragrance: Boolean(flagsMask & FLAG_FRAGRANCE),
      dryingAlcohol: Boolean(flagsMask & FLAG_DRYING_ALCOHOL),
    };
  });
}

/* -------------------------------------------------------------------------- */
/* 5. /muadil Hedef Seçim Projeksiyonu                                        */
/* -------------------------------------------------------------------------- */

export type DupeProductSummary = Pick<
  Product,
  "id" | "slug" | "brand" | "category" | "categorySlug" | "name" | "inci"
>;

export function toDupeProductSummaries(
  products: readonly Product[]
): DupeProductSummary[] {
  return products.map((product) => ({
    id: product.id,
    slug: product.slug,
    brand: product.brand,
    category: product.category,
    categorySlug: product.categorySlug,
    name: product.name,
    inci: product.inci,
  }));
}
