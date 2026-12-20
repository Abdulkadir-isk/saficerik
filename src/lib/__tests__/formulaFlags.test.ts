import { describe, expect, it } from "vitest";
import { QUICK_BLACKLIST_PRESETS } from "@/lib/blacklistPresets";
import { getParsedProductInci, getProductFormulaFlags } from "@/lib/catalog";
import { getAllIngredients, getAllProducts, getProductBySlug } from "@/lib/data";
import {
  deriveFormulaFlags,
  SILICONE_SLUGS,
  SULFATE_SLUGS,
} from "@/lib/formulaFlags";
import { parseInci } from "@/lib/parser";
import { scoreIngredients, SULFATE_BLACKLIST_SLUGS } from "@/lib/scorer";

describe("deriveFormulaFlags", () => {
  it("tüm katalog ürünleri için hatasız ve tutarlı bulgular üretir", () => {
    const products = getAllProducts();
    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      const parsed = getParsedProductInci(product);
      const flags = deriveFormulaFlags(parsed);

      expect(flags.isFragranceFree).toBe(!flags.hasFragrance);
      expect(flags.maxComedogenic).toBeGreaterThanOrEqual(0);
      expect(flags.maxComedogenic).toBeLessThanOrEqual(5);
      expect(flags.badges.length).toBeGreaterThanOrEqual(2);

      if (flags.hasDryingAlcohol) {
        expect(flags.dryingAlcoholPosition).not.toBeNull();
        expect(flags.dryingAlcoholPosition!).toBeGreaterThanOrEqual(1);
        expect(flags.dryingAlcoholPosition!).toBeLessThanOrEqual(parsed.length);
      } else {
        expect(flags.dryingAlcoholPosition).toBeNull();
      }

      // Önbellekli katalog yardımcısıyla birebir aynı çıktıyı üretir
      expect(getProductFormulaFlags(product)).toEqual(flags);
    }
  });

  it("Anthelios UVMune 400 için kurutucu alkolü 2. sırada tespit eder", () => {
    const anthelios = getProductBySlug(
      "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50"
    );
    expect(anthelios).toBeDefined();

    const flags = deriveFormulaFlags(getParsedProductInci(anthelios!));

    expect(flags.hasDryingAlcohol).toBe(true);
    expect(flags.dryingAlcoholPosition).toBe(2);
    expect(flags.hasFragrance).toBe(false);
    expect(flags.isFragranceFree).toBe(true);

    const alcoholBadge = flags.badges.find((b) => b.id === "drying-alcohol");
    expect(alcoholBadge).toBeDefined();
    expect(alcoholBadge?.label).toBe("Kurutucu alkol içerir (2. sırada)");
    expect(alcoholBadge?.tone).toBe("caution");
  });

  it("Cicaplast Baume B5+ için parfüm olmadığını ve silikon içerdiğini tespit eder", () => {
    const cicaplast = getProductBySlug(
      "la-roche-posay-cicaplast-baume-b5-plus"
    );
    expect(cicaplast).toBeDefined();

    const flags = deriveFormulaFlags(getParsedProductInci(cicaplast!));

    expect(flags.hasFragrance).toBe(false);
    expect(flags.isFragranceFree).toBe(true);
    expect(flags.hasDryingAlcohol).toBe(false);
    expect(flags.dryingAlcoholPosition).toBeNull();
    expect(flags.hasSilicone).toBe(true);
    expect(flags.hasSulfate).toBe(false);

    expect(flags.badges.some((b) => b.id === "fragrance-free")).toBe(true);
    expect(flags.badges.some((b) => b.id === "has-fragrance")).toBe(false);
    expect(flags.badges.some((b) => b.id === "silicone")).toBe(true);
  });

  it("silikon ve sülfat kümeleri scorer / kara liste eşleyicisiyle tutarlıdır", () => {
    expect(SULFATE_SLUGS).toBe(SULFATE_BLACKLIST_SLUGS);

    const allIngredients = getAllIngredients();
    const siliconePreset = QUICK_BLACKLIST_PRESETS.find(
      (p) => p.id === "preset-dimethicone"
    );
    const sulfatePreset = QUICK_BLACKLIST_PRESETS.find(
      (p) => p.id === "preset-sulfate"
    );
    expect(siliconePreset).toBeDefined();
    expect(sulfatePreset).toBeDefined();

    // Silikon kümesindeki her madde scorer kara liste silikon kuralıyla eşleşmeli
    for (const slug of SILICONE_SLUGS) {
      const ing = allIngredients.find((item) => item.slug === slug);
      expect(ing).toBeDefined();
      const parsed = parseInci(ing!.inci, allIngredients);
      const flags = deriveFormulaFlags(parsed);
      expect(flags.hasSilicone).toBe(true);

      const scored = scoreIngredients(parsed, {
        profile: "combo",
        blacklist: [siliconePreset!],
      });
      expect(scored.items[0]?.blacklisted).toBe(true);
    }

    // Sülfat kümesindeki her madde scorer kara liste sülfat kuralıyla eşleşmeli
    for (const slug of SULFATE_SLUGS) {
      const ing = allIngredients.find((item) => item.slug === slug);
      expect(ing).toBeDefined();
      const parsed = parseInci(ing!.inci, allIngredients);
      const flags = deriveFormulaFlags(parsed);
      expect(flags.hasSulfate).toBe(true);

      const scored = scoreIngredients(parsed, {
        profile: "combo",
        blacklist: [sulfatePreset!],
      });
      expect(scored.items[0]?.blacklisted).toBe(true);
    }

    // Sülfatsız temizleyiciler ve mineral tuzları sülfat olarak işaretlenmemeli
    const nonSulfateParsed = parseInci(
      "Aqua, Disodium Laureth Sulfosuccinate, Zinc Sulfate, Copper Sulfate, Silica",
      allIngredients
    );
    const nonSulfateFlags = deriveFormulaFlags(nonSulfateParsed);
    expect(nonSulfateFlags.hasSulfate).toBe(false);
    expect(nonSulfateFlags.hasSilicone).toBe(false);
  });

  it("parfüm, yüksek komedojenik ve boş liste durumlarını doğru işler", () => {
    const empty = deriveFormulaFlags([]);
    expect(empty.hasFragrance).toBe(false);
    expect(empty.isFragranceFree).toBe(false);
    expect(empty.dryingAlcoholPosition).toBeNull();
    expect(empty.maxComedogenic).toBe(0);
    expect(empty.badges).toEqual([]);

    const richFormula = parseInci(
      "Aqua, Cocos Nucifera Oil, Dimethicone, Parfum",
      getAllIngredients()
    );
    const flags = deriveFormulaFlags(richFormula);
    expect(flags.hasFragrance).toBe(true);
    expect(flags.isFragranceFree).toBe(false);
    expect(flags.hasSilicone).toBe(true);
    expect(flags.maxComedogenic).toBeGreaterThanOrEqual(4);
    expect(flags.badges.find((b) => b.id === "has-fragrance")?.label).toBe(
      "Parfüm içerir"
    );
    expect(flags.badges.find((b) => b.id === "comedogenic")?.tone).toBe(
      "caution"
    );
  });
});
