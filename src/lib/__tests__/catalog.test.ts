import { describe, expect, it } from "vitest";
import {
  getCleanAlternatives,
  getIngredientProductCounts,
  getProductsByIngredient,
} from "@/lib/catalog";
import { getAllIngredients, getProductBySlug } from "@/lib/data";

describe("catalog inverted index and caches", () => {
  it("keeps getProductsByIngredient and getIngredientProductCounts consistent", () => {
    const ingredients = getAllIngredients();
    const counts = getIngredientProductCounts();

    for (const ingredient of ingredients) {
      const products = getProductsByIngredient(ingredient.slug);
      expect(products.length).toBe(counts[ingredient.slug]);
    }
  });
});

describe("getCleanAlternatives", () => {
  it("returns empty array when categorySlug is omitted (custom pasted INCI)", () => {
    expect(getCleanAlternatives()).toEqual([]);
    expect(getCleanAlternatives({ profile: "combo", limit: 3 })).toEqual([]);
    expect(getCleanAlternatives({ categorySlug: "   " })).toEqual([]);
  });

  it("returns only alternatives from the same category without cross-category fallback", () => {
    const target = getProductBySlug("garnier-c-vitamini-parlaklik-verici-serum")!;
    const alternatives = getCleanAlternatives({
      categorySlug: target.categorySlug,
      excludeSlug: target.slug,
      limit: 10,
    });

    expect(alternatives.length).toBeGreaterThan(0);
    for (const alt of alternatives) {
      expect(alt.categorySlug).toBe(target.categorySlug);
      expect(alt.slug).not.toBe(target.slug);
    }

    // Kayıtsız bir kategoride başka kategoriden doldurma yapılmamalı
    const unknownCategoryAlts = getCleanAlternatives({
      categorySlug: "bilinmeyen-kategori",
      limit: 3,
    });
    expect(unknownCategoryAlts).toEqual([]);
  });
});
