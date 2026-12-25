import { SULFATE_BLACKLIST_SLUGS } from "./scorer";
import type { ParsedIngredientItem } from "./types";

/**
 * Kozmetik silikon bileşenlerinin tekil slug kümesi.
 * `blacklistPresets.ts` içindeki `preset-dimethicone` kuralı ve `scorer.ts`
 * eşleyici mantığıyla birebir tutarlıdır.
 */
export const SILICONE_SLUGS: ReadonlySet<string> = new Set([
  "dimethicone",
  "cyclopentasiloxane",
  "dimethicone-crosspolymer",
  "cyclohexasiloxane",
  "amodimethicone",
  "phenyl-trimethicone",
  "caprylyl-methicone",
  "trimethylsiloxysilicate",
  "cetyl-peg-ppg-10-1-dimethicone",
  "polymethylsilsesquioxane",
]);

/**
 * Sülfat yüzey aktif bileşenlerinin tekil slug kümesi.
 * Doğrudan `scorer.ts` içindeki `SULFATE_BLACKLIST_SLUGS` kaynağını yeniden kullanır.
 */
export const SULFATE_SLUGS: ReadonlySet<string> = SULFATE_BLACKLIST_SLUGS;

export type FormulaFlagTone = "positive" | "neutral" | "caution";

export type FormulaFlagId =
  | "fragrance-free"
  | "has-fragrance"
  | "drying-alcohol"
  | "silicone"
  | "sulfate"
  | "comedogenic";

export interface FormulaFlagBadge {
  id: FormulaFlagId;
  label: string;
  tone: FormulaFlagTone;
}

export interface FormulaFlags {
  /** Formülde `ingredient.fragrance === true` olan bileşen var mı? */
  hasFragrance: boolean;
  /** Formül parfüm/koku bileşeni içermiyor mu? (boş liste için false) */
  isFragranceFree: boolean;
  /** Formülde `ingredient.dryingAlcohol === true` olan bileşen var mı? */
  hasDryingAlcohol: boolean;
  /** İlk kurutucu alkol bileşeninin 1 tabanlı INCI sıra numarası (yoksa null) */
  dryingAlcoholPosition: number | null;
  /** Formülde kozmetik silikon (SILICONE_SLUGS) bulunuyor mu? */
  hasSilicone: boolean;
  /** Formülde sülfat yüzey aktif (SULFATE_SLUGS) bulunuyor mu? */
  hasSulfate: boolean;
  /** Eşleşen bileşenler arasındaki en yüksek komedojenik değer (0–5) */
  maxComedogenic: 0 | 1 | 2 | 3 | 4 | 5;
  /** Katalog kartları için yalın olgu dilinde üretilmiş bulgu rozetleri */
  badges: FormulaFlagBadge[];
}

/**
 * Ayrıştırılmış INCI bileşen listesinden pazarlama iddiası içermeyen,
 * saf olguya dayalı formül bulgularını türetir.
 */
export function deriveFormulaFlags(
  parsed: ParsedIngredientItem[]
): FormulaFlags {
  if (parsed.length === 0) {
    return {
      hasFragrance: false,
      isFragranceFree: false,
      hasDryingAlcohol: false,
      dryingAlcoholPosition: null,
      hasSilicone: false,
      hasSulfate: false,
      maxComedogenic: 0,
      badges: [],
    };
  }

  let hasFragrance = false;
  let hasDryingAlcohol = false;
  let dryingAlcoholPosition: number | null = null;
  let hasSilicone = false;
  let hasSulfate = false;
  let maxComedogenic: 0 | 1 | 2 | 3 | 4 | 5 = 0;

  for (let idx = 0; idx < parsed.length; idx += 1) {
    const item = parsed[idx];
    const ing = item.ingredient;
    if (!ing) continue;

    if (ing.fragrance) {
      hasFragrance = true;
    }

    if (ing.dryingAlcohol && !hasDryingAlcohol) {
      hasDryingAlcohol = true;
      // ParsedIngredientItem.position 1 tabanlıdır; eksik/geçersizse dizi indeksinden türet
      dryingAlcoholPosition = item.position > 0 ? item.position : idx + 1;
    }

    if (SILICONE_SLUGS.has(ing.slug)) {
      hasSilicone = true;
    }

    if (SULFATE_SLUGS.has(ing.slug)) {
      hasSulfate = true;
    }

    if (ing.comedogenic > maxComedogenic) {
      maxComedogenic = ing.comedogenic;
    }
  }

  const isFragranceFree = !hasFragrance;
  const badges: FormulaFlagBadge[] = [];

  if (isFragranceFree) {
    badges.push({
      id: "fragrance-free",
      label: "Parfümsüz",
      tone: "positive",
    });
  } else {
    badges.push({
      id: "has-fragrance",
      label: "Parfüm içerir",
      tone: "caution",
    });
  }

  if (hasDryingAlcohol && dryingAlcoholPosition !== null) {
    badges.push({
      id: "drying-alcohol",
      label: `Kurutucu alkol içerir (${dryingAlcoholPosition}. sırada)`,
      tone: "caution",
    });
  }

  if (hasSilicone) {
    badges.push({
      id: "silicone",
      label: "Silikon içerir",
      tone: "neutral",
    });
  }

  if (hasSulfate) {
    badges.push({
      id: "sulfate",
      label: "Sülfat içerir",
      tone: "caution",
    });
  }

  badges.push({
    id: "comedogenic",
    label: `Komedojenik: ${maxComedogenic}/5`,
    tone: maxComedogenic >= 3 ? "caution" : "neutral",
  });

  return {
    hasFragrance,
    isFragranceFree,
    hasDryingAlcohol,
    dryingAlcoholPosition,
    hasSilicone,
    hasSulfate,
    maxComedogenic,
    badges,
  };
}
