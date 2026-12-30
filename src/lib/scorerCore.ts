import { normalizeInciKey } from "./normalize";
import type {
  BlacklistEntry,
  IngredientGroup,
  ParsedIngredientItem,
  RiskLevel,
  ScoredIngredientItem,
  ScoreOptions,
  ScoreResult,
  ScoreWarning,
  UnmatchedIngredientInfo,
  UnreliabilityReason,
} from "./types";

const BENEFICIAL_CATEGORIES = new Set([
  "Aktif Bileşen",
  "Nemlendirici",
  "Bariyer Onarıcı",
  "Yatıştırıcı",
  "Antioksidan",
  "Eksfoliyan",
  "UV Filtresi",
]);

export const OILY_SYNERGY_SLUGS = new Set([
  "niacinamide",
  "salicylic-acid",
  "capryloyl-salicylic-acid",
  "betaine-salicylate",
  "zinc-pca",
  "zinc-gluconate",
  "azelaic-acid",
  "potassium-azeloyl-diglycinate",
  "centella-asiatica-extract",
  "asiaticoside",
  "centella-asiatica-leaf-water",
]);

export const DRY_SENSITIVE_SYNERGY_SLUGS = new Set([
  "ceramide-np",
  "ceramide-ap",
  "ceramide-eop",
  "panthenol",
  "squalane",
  "centella-asiatica-extract",
  "asiaticoside",
  "centella-asiatica-leaf-water",
  "beta-glucan",
  "sodium-carboxymethyl-beta-glucan",
  "allantoin",
  "bisabolol",
  "chamomilla-recutita-flower-extract",
  "glycerin",
  "butyrospermum-parkii-butter",
]);

export const COMBO_SYNERGY_SLUGS = new Set([
  "niacinamide",
  "sodium-hyaluronate",
  "hyaluronic-acid",
  "hydrolyzed-hyaluronic-acid",
  "panthenol",
  "zinc-pca",
  "zinc-gluconate",
  "squalane",
  "centella-asiatica-extract",
  "asiaticoside",
  "centella-asiatica-leaf-water",
]);

export const STRONG_ACTIVES_FOR_SENSITIVE = new Set([
  "retinol",
  "retinal",
  "glycolic-acid",
  "salicylic-acid",
  "benzoyl-peroxide",
  "sodium-lauryl-sulfate",
  "melaleuca-alternifolia-leaf-oil",
]);

export const FRAGRANCE_BLACKLIST_SLUG = "parfum";

/**
 * AB (EU) 2023/1545 kapsamında tek bir parfüm bileşiminden gelen çoklu orta riskli
 * koku alerjeni beyanlarının skoru orantısız sıfırlamasını önleyen temel ceza tavanı.
 */
export const FRAGRANCE_MED_PENALTY_CAP = 13;

export const SULFATE_BLACKLIST_SLUGS = new Set([
  "sodium-lauryl-sulfate",
  "sodium-laureth-sulfate",
  "ammonium-laureth-sulfate",
  "sodium-coco-sulfate",
  "ammonium-lauryl-sulfate",
  "sodium-myreth-sulfate",
]);

/**
 * Kara listede alt dize (substring) eşleşmesi için gereken minimum karakter uzunluğu.
 * Daha kısa terimler ("su", "tuz", "asit", "yağ", "bha" vb.) yalnızca tam eşleşmede çalışır.
 */
export const MIN_PARTIAL_TERM_LENGTH = 5;

/**
 * normalizeInciKey çıktısıyla birebir eşleşen ve >= 5 karakterli genel terimler.
 * Bu terimler tam eşleşmede çalışır ancak ilgisiz bileşenleri yanlışlıkla yakalamamak için
 * alt dize (substring) eşleşmesi yapmaz.
 */
export const GENERIC_BLACKLIST_TERMS = new Set([
  "alkol",
  "alcohol",
  "yagli",
  "butter",
  "fragrance",
  "water",
  "vitamin",
  "ekstrakt",
  "extract",
  "essence",
  "color",
  "pigment",
  "madde",
  "icerik",
  "ingredient",
  "kimyasal",
  "dogal",
  "natural",
  "organik",
  "organic",
]);

/**
 * Kara liste teriminin bir aday INCI/Türkçe ad/alias değeriyle eşleşip eşleşmediğini kontrol eder.
 * - Her iki taraf normalizeInciKey ile karşılaştırılır.
 * - Tam eşleşme her uzunlukta geçerlidir.
 * - Alt dize eşleşmesi yalnızca >= MIN_PARTIAL_TERM_LENGTH ve genel terim değilse çalışır.
 */
export function blacklistTermMatchesCandidate(
  termKey: string,
  candidateKey: string
): boolean {
  const normalizedTerm = normalizeInciKey(termKey);
  const normalizedCandidate = normalizeInciKey(candidateKey);

  if (!normalizedTerm || !normalizedCandidate) {
    return false;
  }

  if (normalizedCandidate === normalizedTerm) {
    return true;
  }

  if (
    normalizedTerm.length < MIN_PARTIAL_TERM_LENGTH ||
    GENERIC_BLACKLIST_TERMS.has(normalizedTerm)
  ) {
    return false;
  }

  return normalizedCandidate.includes(normalizedTerm);
}

function escalateRisk(current: RiskLevel, target: RiskLevel): RiskLevel {
  const rank: Record<RiskLevel, number> = { low: 0, med: 1, high: 2 };
  return rank[target] > rank[current] ? target : current;
}

function getVerdictLabel(score: number): string {
  if (score >= 85) return "Yüksek Cilt Uyumu";
  if (score >= 75) return "İyi Uyum";
  if (score >= 55) return "Orta Uyum — Dikkat Gerektirir";
  return "Düşük Uyum — Temiz Alternatif Önerilir";
}

function isFragranceBlacklistRule(entry: BlacklistEntry): boolean {
  if (entry.matcher === "fragrance" || entry.slug === FRAGRANCE_BLACKLIST_SLUG) {
    return true;
  }
  return entry.terms.some((term) => {
    const key = normalizeInciKey(term);
    return key === "parfum" || key === "fragrance" || key === "aroma";
  });
}

function formatMatchedItemName(item: ParsedIngredientItem): string {
  const trimmedRaw = item.raw.trim();
  const ing = item.ingredient;
  if (!ing) {
    return trimmedRaw;
  }
  if (normalizeInciKey(trimmedRaw) === normalizeInciKey(ing.inci)) {
    return ing.inci;
  }
  return trimmedRaw || ing.inci;
}

function findMatchingBlacklistEntries(
  item: ParsedIngredientItem,
  blacklist: BlacklistEntry[]
): BlacklistEntry[] {
  if (blacklist.length === 0) return [];

  const ing = item.ingredient;
  const candidateKeys: string[] = [];

  if (item.cleaned) {
    candidateKeys.push(item.cleaned);
  }
  if (ing) {
    candidateKeys.push(normalizeInciKey(ing.inci));
    candidateKeys.push(normalizeInciKey(ing.trName));
    for (const alias of ing.aliases) {
      candidateKeys.push(normalizeInciKey(alias));
    }
  }

  const matches: BlacklistEntry[] = [];

  for (const entry of blacklist) {
    if (isFragranceBlacklistRule(entry) && ing?.fragrance) {
      matches.push(entry);
      continue;
    }

    if (entry.slug && ing?.slug === entry.slug) {
      matches.push(entry);
      continue;
    }

    if (entry.matcher === "dryingAlcohol" && ing?.dryingAlcohol) {
      matches.push(entry);
      continue;
    }

    if (
      entry.matcher === "sulfate" &&
      ing?.slug !== undefined &&
      SULFATE_BLACKLIST_SLUGS.has(ing.slug)
    ) {
      matches.push(entry);
      continue;
    }

    let termMatched = false;
    for (const rawTerm of entry.terms) {
      const termKey = normalizeInciKey(rawTerm);
      if (!termKey) continue;

      // Genel "alkol / alcohol" kelimesi kurutucu olmayan faydalı yağ alkollerini yanlışlıkla yakalamasın
      if (
        ing &&
        !ing.dryingAlcohol &&
        (termKey === "alkol" || termKey === "alcohol")
      ) {
        continue;
      }

      for (const candidate of candidateKeys) {
        if (blacklistTermMatchesCandidate(termKey, candidate)) {
          termMatched = true;
          break;
        }
      }

      if (termMatched) {
        break;
      }
    }

    if (termMatched) {
      matches.push(entry);
    }
  }

  return matches;
}

interface AggregatedBlacklistHit {
  entry: BlacklistEntry;
  matchedNames: string[];
  seenNameKeys: Set<string>;
  hasCore: boolean;
  firstSlug?: string;
}

/**
 * `@/lib/data` bağımlılığı olmadan önceden ayrıştırılmış bileşen listesini puanlar.
 */
export function scoreParsedIngredients(
  parsedItems: ParsedIngredientItem[],
  options: ScoreOptions = { profile: "combo", fragranceFree: false }
): ScoreResult {
  const { profile, fragranceFree = false } = options;
  const activeBlacklist = options.blacklist ?? [];

  if (parsedItems.length === 0) {
    return {
      score: 0,
      isReliable: false,
      unreliabilityReason: "empty",
      unmatchedIngredients: [],
      verdict: "İçerik Listesi Boş",
      suggestAlternatives: false,
      profile,
      fragranceFree,
      counts: {
        total: 0,
        matched: 0,
        unmatched: 0,
        core: 0,
        coreMatched: 0,
        coreUnmatched: 0,
        beneficial: 0,
        base: 0,
        caution: 0,
      },
      warnings: [],
      items: [],
    };
  }

  let rawScore = 82;
  let totalPositiveBonus = 0;
  let fragrancePenaltyApplied = false;
  let sensitiveFragrancePenaltyApplied = false;
  let fragranceMedPenaltyCount = 0;
  let fragranceMedPenaltyTotal = 0;
  const chargedPenaltySlugs = new Set<string>();
  const warnings: ScoreWarning[] = [];
  const seenWarningKeys = new Set<string>();

  const blacklistHitsByRule = new Map<string, AggregatedBlacklistHit>();

  const recordBlacklistHit = (
    entry: BlacklistEntry,
    item: ParsedIngredientItem,
    isCore: boolean
  ) => {
    const displayItemName = formatMatchedItemName(item);
    const nameKey =
      normalizeInciKey(displayItemName) || displayItemName.toLowerCase();

    const existing = blacklistHitsByRule.get(entry.id);
    if (!existing) {
      rawScore -= 20;
      blacklistHitsByRule.set(entry.id, {
        entry,
        matchedNames: [displayItemName],
        seenNameKeys: new Set([nameKey]),
        hasCore: isCore,
        firstSlug: item.ingredient?.slug,
      });
    } else {
      if (!existing.seenNameKeys.has(nameKey)) {
        existing.seenNameKeys.add(nameKey);
        existing.matchedNames.push(displayItemName);
      }
      if (isCore) {
        existing.hasCore = true;
      }
      if (!existing.firstSlug && item.ingredient?.slug) {
        existing.firstSlug = item.ingredient.slug;
      }
    }
  };

  const addWarning = (key: string, warning: ScoreWarning) => {
    if (!seenWarningKeys.has(key)) {
      seenWarningKeys.add(key);
      warnings.push(warning);
    }
  };

  const scoredItems: ScoredIngredientItem[] = parsedItems.map((item) => {
    const isCore = item.isCore;
    const ing = item.ingredient;
    const matchedBlacklistEntries = findMatchingBlacklistEntries(
      item,
      activeBlacklist
    );
    const isBlacklisted = matchedBlacklistEntries.length > 0;
    const blacklistLabel = isBlacklisted
      ? matchedBlacklistEntries.map((entry) => entry.label).join(", ")
      : undefined;

    if (!ing) {
      if (isBlacklisted) {
        for (const entry of matchedBlacklistEntries) {
          recordBlacklistHit(entry, item, isCore);
        }

        return {
          ...item,
          isCore,
          group: "caution",
          effectiveRisk: "high",
          reasons: [`Kişisel kara listenizde (${blacklistLabel})`],
          blacklisted: true,
          blacklistLabel,
        };
      }

      return {
        ...item,
        isCore,
        group: "base",
        effectiveRisk: "low",
        reasons: [],
      };
    }

    let effectiveRisk: RiskLevel = ing.risk;
    const reasons: string[] = [];
    const coreWeight = isCore ? 1.35 : 1;
    const isFirstSlugOccurrence = !chargedPenaltySlugs.has(ing.slug);
    if (isFirstSlugOccurrence) {
      chargedPenaltySlugs.add(ing.slug);
    }

    if (isBlacklisted) {
      effectiveRisk = "high";
      for (const entry of matchedBlacklistEntries) {
        recordBlacklistHit(entry, item, isCore);
      }
      reasons.push(`Kişisel kara listenizde (${blacklistLabel})`);
    }

    if (ing.risk === "high") {
      if (isFirstSlugOccurrence) {
        rawScore -= 14 * coreWeight;
      }
      reasons.push("Yüksek dikkat gerektiren bileşen");
      addWarning(`high-${ing.slug}`, {
        severity: "high",
        title: `${ing.trName} — Yüksek Dikkat`,
        description: ing.note,
        ingredientSlug: ing.slug,
        ingredientName: ing.trName,
        isCore,
      });
    } else if (ing.risk === "med") {
      if (isFirstSlugOccurrence) {
        if (ing.fragrance) {
          const basePenalty =
            fragranceMedPenaltyCount === 0 ? 5 * coreWeight : 2 * coreWeight;
          const remainingCap = Math.max(
            0,
            FRAGRANCE_MED_PENALTY_CAP - fragranceMedPenaltyTotal
          );
          const appliedPenalty = Math.min(basePenalty, remainingCap);
          rawScore -= appliedPenalty;
          fragranceMedPenaltyTotal += appliedPenalty;
          fragranceMedPenaltyCount += 1;
        } else {
          rawScore -= 5 * coreWeight;
        }
      }
      reasons.push("Orta düzey dikkat gerektiren bileşen");
    }

    if (ing.fragrance) {
      const coveredByBlacklist = matchedBlacklistEntries.some(
        isFragranceBlacklistRule
      );

      if (fragranceFree && !coveredByBlacklist) {
        effectiveRisk = escalateRisk(effectiveRisk, "high");
        if (!fragrancePenaltyApplied) {
          rawScore -= 20;
          fragrancePenaltyApplied = true;
        }
        reasons.push("Parfümsüz tercihinize aykırı koku bileşeni");
        addWarning(`frag-pref-${ing.slug}`, {
          severity: "high",
          title: `Parfüm / Koku Alerjeni Tespit Edildi (${ing.trName})`,
          description:
            "Parfümsüz Tercihi açık: Bu formül parfüm veya beyan zorunlu koku alerjeni içeriyor.",
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      } else if (!coveredByBlacklist) {
        reasons.push("Koku bileşeni / hassasiyet potansiyeli");
      }
    }

    if (profile === "pregnant") {
      if (!ing.pregnancySafe) {
        effectiveRisk = "high";
        if (isFirstSlugOccurrence) {
          rawScore -= 26 * coreWeight;
        }
        reasons.push(
          "Hamilelik/emzirmede dikkat: kullanmadan önce hekime danışın"
        );
        addWarning(`preg-${ing.slug}`, {
          severity: "high",
          title: `Hamilelik / Emzirme Uyarısı: ${ing.trName}`,
          description: `${ing.trName} (${ing.inci}) — hamilelik/emzirmede dikkat: kullanmadan önce hekime danışın.`,
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      }
    }

    if (profile === "oily") {
      if (ing.comedogenic >= 4) {
        effectiveRisk = escalateRisk(effectiveRisk, "high");
        if (isFirstSlugOccurrence) {
          rawScore -= isCore ? 20 : 15;
        }
        reasons.push(
          `Gözenek tıkama riski yüksek (Komedojenik: ${ing.comedogenic}/5)`
        );
        addWarning(`comedo-${ing.slug}`, {
          severity: "high",
          title: `Gözenek Tıkama Riski: ${ing.trName} (${ing.comedogenic}/5)`,
          description: `Yağlı ve akneye yatkın ciltlerde komedojenik değeri yüksek (${ing.comedogenic}/5) bileşenler siyah nokta ve kapalı komedon oluşturabilir.`,
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      } else if (ing.comedogenic === 3) {
        effectiveRisk = escalateRisk(effectiveRisk, "med");
        if (isFirstSlugOccurrence) {
          rawScore -= isCore ? 10 : 7;
        }
        reasons.push("Orta düzey komedojenik potansiyel (3/5)");
        addWarning(`comedo-med-${ing.slug}`, {
          severity: "med",
          title: `Orta Komedojenik Değer: ${ing.trName} (3/5)`,
          description:
            "Sivilceye çok yatkın bölgelerde yoğun kullanımda gözenekleri ağırlaştırabilir.",
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      }

      if (
        isFirstSlugOccurrence &&
        OILY_SYNERGY_SLUGS.has(ing.slug) &&
        !isBlacklisted
      ) {
        totalPositiveBonus += isCore ? 4 : 2.5;
      }
    }

    if (profile === "dry_sensitive") {
      if (ing.dryingAlcohol) {
        effectiveRisk = escalateRisk(effectiveRisk, "high");
        if (isFirstSlugOccurrence) {
          rawScore -= isCore ? 20 : 13;
        }
        reasons.push("Kuru ve hassas cilt bariyerini kurutabilen uçucu alkol");
        addWarning(`alcohol-${ing.slug}`, {
          severity: isCore ? "high" : "med",
          title: `Kurutucu Alkol Uyarısı: ${ing.trName}`,
          description: isCore
            ? "İlk 5 ana bileşen arasında yer alan denatüre alkol, kuru ve hassas ciltlerde nem kaybını ve gerginliği artırabilir."
            : "Formülde uçucu alkol bulunuyor; bariyeri hassas ciltlerde nemlendiriciyle desteklenmelidir.",
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      }

      if (ing.fragrance) {
        effectiveRisk = escalateRisk(effectiveRisk, "med");
        if (!sensitiveFragrancePenaltyApplied) {
          rawScore -= 9;
          sensitiveFragrancePenaltyApplied = true;
        }
        reasons.push(
          "Kuru ve hassas ciltte kızarıklık veya batma tetikleyebilir"
        );
        addWarning(`sens-frag-${ing.slug}`, {
          severity: "med",
          title: `Hassas Ciltte Koku Uyarısı: ${ing.trName}`,
          description:
            "Kuru ve hassas cilt tipinde parfüm ve koku alerjenleri kızarıklık veya batma tetikleyebilir.",
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      }

      if (STRONG_ACTIVES_FOR_SENSITIVE.has(ing.slug)) {
        effectiveRisk = escalateRisk(effectiveRisk, "med");
        if (isFirstSlugOccurrence) {
          rawScore -= 7;
        }
        reasons.push("Hassas ciltte kademeli alıştırma gerektirir");
        addWarning(`sens-active-${ing.slug}`, {
          severity: "med",
          title: `Güçlü Aktif / Yüzey Aktif: ${ing.trName}`,
          description:
            "Hassas ciltlerde güçlü soyucu veya arındırıcı bileşenler haftada 1–2 kez düşük sıklıkla denenmelidir.",
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      }

      if (
        isFirstSlugOccurrence &&
        DRY_SENSITIVE_SYNERGY_SLUGS.has(ing.slug) &&
        !isBlacklisted
      ) {
        totalPositiveBonus += isCore ? 3.5 : 2;
      }
    }

    if (profile === "combo") {
      if (ing.comedogenic >= 4) {
        effectiveRisk = escalateRisk(effectiveRisk, "med");
        if (isFirstSlugOccurrence) {
          rawScore -= isCore ? 12 : 8;
        }
        reasons.push(`T bölgesinde gözenek tıkayabilir (${ing.comedogenic}/5)`);
        addWarning(`combo-comedo-${ing.slug}`, {
          severity: "med",
          title: `Karma Cilt T Bölgesi Uyarısı: ${ing.trName}`,
          description: `Komedojenik skoru yüksek (${ing.comedogenic}/5) olduğu için yağlı T bölgesinde parlama ve tıkanıklık yapabilir.`,
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      }

      if (ing.dryingAlcohol && isCore) {
        effectiveRisk = escalateRisk(effectiveRisk, "med");
        if (isFirstSlugOccurrence) {
          rawScore -= 10;
        }
        reasons.push("İlk 5 sırada uçucu alkol yanak bölgesini kurutabilir");
        addWarning(`combo-alc-${ing.slug}`, {
          severity: "med",
          title: `Ana Bileşenlerde Uçucu Alkol (${ing.trName})`,
          description:
            "İlk 5 sırada bulunan denatüre alkol karma cildin kuru bölgelerinde gerginlik yaratabilir.",
          ingredientSlug: ing.slug,
          ingredientName: ing.trName,
          isCore,
        });
      }

      if (
        isFirstSlugOccurrence &&
        COMBO_SYNERGY_SLUGS.has(ing.slug) &&
        !isBlacklisted
      ) {
        totalPositiveBonus += isCore ? 3 : 2;
      }
    }

    let group: IngredientGroup = "base";
    if (
      isBlacklisted ||
      effectiveRisk === "high" ||
      effectiveRisk === "med" ||
      reasons.length > 0
    ) {
      group = "caution";
    } else if (BENEFICIAL_CATEGORIES.has(ing.category)) {
      group = "beneficial";
      if (isFirstSlugOccurrence) {
        totalPositiveBonus += isCore ? 3.5 : 1.5;
      }
    }

    return {
      ...item,
      isCore,
      group,
      effectiveRisk,
      reasons,
      blacklisted: isBlacklisted,
      blacklistLabel,
    };
  });

  for (const [ruleId, hit] of blacklistHitsByRule.entries()) {
    const joinedNames = hit.matchedNames.join(", ");
    addWarning(`blacklist-rule-${ruleId}`, {
      severity: "high",
      isBlacklist: true,
      title: `Kişisel Kara Listenizde (${hit.entry.label}): ${joinedNames}`,
      description:
        hit.matchedNames.length > 1
          ? `Kara listenizdeki "${hit.entry.label}" kuralıyla eşleşen ${hit.matchedNames.length} bileşen tespit edildi; skordan toplam 1 kez -20 puan düşüldü.`
          : `Kara listenize eklediğiniz "${hit.entry.label}" bileşeni formülde tespit edildi; skordan -20 puan düşüldü.`,
      ingredientSlug: hit.firstSlug,
      ingredientName: joinedNames,
      isCore: hit.hasCore,
    });
  }

  rawScore += 18 * (1 - Math.exp(-totalPositiveBonus / 18));

  const finalScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  const severityOrder: Record<ScoreWarning["severity"], number> = {
    high: 0,
    med: 1,
  };
  warnings.sort((a, b) => {
    if (Boolean(a.isBlacklist) !== Boolean(b.isBlacklist)) {
      return a.isBlacklist ? -1 : 1;
    }
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  const totalCount = scoredItems.length;
  const beneficialCount = scoredItems.filter(
    (i) => i.group === "beneficial"
  ).length;
  const baseCount = scoredItems.filter((i) => i.group === "base").length;
  const cautionCount = scoredItems.filter((i) => i.group === "caution").length;
  const matchedCount = scoredItems.filter((i) => i.matched).length;
  const coreItems = scoredItems.filter((i) => i.isCore);
  const coreCount = coreItems.length;
  const coreMatchedCount = coreItems.filter((i) => i.matched).length;
  const coreUnmatchedCount = coreCount - coreMatchedCount;

  const unmatchedIngredients: UnmatchedIngredientInfo[] = scoredItems
    .filter((i) => !i.matched)
    .map((i) => ({
      raw: i.raw.trim() || i.cleaned,
      position: i.position,
      isCore: i.isCore,
    }));

  const isLowMatchRatio = matchedCount * 2 < totalCount;
  const hasUnmatchedCore = coreUnmatchedCount > 0;
  const isReliable = !isLowMatchRatio && !hasUnmatchedCore;

  let unreliabilityReason: UnreliabilityReason | undefined;
  if (isLowMatchRatio && hasUnmatchedCore) {
    unreliabilityReason = "both";
  } else if (hasUnmatchedCore) {
    unreliabilityReason = "unmatched_core";
  } else if (isLowMatchRatio) {
    unreliabilityReason = "low_match_ratio";
  }

  return {
    score: finalScore,
    isReliable,
    unreliabilityReason,
    unmatchedIngredients,
    verdict: isReliable
      ? getVerdictLabel(finalScore)
      : "Güvenilir skor üretilemedi",
    suggestAlternatives: isReliable && finalScore < 75,
    profile,
    fragranceFree,
    counts: {
      total: totalCount,
      matched: matchedCount,
      unmatched: totalCount - matchedCount,
      core: coreCount,
      coreMatched: coreMatchedCount,
      coreUnmatched: coreUnmatchedCount,
      beneficial: beneficialCount,
      base: baseCount,
      caution: cautionCount,
    },
    warnings,
    items: scoredItems,
  };
}
