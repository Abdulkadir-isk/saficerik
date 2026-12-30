import { getParsedProductInci } from "./catalog";
import {
  ROUTINE_ACTIVES,
  type ParsedIngredientItem,
  type Product,
  type RoutineActiveName,
  type RoutineProductOption,
} from "./types";

export type { RoutineProductOption };

const RETINOL_SLUGS = new Set([
  "retinol",
  "retinal",
  "retinyl-palmitate",
  "hydroxypinacolone-retinoate",
]);

/**
 * `citric-acid` çoğu kozmetik formülde eser miktarda pH düzenleyici olarak
 * kullanıldığı için bilinçli olarak AHA eksfoliasyon çakışma grubuna dahil edilmez.
 */
const AHA_SLUGS = new Set([
  "glycolic-acid",
  "lactic-acid",
  "mandelic-acid",
  "malic-acid",
  "tartaric-acid",
]);

const BHA_SLUGS = new Set([
  "salicylic-acid",
  "capryloyl-salicylic-acid",
  "betaine-salicylate",
]);

/**
 * Yalnızca düşük pH ve oksidasyon hassasiyeti yaratan saf L-Askorbik Asit.
 * 3-O-Ethyl Ascorbic Acid, Ascorbyl Glucoside, Sodium Ascorbyl Phosphate vb.
 * stabil türevler bilinçli olarak hariç tutulur.
 */
const PURE_VITAMIN_C_SLUGS = new Set(["ascorbic-acid"]);

const NIACINAMIDE_SLUGS = new Set(["niacinamide"]);

const HYALURONIC_ACID_SLUGS = new Set([
  "hyaluronic-acid",
  "sodium-hyaluronate",
  "hydrolyzed-hyaluronic-acid",
  "sodium-hyaluronate-crosspolymer",
  "hydroxypropyltrimonium-hyaluronate",
]);

const BENZOYL_PEROXIDE_SLUGS = new Set(["benzoyl-peroxide"]);

function classifySlugToActive(slug: string): RoutineActiveName | null {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  if (RETINOL_SLUGS.has(normalized)) return "Retinol";
  if (AHA_SLUGS.has(normalized)) return "AHA";
  if (BHA_SLUGS.has(normalized)) return "BHA";
  if (PURE_VITAMIN_C_SLUGS.has(normalized)) return "Saf C Vitamini";
  if (NIACINAMIDE_SLUGS.has(normalized)) return "Niacinamide";
  if (HYALURONIC_ACID_SLUGS.has(normalized)) return "Hyaluronik Asit";
  if (BENZOYL_PEROXIDE_SLUGS.has(normalized)) return "Benzoil Peroksit";
  if (normalized.includes("peptide")) return "Peptitler";

  return null;
}

/**
 * `getParsedProductInci(product)` çıktısından ürünün rutin çakışma kontrolüne
 * giren etken madde gruplarını kanonik `ROUTINE_ACTIVES` sırasıyla çıkarır.
 */
export function detectProductRoutineActives(
  parsedItems: readonly ParsedIngredientItem[]
): RoutineActiveName[] {
  const detected = new Set<RoutineActiveName>();

  for (const item of parsedItems) {
    const slug = item.ingredient?.slug;
    if (!slug) continue;
    const active = classifySlugToActive(slug);
    if (active) {
      detected.add(active);
    }
  }

  return ROUTINE_ACTIVES.filter((active) => detected.has(active));
}

/**
 * Sunucu tarafında (RSC/SSG) tüm katalog ürünlerini ham INCI metinlerini
 * istemciye göndermeden minimal `RoutineProductOption[]` projeksiyonuna çevirir.
 */
export function buildRoutineProductOptions(
  products: readonly Product[]
): RoutineProductOption[] {
  return products.map((product) => ({
    slug: product.slug,
    brand: product.brand,
    name: product.name,
    category: product.category,
    actives: detectProductRoutineActives(getParsedProductInci(product)),
  }));
}
