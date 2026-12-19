import { describe, expect, it } from "vitest";
import { getAllIngredients, getAllProducts } from "@/lib/data";
import { parseInci } from "@/lib/parser";
import { scoreIngredients } from "@/lib/scorer";
import { QUICK_BLACKLIST_PRESETS } from "@/lib/storage";
import type {
  BlacklistEntry,
  ParsedIngredientItem,
  SkinProfile,
} from "@/lib/types";

const products = getAllProducts();
const ingredients = getAllIngredients();
const parfumPreset = QUICK_BLACKLIST_PRESETS.find(
  (preset) => preset.id === "preset-parfum"
)!;
const PROFILES: SkinProfile[] = ["oily", "dry_sensitive", "combo", "pregnant"];

describe("scorer fragrance penalties (B)", () => {
  const multiFragranceProducts = products.filter((product) => {
    const parsed = parseInci(product.inci, ingredients);
    return parsed.filter((item) => item.ingredient?.fragrance).length >= 3;
  });

  it("finds catalog products with at least 3 fragrance ingredients", () => {
    expect(multiFragranceProducts.length).toBeGreaterThanOrEqual(3);
  });

  it("applies fragranceFree penalty once (-20) matching preset-parfum blacklist in combo profile", () => {
    for (const product of multiFragranceProducts) {
      const ffScore = scoreIngredients(product.inci, {
        profile: "combo",
        fragranceFree: true,
      }).score;
      const blScore = scoreIngredients(product.inci, {
        profile: "combo",
        blacklist: [parfumPreset],
      }).score;

      expect(ffScore, `${product.slug}: fragranceFree vs blacklist`).toBe(
        blScore
      );
    }
  });

  it("does not double-penalize when fragranceFree and parfum blacklist are both active", () => {
    for (const product of multiFragranceProducts) {
      const ffScore = scoreIngredients(product.inci, {
        profile: "combo",
        fragranceFree: true,
      }).score;
      const bothScore = scoreIngredients(product.inci, {
        profile: "combo",
        fragranceFree: true,
        blacklist: [parfumPreset],
      }).score;

      expect(bothScore, `${product.slug}: both vs fragranceFree`).toBe(ffScore);
    }
  });

  it("applies dry_sensitive fragrance penalty (-9) only once per product", () => {
    const syntheticItems: ParsedIngredientItem[] = [
      {
        raw: "Aqua",
        cleaned: "aqua",
        position: 1,
        isCore: true,
        matched: true,
        matchedBy: "inci",
        ingredient: {
          slug: "aqua",
          inci: "Aqua",
          aliases: [],
          trName: "Su",
          category: "Çözücü",
          role: "Baz",
          risk: "low",
          comedogenic: 0,
          pregnancySafe: true,
          fragrance: false,
          dryingAlcohol: false,
          note: "Su",
        },
      },
      ...[1, 2, 3].map(
        (n): ParsedIngredientItem => ({
          raw: `Frag ${n}`,
          cleaned: `frag ${n}`,
          position: n + 1,
          isCore: true,
          matched: true,
          matchedBy: "inci",
          ingredient: {
            slug: `frag-${n}`,
            inci: `Frag ${n}`,
            aliases: [],
            trName: `Koku ${n}`,
            category: "Koku",
            role: "Koku",
            risk: "low",
            comedogenic: 0,
            pregnancySafe: true,
            fragrance: true,
            dryingAlcohol: false,
            note: "Koku",
          },
        })
      ),
    ];

    const comboScore = scoreIngredients(syntheticItems, {
      profile: "combo",
    }).score;
    const drySensitiveScore = scoreIngredients(syntheticItems, {
      profile: "dry_sensitive",
    }).score;

    expect(comboScore - drySensitiveScore).toBe(9);
  });
});

describe("scorer caution reasons (C)", () => {
  it("provides at least one reason for every caution item across all catalog products and 4 profiles", () => {
    const missing: string[] = [];

    for (const product of products) {
      for (const profile of PROFILES) {
        const result = scoreIngredients(product.inci, { profile });
        for (const item of result.items) {
          if (item.group === "caution" && item.reasons.length === 0) {
            missing.push(`${product.slug} [${profile}] #${item.position} ${item.raw}`);
          }
        }
      }
    }

    expect(missing).toEqual([]);
  });
});

describe("scorer blacklist matching (D)", () => {
  it("matches all applicable blacklist rules on an ingredient and charges -20 per rule", () => {
    const customLinalool: BlacklistEntry = {
      id: "custom-linalool",
      label: "Linalool",
      terms: ["linalool"],
    };

    const baseline = scoreIngredients("Aqua, Glycerin, Linalool", {
      profile: "combo",
    }).score;
    const matchedBoth = scoreIngredients("Aqua, Glycerin, Linalool", {
      profile: "combo",
      blacklist: [parfumPreset, customLinalool],
    });

    const blacklistWarnings = matchedBoth.warnings.filter((w) => w.isBlacklist);
    expect(blacklistWarnings).toHaveLength(2);
    expect(baseline - matchedBoth.score).toBe(40);
  });

  it("still applies fragranceFree penalty when a non-fragrance blacklist rule matches a fragrance ingredient", () => {
    const customLinalool: BlacklistEntry = {
      id: "custom-linalool",
      label: "Linalool",
      terms: ["linalool"],
    };

    const baseline = scoreIngredients("Aqua, Glycerin, Linalool", {
      profile: "combo",
    }).score;
    const withCustomOnly = scoreIngredients("Aqua, Glycerin, Linalool", {
      profile: "combo",
      blacklist: [customLinalool],
    }).score;
    const withCustomAndFragranceFree = scoreIngredients(
      "Aqua, Glycerin, Linalool",
      {
        profile: "combo",
        fragranceFree: true,
        blacklist: [customLinalool],
      }
    ).score;

    expect(baseline - withCustomOnly).toBe(20);
    expect(withCustomOnly - withCustomAndFragranceFree).toBe(20);
  });

  it("honors matcher metadata without relying on preset IDs", () => {
    const customAlcoholRule = {
      id: "my-alcohol-rule",
      label: "Özel Alkol Kuralı",
      terms: ["kesinlikle-eslesmez"],
      matcher: "dryingAlcohol" as const,
    } as BlacklistEntry;

    const customSulfateRule = {
      id: "my-sulfate-rule",
      label: "Özel Sülfat Kuralı",
      terms: ["kesinlikle-eslesmez"],
      matcher: "sulfate" as const,
    } as BlacklistEntry;

    const alcoholResult = scoreIngredients("Aqua, Alcohol Denat.", {
      profile: "combo",
      blacklist: [customAlcoholRule],
    });
    expect(alcoholResult.warnings.some((w) => w.isBlacklist)).toBe(true);

    const sulfateResult = scoreIngredients("Aqua, Sodium Laureth Sulfate", {
      profile: "combo",
      blacklist: [customSulfateRule],
    });
    expect(sulfateResult.warnings.some((w) => w.isBlacklist)).toBe(true);
  });
});

describe("scorer cleanup invariants (E)", () => {
  it("trusts item.isCore from parsed items instead of recomputing index < 5", () => {
    const parsed = parseInci("Aqua, Glycerin, Alcohol Denat., Panthenol, Squalane, Capric Acid");
    const sixthItem = parsed[5];
    expect(sixthItem).toBeDefined();

    const markedNonCore = parsed.map((item) => ({ ...item, isCore: false }));
    const resultNonCore = scoreIngredients(markedNonCore, { profile: "combo" });
    expect(resultNonCore.counts.core).toBe(0);

    const markedSixthCore = parsed.map((item, idx) => ({
      ...item,
      isCore: idx === 5,
    }));
    const resultSixthCore = scoreIngredients(markedSixthCore, {
      profile: "combo",
    });
    expect(resultSixthCore.counts.core).toBe(1);
    expect(resultSixthCore.items[5]?.isCore).toBe(true);
  });

  it("removes legacy Turkish count aliases faydali, temel, and dikkat", () => {
    const result = scoreIngredients("Aqua, Glycerin", { profile: "combo" });
    const countKeys = Object.keys(result.counts);
    expect(countKeys).not.toContain("faydali");
    expect(countKeys).not.toContain("temel");
    expect(countKeys).not.toContain("dikkat");
    expect(countKeys).toContain("beneficial");
    expect(countKeys).toContain("base");
    expect(countKeys).toContain("caution");
  });
});

describe("scorer cap calibration (F)", () => {
  it("keeps exact-100 saturation at or below 10% across catalog products x 4 profiles", () => {
    let total = 0;
    let exact100 = 0;

    for (const product of products) {
      for (const profile of PROFILES) {
        total += 1;
        if (scoreIngredients(product.inci, { profile }).score === 100) {
          exact100 += 1;
        }
      }
    }

    expect(exact100 / total).toBeLessThanOrEqual(0.1);
  });
});
