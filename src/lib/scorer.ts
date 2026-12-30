import { parseInci } from "./parser";
import { scoreParsedIngredients } from "./scorerCore";
import type { ParsedIngredientItem, ScoreOptions, ScoreResult } from "./types";

export {
  blacklistTermMatchesCandidate,
  COMBO_SYNERGY_SLUGS,
  DRY_SENSITIVE_SYNERGY_SLUGS,
  FRAGRANCE_BLACKLIST_SLUG,
  FRAGRANCE_MED_PENALTY_CAP,
  GENERIC_BLACKLIST_TERMS,
  MIN_PARTIAL_TERM_LENGTH,
  OILY_SYNERGY_SLUGS,
  scoreParsedIngredients,
  STRONG_ACTIVES_FOR_SENSITIVE,
  SULFATE_BLACKLIST_SLUGS,
} from "./scorerCore";

/**
 * 4 cilt profili (oily, dry_sensitive, combo, pregnant), fragranceFree tercihi ve
 * kişisel kara listeye (saficerik_blacklist) göre 0–100 cilt uyum skoru, öne çıkan uyarı
 * listesi, faydalı/temel/dikkat sayımları ve ilk 5 sıra için isCore: true bilgisini hesaplar.
 */
export function scoreIngredients(
  input: string | ParsedIngredientItem[],
  options: ScoreOptions = { profile: "combo", fragranceFree: false }
): ScoreResult {
  const parsedItems = typeof input === "string" ? parseInci(input) : input;
  return scoreParsedIngredients(parsedItems, options);
}
