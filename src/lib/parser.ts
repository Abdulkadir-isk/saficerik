import { getAllIngredients } from "./data";
import {
  parseInciWithOptionalFromList,
  splitInciOptionalTail,
  type ParsedInciWithOptional,
  type SplitInciSections,
} from "./parserCore";
import type { Ingredient, ParsedIngredientItem } from "./types";

export { normalizeInciKey } from "./normalize";
export {
  splitInciOptionalTail,
  type ParsedInciWithOptional,
  type SplitInciSections,
};

/**
 * Ana INCI listesini ve varsa opsiyonel renklendirici kuyruğunu (+/- vb.) birlikte ayrıştırır.
 * Opsiyonel maddeler skor ve ANA sıralamasına dahil edilmez.
 */
export function parseInciWithOptional(
  rawText: string,
  customIngredients?: Ingredient[]
): ParsedInciWithOptional {
  if (!rawText || !rawText.trim()) {
    return { items: [], optionalIngredients: [] };
  }

  const ingredients = customIngredients ?? getAllIngredients();
  return parseInciWithOptionalFromList(rawText, ingredients);
}

/**
 * Virgül (,), noktalı virgül (;) veya satır sonu (\n) ile ayrılmış INCI metnini temizler,
 * sırasını korur, ilk 5 bileşeni isCore: true (ANA) olarak işaretler ve
 * inci / aliases / trName alanlarıyla büyük-küçük harf duyarsız eşleştirir.
 * Opsiyonel renklendirici kuyruğu (+/- vb.) ana listeye dahil edilmez.
 */
export function parseInci(
  rawText: string,
  customIngredients?: Ingredient[]
): ParsedIngredientItem[] {
  return parseInciWithOptional(rawText, customIngredients).items;
}
