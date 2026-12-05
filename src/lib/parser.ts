import { getAllIngredients } from "./data";
import type { Ingredient, MatchedField, ParsedIngredientItem } from "./types";

const NUMERIC_COMMA_PLACEHOLDER = "__NUM_COMMA__";

/**
 * Türkçe ve İngilizce karakterleri (özellikle İ/I/ı/i farkını) güvenli biçimde
 * tek bir küçük harf arama anahtarına dönüştürür.
 */
export function normalizeInciKey(input: string): string {
  return input
    .replace(/[İIı]/g, "i")
    .normalize("NFKD")
    .replace(/\u0307/g, "")
    .toLowerCase()
    .replace(/%/g, " ")
    .replace(/\b\d+(\.\d+)?\s*(mg|ml|ppm)?\b/g, (match) => {
      // "1,2-hexanediol" veya "c10-30" veya "peg-100" veya "b5" gibi kimyasal kodları koru
      return match;
    })
    .replace(/^[\s*•·\-–—.:;()[\]]+|[\s*•·\-–—.:;()[\]]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Yüzde ifadelerini (ör. "Niacinamide %5", "%10 Glycolic Acid") temizleyip
 * saf madde adını döndürür.
 */
function stripPercentageAnnotations(token: string): string {
  return token
    .replace(/\(\s*%?\s*\d+([.,]\d+)?\s*%?\s*\)/g, " ")
    .replace(/(^|\s)%\s*\d+([.,]\d+)?\b/g, " ")
    .replace(/\b\d+([.,]\d+)?\s*%(?=\s|$)/g, " ")
    .replace(/[*†‡]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Etiket metninin başındaki "İçindekiler:", "Ingredients:", "INCI:" gibi
 * başlık öneklerini kaldırır.
 */
function stripLeadingHeader(rawText: string): string {
  return rawText
    .replace(
      /^\s*(içindekiler|icindekiler|bileşenler|bilesenler|ingredients|inci\s*listesi|inci)\s*[:\-–—]\s*/i,
      ""
    )
    .trim();
}

interface LookupEntry {
  ingredient: Ingredient;
  matchedBy: Exclude<MatchedField, null>;
}

/**
 * Hızlı ve deterministik eşleştirme için bellekte arama haritası üretir.
 * Öncelik sırası: inci -> alias -> trName
 */
function buildIngredientLookup(ingredients: Ingredient[]): Map<string, LookupEntry> {
  const map = new Map<string, LookupEntry>();

  for (const ingredient of ingredients) {
    const inciKey = normalizeInciKey(ingredient.inci);
    if (inciKey && !map.has(inciKey)) {
      map.set(inciKey, { ingredient, matchedBy: "inci" });
    }
  }

  for (const ingredient of ingredients) {
    for (const alias of ingredient.aliases) {
      const aliasKey = normalizeInciKey(alias);
      if (aliasKey && !map.has(aliasKey)) {
        map.set(aliasKey, { ingredient, matchedBy: "alias" });
      }
    }
  }

  for (const ingredient of ingredients) {
    const fullTrKey = normalizeInciKey(ingredient.trName);
    if (fullTrKey && !map.has(fullTrKey)) {
      map.set(fullTrKey, { ingredient, matchedBy: "trName" });
    }

    // Parantez içi açıklama varsa yalın Türkçe adı da eşleştir (ör. "Pantenol (Provitamin B5)" -> "pantenol")
    const baseTr = ingredient.trName.split("(")[0]?.trim();
    if (baseTr) {
      const baseTrKey = normalizeInciKey(baseTr);
      if (baseTrKey && !map.has(baseTrKey)) {
        map.set(baseTrKey, { ingredient, matchedBy: "trName" });
      }
    }
  }

  return map;
}

/**
 * Tek bir madde dizgesini veritabanında arar.
 * Tam eşleşme bulunamazsa "Aqua / Water" veya "Parfum (Fragrance)" gibi
 * çoklu yazımların alt parçalarını dener.
 */
export function matchSingleIngredient(
  rawToken: string,
  lookup?: Map<string, LookupEntry>
): { cleaned: string; matchedBy: MatchedField; ingredient: Ingredient | null } {
  const activeLookup = lookup ?? buildIngredientLookup(getAllIngredients());
  const stripped = stripPercentageAnnotations(rawToken);
  const cleaned = normalizeInciKey(stripped);

  if (!cleaned) {
    return { cleaned: "", matchedBy: null, ingredient: null };
  }

  const direct = activeLookup.get(cleaned);
  if (direct) {
    return {
      cleaned,
      matchedBy: direct.matchedBy,
      ingredient: direct.ingredient,
    };
  }

  // "Aqua / Water / Eau" veya "Parfum (Fragrance)" gibi birleşik etiket yazımlarını çöz
  const candidateParts = stripped
    .split(/[\/|()]/)
    .map((part) => normalizeInciKey(part))
    .filter((part) => part.length >= 2);

  for (const part of candidateParts) {
    const found = activeLookup.get(part);
    if (found) {
      return {
        cleaned,
        matchedBy: found.matchedBy,
        ingredient: found.ingredient,
      };
    }
  }

  return { cleaned, matchedBy: null, ingredient: null };
}

/**
 * Virgül (,), noktalı virgül (;) veya satır sonu (\n) ile ayrılmış INCI metnini temizler,
 * sırasını korur, ilk 5 bileşeni isCore: true (ANA) olarak işaretler ve
 * inci / aliases / trName alanlarıyla büyük-küçük harf duyarsız eşleştirir.
 */
export function parseInci(
  rawText: string,
  customIngredients?: Ingredient[]
): ParsedIngredientItem[] {
  if (!rawText || !rawText.trim()) {
    return [];
  }

  const ingredients = customIngredients ?? getAllIngredients();
  const lookup = buildIngredientLookup(ingredients);

  const withoutHeader = stripLeadingHeader(rawText);

  // "1,2-Hexanediol", "1,3-Propanediol" gibi kimyasal adlardaki rakam arası virgülü koru
  const protectedText = withoutHeader.replace(
    /(\d),(\d)/g,
    `$1${NUMERIC_COMMA_PLACEHOLDER}$2`
  );

  const rawTokens = protectedText
    .split(/[,;\r\n•]+/)
    .map((token) =>
      token
        .replace(new RegExp(NUMERIC_COMMA_PLACEHOLDER, "g"), ",")
        .replace(/^[\s.\-–—*]+|[\s.]+$/g, "")
        .trim()
    )
    .filter((token) => token.length > 0);

  return rawTokens.map((raw, index) => {
    const { cleaned, matchedBy, ingredient } = matchSingleIngredient(raw, lookup);
    return {
      raw,
      cleaned,
      position: index + 1,
      isCore: index < 5,
      matched: ingredient !== null,
      matchedBy,
      ingredient,
    };
  });
}

/**
 * Sözlük ve arama kutuları için hem Türkçe ad (trName), hem INCI, hem de aliases
 * üzerinden büyük/küçük harf duyarsız arama yapar.
 */
export function searchIngredients(
  query: string,
  customIngredients?: Ingredient[]
): Ingredient[] {
  const ingredients = customIngredients ?? getAllIngredients();
  const normalizedQuery = normalizeInciKey(query);

  if (!normalizedQuery) {
    return ingredients;
  }

  return ingredients.filter((item) => {
    if (normalizeInciKey(item.trName).includes(normalizedQuery)) return true;
    if (normalizeInciKey(item.inci).includes(normalizedQuery)) return true;
    if (item.aliases.some((alias) => normalizeInciKey(alias).includes(normalizedQuery))) {
      return true;
    }
    if (normalizeInciKey(item.category).includes(normalizedQuery)) return true;
    return false;
  });
}
