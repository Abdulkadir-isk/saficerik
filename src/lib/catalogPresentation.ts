import {
  PACKAGING_THEMES,
  resolvePackagingForm,
  type PackagingTheme,
} from "@/components/packaging3d/packagingConfig";
import { getParsedProductInci } from "@/lib/catalog";
import { scoreIngredients } from "@/lib/scorer";
import type {
  BlacklistEntry,
  ParsedIngredientItem,
  Product,
  ScoreResult,
  SkinProfile,
} from "@/lib/types";

export function buildCatalogParsedMap(
  products: Product[]
): Map<string, ParsedIngredientItem[]> {
  const map = new Map<string, ParsedIngredientItem[]>();
  for (const product of products) {
    map.set(product.id, getParsedProductInci(product));
  }
  return map;
}

export function buildCatalogPackagingMap(
  products: Product[]
): Map<string, PackagingTheme> {
  const map = new Map<string, PackagingTheme>();
  for (const product of products) {
    const formId = resolvePackagingForm({
      categorySlug: product.categorySlug,
      categoryLabel: product.category,
      productName: product.name,
    });
    map.set(product.id, PACKAGING_THEMES[formId]);
  }
  return map;
}

export function buildCatalogScoreMap(
  products: Product[],
  parsedByProductId: Map<string, ParsedIngredientItem[]>,
  options: {
    profile: SkinProfile;
    fragranceFree: boolean;
    blacklist: BlacklistEntry[];
  }
): Map<string, ScoreResult> {
  const map = new Map<string, ScoreResult>();
  for (const product of products) {
    const parsed = parsedByProductId.get(product.id) ?? [];
    map.set(product.id, scoreIngredients(parsed, options));
  }
  return map;
}
