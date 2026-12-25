import { CORE_COUNT } from "./constants";
import { normalizeInciKey } from "./normalize";
import type { Ingredient, MatchedField, ParsedIngredientItem } from "./types";

const NUMERIC_COMMA_PLACEHOLDER = "__NUM_COMMA__";

const OPTIONAL_TAIL_START_REGEX =
  /(?:^|[\s,.;])(?:\(\s*(?:\+\/-|±)\s*\)?|\[\s*(?:\+\/-|±)\s*\]?|\+\/-|±|(?:may\s+contain|peut\s+contenir|[iİı][çc]ereb[iİı]l[iİı]r)\b)/i;

const OPTIONAL_TAIL_PREFIX_REGEX =
  /^(?:[\s,.;:\-–—]+|\(\s*(?:\+\/-|±)\s*\)|\[\s*(?:\+\/-|±)\s*\]|\(\s*(?:\+\/-|±)|\+\/-|±|(?:may\s+contain|peut\s+contenir|[iİı][çc]ereb[iİı]l[iİı]r)\b)+/i;

export interface SplitInciSections {
  mainText: string;
  optionalText: string;
}

export interface ParsedInciWithOptional {
  items: ParsedIngredientItem[];
  optionalIngredients: string[];
}

function stripPercentageAnnotations(token: string): string {
  return token
    .replace(/\(\s*%?\s*\d+([.,]\d+)?\s*%?\s*\)/g, " ")
    .replace(/(^|\s)%\s*\d+([.,]\d+)?\b/g, " ")
    .replace(/\b\d+([.,]\d+)?\s*%(?=\s|$)/g, " ")
    .replace(/[*†‡]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stripLeadingHeader(rawText: string): string {
  return rawText
    .replace(
      /^\s*(?:[iİı][çc][iİı]ndek[iİı]ler|b[iİı]le[şs]enler|ingredients|[iİı]nc[iİı]\s+l[iİı]stes[iİı]|[iİı]nc[iİı])(?:\s*[:\-–—]\s*|\s+)/i,
      ""
    )
    .trim();
}

/**
 * "+/-", "(+/-)", "May contain", "Peut contenir", "İçerebilir" işaretlerinden
 * sonraki opsiyonel renklendirici kuyruğunu ana içerik listesinden ayırır.
 */
export function splitInciOptionalTail(rawText: string): SplitInciSections {
  const match = rawText.match(OPTIONAL_TAIL_START_REGEX);
  if (!match || typeof match.index !== "number") {
    return { mainText: rawText, optionalText: "" };
  }

  const mainText = rawText
    .slice(0, match.index)
    .replace(/[\s,.;:\-–—]+$/g, "")
    .trim();

  let optionalText = rawText
    .slice(match.index)
    .replace(OPTIONAL_TAIL_PREFIX_REGEX, "")
    .trim();

  const openCount = (optionalText.match(/\(/g) ?? []).length;
  const closeCount = (optionalText.match(/\)/g) ?? []).length;
  if (closeCount > openCount && optionalText.endsWith(")")) {
    optionalText = optionalText.slice(0, -1).trim();
  }

  return { mainText, optionalText };
}

function protectChemicalCommaPrefixes(text: string): string {
  return text.replace(/\b(\d),(\d)-/g, `$1${NUMERIC_COMMA_PLACEHOLDER}$2-`);
}

function splitOutsideParentheses(text: string): string[] {
  const protectedText = protectChemicalCommaPrefixes(text);
  const tokens: string[] = [];
  let current = "";
  let parenDepth = 0;

  for (let i = 0; i < protectedText.length; i += 1) {
    const ch = protectedText[i];

    if (ch === "(") {
      parenDepth += 1;
      current += ch;
      continue;
    }

    if (ch === ")") {
      if (parenDepth > 0) {
        parenDepth -= 1;
      }
      current += ch;
      continue;
    }

    if (
      parenDepth === 0 &&
      (ch === "," || ch === ";" || ch === "\r" || ch === "\n" || ch === "•")
    ) {
      const cleanedToken = current
        .replace(new RegExp(NUMERIC_COMMA_PLACEHOLDER, "g"), ",")
        .replace(/^[\s.\-–—*]+|[\s.]+$/g, "")
        .trim();
      if (cleanedToken.length > 0) {
        tokens.push(cleanedToken);
      }
      current = "";
      continue;
    }

    current += ch;
  }

  const trailingToken = current
    .replace(new RegExp(NUMERIC_COMMA_PLACEHOLDER, "g"), ",")
    .replace(/^[\s.\-–—*]+|[\s.]+$/g, "")
    .trim();
  if (trailingToken.length > 0) {
    tokens.push(trailingToken);
  }

  return tokens;
}

interface LookupEntry {
  ingredient: Ingredient;
  matchedBy: Exclude<MatchedField, null>;
}

const ingredientLookupCache = new WeakMap<
  Ingredient[],
  Map<string, LookupEntry>
>();

function buildIngredientLookup(ingredients: Ingredient[]): Map<string, LookupEntry> {
  const cached = ingredientLookupCache.get(ingredients);
  if (cached) {
    return cached;
  }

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

    const baseTr = ingredient.trName.split("(")[0]?.trim();
    if (baseTr) {
      const baseTrKey = normalizeInciKey(baseTr);
      if (baseTrKey && !map.has(baseTrKey)) {
        map.set(baseTrKey, { ingredient, matchedBy: "trName" });
      }
    }
  }

  ingredientLookupCache.set(ingredients, map);
  return map;
}

function matchSingleIngredient(
  rawToken: string,
  lookup: Map<string, LookupEntry>
): { cleaned: string; matchedBy: MatchedField; ingredient: Ingredient | null } {
  const stripped = stripPercentageAnnotations(rawToken);
  const cleaned = normalizeInciKey(stripped);

  if (!cleaned) {
    return { cleaned: "", matchedBy: null, ingredient: null };
  }

  const direct = lookup.get(cleaned);
  if (direct) {
    return {
      cleaned,
      matchedBy: direct.matchedBy,
      ingredient: direct.ingredient,
    };
  }

  const candidateParts = stripped
    .split(/[\/|()]/)
    .map((part) => normalizeInciKey(part))
    .filter((part) => part.length >= 2);

  for (const part of candidateParts) {
    const found = lookup.get(part);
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
 * `@/lib/data` bağımlılığı olmadan verilen sözlük listesiyle INCI metnini ve
 * opsiyonel renklendirici kuyruğunu (+/-) ayrıştırır.
 */
export function parseInciWithOptionalFromList(
  rawText: string,
  ingredients: Ingredient[]
): ParsedInciWithOptional {
  if (!rawText || !rawText.trim()) {
    return { items: [], optionalIngredients: [] };
  }

  const lookup = buildIngredientLookup(ingredients);
  const withoutHeader = stripLeadingHeader(rawText);
  const { mainText, optionalText } = splitInciOptionalTail(withoutHeader);

  const items = splitOutsideParentheses(mainText).map((raw, index) => {
    const { cleaned, matchedBy, ingredient } = matchSingleIngredient(raw, lookup);
    return {
      raw,
      cleaned,
      position: index + 1,
      isCore: index < CORE_COUNT,
      matched: ingredient !== null,
      matchedBy,
      ingredient,
    };
  });

  const optionalIngredients = optionalText
    ? splitOutsideParentheses(optionalText)
    : [];

  return { items, optionalIngredients };
}

/**
 * `@/lib/data` bağımlılığı olmadan verilen sözlük listesiyle INCI metnini ayrıştırır.
 */
export function parseInciFromList(
  rawText: string,
  ingredients: Ingredient[]
): ParsedIngredientItem[] {
  return parseInciWithOptionalFromList(rawText, ingredients).items;
}
