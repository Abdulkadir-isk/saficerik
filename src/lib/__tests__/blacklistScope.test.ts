import { describe, expect, it } from "vitest";
import { getAllProducts, getProductBySlug } from "@/lib/data";
import { findProductDupes } from "@/lib/dupes";
import { formatInciPreview } from "@/lib/inciPreview";
import { normalizeInciKey, parseInci, parseInciWithOptional } from "@/lib/parser";
import {
  blacklistTermMatchesCandidate,
  GENERIC_BLACKLIST_TERMS,
  MIN_PARTIAL_TERM_LENGTH,
  scoreIngredients,
} from "@/lib/scorer";
import type { BlacklistEntry, SkinProfile } from "@/lib/types";

const ALL_PROFILES: SkinProfile[] = ["oily", "dry_sensitive", "combo", "pregnant"];
const ALL_PRODUCTS = getAllProducts();

describe("B1: blacklist generic & short term protection", () => {
  it("keeps GENERIC_BLACKLIST_TERMS normalized and at least MIN_PARTIAL_TERM_LENGTH characters", () => {
    expect(MIN_PARTIAL_TERM_LENGTH).toBe(5);
    for (const term of GENERIC_BLACKLIST_TERMS) {
      expect(term.length, `term "${term}" should be >= 5 chars`).toBeGreaterThanOrEqual(
        MIN_PARTIAL_TERM_LENGTH
      );
      expect(normalizeInciKey(term)).toBe(term);
    }
  });

  it("blocks substring matching for short (<5) and generic terms in both Turkish and ASCII forms", () => {
    const blockedPairs: Array<[string, string]> = [
      ["yağ", "Butyrospermum Parkii Butter (Shea Yağı)"],
      ["yag", "Hindistan Cevizi Yagi"],
      ["asit", "Salisilik Asit"],
      ["asit", "Hyaluronik Asit"],
      ["su", "Gül Suyu"],
      ["yağlı", "Yağlı Alkol Bazı"],
      ["yagli", "Yagli Asit Esteri"],
      ["doğal", "Doğal Nemlendirici Faktör"],
      ["dogal", "Dogal Bitki Ozu"],
      ["alkol", "Setearil Alkol"],
      ["alcohol", "Cetearyl Alcohol"],
    ];

    for (const [term, candidate] of blockedPairs) {
      expect(
        blacklistTermMatchesCandidate(term, candidate),
        `"${term}" should not partial-match "${candidate}"`
      ).toBe(false);
    }
  });

  it("still allows exact matches regardless of term length or generic status", () => {
    expect(blacklistTermMatchesCandidate("su", "Su")).toBe(true);
    expect(blacklistTermMatchesCandidate("bha", "BHA")).toBe(true);
    expect(blacklistTermMatchesCandidate("yağlı", "Yağlı")).toBe(true);
    expect(blacklistTermMatchesCandidate("dogal", "Doğal")).toBe(true);
    expect(blacklistTermMatchesCandidate("alkol", "Alkol")).toBe(true);
  });

  it("protects fatty alcohols against custom 'alkol'/'alcohol' blacklist rules in scoreIngredients", () => {
    const customAlkol: BlacklistEntry = {
      id: "custom-alkol",
      label: "alkol",
      terms: ["alkol", "alcohol"],
    };

    const result = scoreIngredients(
      "Aqua, Glycerin, Cetearyl Alcohol, Cetyl Alcohol, Stearyl Alcohol",
      { profile: "combo", blacklist: [customAlkol] }
    );

    expect(result.warnings.filter((w) => w.isBlacklist)).toHaveLength(0);
    expect(result.items.some((item) => item.blacklisted)).toBe(false);
  });

  it("matches specific >= 5-char derivative terms like 'paraben' across all paraben variants", () => {
    const customParaben: BlacklistEntry = {
      id: "custom-paraben",
      label: "Paraben",
      terms: ["paraben"],
    };

    const result = scoreIngredients(
      "Aqua, Glycerin, Methylparaben, Propylparaben, Ethylparaben, Butylparaben",
      { profile: "combo", blacklist: [customParaben] }
    );

    const blacklistedSlugs = result.items
      .filter((item) => item.blacklisted)
      .map((item) => item.ingredient?.slug);

    expect(blacklistedSlugs).toEqual([
      "methylparaben",
      "propylparaben",
      "ethylparaben",
      "butylparaben",
    ]);
    // Kural başına yalnızca tek uyarı kartı ve tek -20 ceza
    expect(result.warnings.filter((w) => w.isBlacklist)).toHaveLength(1);
  });
});

describe("B2: duplicate ingredient single penalty/bonus with intact row badges", () => {
  it("charges duplicate Retinol only once across all 4 profiles while preserving reasons on both rows", () => {
    const singleInci = "Aqua, Glycerin, Squalane, Retinol, Phenoxyethanol";
    const duplicateInci =
      "Aqua, Glycerin, Squalane, Retinol, Phenoxyethanol, Retinol";

    for (const profile of ALL_PROFILES) {
      const single = scoreIngredients(singleInci, { profile });
      const duplicate = scoreIngredients(duplicateInci, { profile });

      expect(duplicate.score, `profile=${profile}`).toBe(single.score);

      const retinolRows = duplicate.items.filter(
        (item) => item.ingredient?.slug === "retinol"
      );
      expect(retinolRows).toHaveLength(2);
      for (const row of retinolRows) {
        expect(row.group).toBe("caution");
        expect(row.reasons.length).toBeGreaterThan(0);
      }
    }
  });

  it("does not double-count positive bonus for duplicate beneficial ingredients", () => {
    const singleInci = "Aqua, Niacinamide, Glycerin, Phenoxyethanol";
    const duplicateInci =
      "Aqua, Niacinamide, Glycerin, Phenoxyethanol, Niacinamide";

    for (const profile of ALL_PROFILES) {
      const single = scoreIngredients(singleInci, { profile });
      const duplicate = scoreIngredients(duplicateInci, { profile });

      expect(duplicate.score, `profile=${profile}`).toBe(single.score);
    }
  });

  it("preserves full catalog reliability and deterministic scoring without duplicate-slug drift", () => {
    for (const product of ALL_PRODUCTS) {
      const parsed = parseInci(product.inci);
      const uniqueSlugs = new Set(
        parsed.map((item) => item.ingredient?.slug).filter(Boolean)
      );
      // Katalog ürünlerinde tekil slug tutarlılığı
      expect(uniqueSlugs.size, product.slug).toBe(parsed.length);

      for (const profile of ALL_PROFILES) {
        const result = scoreIngredients(parsed, { profile });
        expect(result.isReliable, `${product.slug} [${profile}]`).toBe(true);
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe("B3: dupe category isolation", () => {
  it("restricts candidates when explicit categorySlug filter is provided", () => {
    const dupes = findProductDupes({
      customInci: "Aqua, Niacinamide, Panthenol, Glycerin, Sodium Hyaluronate",
      categorySlug: "serum",
      limit: 6,
    });

    expect(dupes.length).toBeGreaterThan(0);
    expect(dupes.every((match) => match.product.categorySlug === "serum")).toBe(
      true
    );
  });

  it("keeps catalog target dupes within the same category when >= 3 same-category matches exist", () => {
    const target = getProductBySlug("cerave-nemlendirici-krem")!;
    const dupes = findProductDupes({
      targetProductSlug: target.slug,
      limit: 4,
    });

    expect(dupes.length).toBeGreaterThanOrEqual(3);
    expect(
      dupes.every(
        (match) =>
          match.product.categorySlug === target.categorySlug &&
          match.categoryBonusApplied
      )
    ).toBe(true);
  });
});

describe("B4: shared parser-based formatInciPreview", () => {
  it("preserves 1,2-Hexanediol, parenthesized synonyms, and strips +/- optional colorants", () => {
    const raw =
      "Ingredients: Aqua (Water, Eau), 1,2-Hexanediol, Glycerin, Niacinamide, Panthenol +/- CI 77891, CI 77492";
    const result = formatInciPreview(raw, 6);

    expect(result.preview).toBe(
      "Aqua (Water, Eau), 1,2-Hexanediol, Glycerin, Niacinamide, Panthenol"
    );
    expect(result.remaining).toBe(0);
    expect(result.preview).not.toContain("CI 77891");
    expect(result.preview).not.toContain("CI 77492");
  });

  it("keeps 1,2-Hexanediol intact for all 4 COSRX and The Ordinary products", () => {
    const targetSlugs = [
      "the-ordinary-glycolic-acid-7-exfoliating-toner",
      "cosrx-advanced-snail-96-mucin-power-essence",
      "cosrx-low-ph-good-morning-gel-cleanser",
      "cosrx-bha-blackhead-power-liquid",
    ];

    for (const slug of targetSlugs) {
      const product = getProductBySlug(slug);
      expect(product, slug).toBeDefined();

      const fullPreview = formatInciPreview(product!.inci, 50);
      expect(fullPreview.preview, slug).toContain("1,2-Hexanediol");
      expect(fullPreview.remaining, slug).toBe(0);

      const shortPreview = formatInciPreview(product!.inci, 6);
      expect(shortPreview.preview, slug).not.toMatch(/(?:^|, )1(?:, |$)/);
      expect(shortPreview.preview, slug).not.toMatch(/(?:^|, )2-Hexanediol/);
    }
  });

  it("matches parseInciWithOptional token counts across the entire catalog", () => {
    for (const product of ALL_PRODUCTS) {
      const { items } = parseInciWithOptional(product.inci, []);
      const preview = formatInciPreview(product.inci, 6);

      expect(preview.preview.length, product.slug).toBeGreaterThan(0);
      expect(preview.remaining, product.slug).toBe(Math.max(0, items.length - 6));
      expect(preview.preview, product.slug).not.toMatch(/(?:^|, )1(?:, |$)/);
    }
  });
});
