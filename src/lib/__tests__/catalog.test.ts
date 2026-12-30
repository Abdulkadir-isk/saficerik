import { describe, expect, it } from "vitest";
import {
  CATALOG_PAGE_SIZE,
  getCleanAlternatives,
  getIngredientProductCounts,
  getProductsByIngredient,
  paginateList,
  remainingCount,
} from "@/lib/catalog";
import { computeCatalogFacets } from "@/lib/categories";
import {
  getAllIngredients,
  getAllProducts,
  getProductBySlug,
} from "@/lib/data";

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

describe("catalog pagination helpers", () => {
  const sampleItems = Array.from({ length: 100 }, (_, index) => index + 1);

  it("slices progressively by page and pageSize with CATALOG_PAGE_SIZE default (24)", () => {
    expect(CATALOG_PAGE_SIZE).toBe(24);
    expect(paginateList(sampleItems, 1)).toHaveLength(24);
    expect(paginateList(sampleItems, 2)).toHaveLength(48);
    expect(paginateList(sampleItems, 4)).toHaveLength(96);
    expect(paginateList(sampleItems, 5)).toHaveLength(100);
    expect(paginateList(sampleItems, 1, 12)).toHaveLength(12);
  });

  it("handles edge cases for page numbers and empty lists safely", () => {
    expect(paginateList([], 1)).toEqual([]);
    expect(paginateList(sampleItems, 0)).toHaveLength(24);
    expect(paginateList(sampleItems, -3)).toHaveLength(24);
    expect(paginateList(sampleItems, Number.NaN)).toHaveLength(24);
  });

  it("computes remainingCount accurately and clamps at 0", () => {
    expect(remainingCount(sampleItems, 24)).toBe(76);
    expect(remainingCount(sampleItems, 48)).toBe(52);
    expect(remainingCount(sampleItems, 100)).toBe(0);
    expect(remainingCount(sampleItems, 140)).toBe(0);
    expect(remainingCount(sampleItems, -10)).toBe(100);
    expect(remainingCount([], 0)).toBe(0);
  });

  it("filters catalog facets by ingredientSlug in parity with getProductsByIngredient", () => {
    const allProducts = getAllProducts();
    const expectedAqua = getProductsByIngredient("aqua");
    const facets = computeCatalogFacets(allProducts, {
      ingredientSlug: "aqua",
    });

    expect(facets.filteredProducts.length).toBe(expectedAqua.length);
  });
});
