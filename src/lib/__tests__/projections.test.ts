import { describe, expect, it } from "vitest";
import { getParsedProductInci } from "@/lib/catalog";
import { getAllIngredients, getAllProducts } from "@/lib/data";
import {
  buildComparePayload,
  buildDictionaryPayload,
  buildShelfPayload,
  unpackComparePayload,
  unpackDictionaryPayload,
  unpackShelfPayload,
} from "@/lib/projections";
import { scoreIngredients } from "@/lib/scorer";
import { scoreParsedIngredients } from "@/lib/scorerCore";
import { QUICK_BLACKLIST_PRESETS } from "@/lib/storage";
import type { SkinProfile } from "@/lib/types";

const products = getAllProducts();
const ingredients = getAllIngredients();
const profiles: SkinProfile[] = ["oily", "dry_sensitive", "combo", "pregnant"];
const parfumPreset = QUICK_BLACKLIST_PRESETS.find(
  (p) => p.id === "preset-parfum"
)!;

describe("RSC projections parity", () => {
  it("reproduces exact shelf scores across all catalog products and 4 profiles", () => {
    const payload = buildShelfPayload(products, ingredients, getParsedProductInci);
    const { blacklistOptions, catalogProducts, parsedBySlug } =
      unpackShelfPayload(payload);

    expect(blacklistOptions).toHaveLength(ingredients.length);
    expect(blacklistOptions).toEqual(
      ingredients.map((ing) => ({
        slug: ing.slug,
        trName: ing.trName,
        inci: ing.inci,
      }))
    );
    expect(catalogProducts).toHaveLength(products.length);

    for (let i = 0; i < products.length; i += 1) {
      expect(catalogProducts[i]?.sizes).toEqual(products[i]?.sizes);
    }

    for (const product of products) {
      const projectedParsed = parsedBySlug.get(product.slug);
      expect(projectedParsed, product.slug).toBeDefined();

      for (const profile of profiles) {
        const expected = scoreIngredients(getParsedProductInci(product), {
          profile,
          fragranceFree: false,
          blacklist: [parfumPreset],
        });
        const actual = scoreParsedIngredients(projectedParsed!, {
          profile,
          fragranceFree: false,
          blacklist: [parfumPreset],
        });

        expect(actual.score, `${product.slug} [${profile}]`).toBe(expected.score);
        expect(actual.isReliable, `${product.slug} [${profile}]`).toBe(
          expected.isReliable
        );
        expect(actual.verdict, `${product.slug} [${profile}]`).toBe(
          expected.verdict
        );
      }
    }
  });

  it("reproduces exact compare scores and counts using only catalog-referenced ingredients", () => {
    const payload = buildComparePayload(products, getParsedProductInci);
    const { products: projectedProducts, parsedBySlug } =
      unpackComparePayload(payload);

    expect(projectedProducts).toHaveLength(products.length);
    expect(payload.ingredients.length).toBeLessThan(ingredients.length);

    for (const product of products) {
      const projectedParsed = parsedBySlug.get(product.slug);
      expect(projectedParsed, product.slug).toBeDefined();

      for (const profile of profiles) {
        const expected = scoreIngredients(getParsedProductInci(product), {
          profile,
          fragranceFree: true,
        });
        const actual = scoreParsedIngredients(projectedParsed!, {
          profile,
          fragranceFree: true,
        });

        expect(actual.score, `${product.slug} [${profile}]`).toBe(expected.score);
        expect(actual.counts, `${product.slug} [${profile}]`).toEqual(
          expected.counts
        );
        expect(actual.warnings.map((w) => w.title)).toEqual(
          expected.warnings.map((w) => w.title)
        );
      }
    }
  });

  it("round-trips all dictionary summaries faithfully without full monograph notes", () => {
    const payload = buildDictionaryPayload(ingredients);
    const serialized = JSON.stringify(payload);
    const summaries = unpackDictionaryPayload(payload);

    expect(summaries).toHaveLength(ingredients.length);
    for (let i = 0; i < ingredients.length; i += 1) {
      const item = summaries[i];
      const source = ingredients[i];
      expect("note" in item).toBe(false);
      expect(item).toEqual({
        slug: source.slug,
        trName: source.trName,
        inci: source.inci,
        aliases: source.aliases,
        role: source.role,
        category: source.category,
        risk: source.risk,
        comedogenic: source.comedogenic,
        pregnancySafe: source.pregnancySafe,
        fragrance: source.fragrance,
        dryingAlcohol: source.dryingAlcohol,
      });
    }

    // Uzun monograf note paragrafları serileştirilmiş RSC yüküne sızmamalı
    const sampleLongNote = ingredients.find((ing) => ing.note.length > 100)!.note;
    expect(serialized).not.toContain(sampleLongNote);
  });
});
