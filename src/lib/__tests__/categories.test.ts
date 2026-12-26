import { describe, expect, it } from "vitest";
import {
  CATEGORY_GROUPS,
  computeCatalogFacets,
  getMainCategoryForSubcategory,
} from "@/lib/categories";
import { getAllProducts } from "@/lib/data";

describe("2-level category hierarchy and faceted catalog counts", () => {
  const products = getAllProducts();

  it("contains exactly 50 cosmetic & dermocosmetic products mapped to the 2-level hierarchy", () => {
    expect(products).toHaveLength(50);

    for (const product of products) {
      const parentGroup = getMainCategoryForSubcategory(product.categorySlug);
      expect(
        parentGroup,
        `Product ${product.slug} categorySlug "${product.categorySlug}" should belong to a main group`
      ).toBeDefined();
    }

    const initial = computeCatalogFacets(products);
    expect(initial.categoryPoolCount).toBe(50);
    expect(initial.filteredProducts).toHaveLength(50);

    const groupSum = initial.groups.reduce((acc, g) => acc + g.count, 0);
    expect(groupSum).toBe(50);
    expect(CATEGORY_GROUPS.map((g) => g.slug)).toEqual([
      "temizleme-tonik",
      "aktif-bakim",
      "kremler",
      "dudak-vucut",
    ]);
    expect(
      CATEGORY_GROUPS.flatMap((g) => g.subcategories.map((s) => s.slug))
    ).toEqual([
      "yuz-temizleme",
      "makyaj-temizleme",
      "tonik",
      "serum",
      "esans-ampul",
      "peeling-maske",
      "nemlendirici",
      "gunes-kremi",
      "goz-kremi",
      "bariyer-kremi",
      "dudak-bakimi",
      "vucut-el-bakimi",
    ]);

    // Henüz 0 ürünü olan yeni ana grup ve alt kategoriler temiz 0 sayaç döndürmeli
    const dudakVucut = initial.groups.find((g) => g.slug === "dudak-vucut")!;
    expect(dudakVucut.count).toBe(0);
    expect(dudakVucut.subcategories.every((s) => s.count === 0)).toBe(true);
  });

  it("handles selecting an empty (0-product) main group or subcategory cleanly", () => {
    const emptyGroupFacets = computeCatalogFacets(products, {
      groupSlug: "dudak-vucut",
    });
    expect(emptyGroupFacets.filteredProducts).toEqual([]);
    expect(emptyGroupFacets.categoryPoolCount).toBe(50);
    expect(emptyGroupFacets.brands.every((b) => b.count === 0)).toBe(true);

    const emptySubFacets = computeCatalogFacets(products, {
      groupSlug: "kremler",
      subcategorySlug: "bariyer-kremi",
    });
    expect(emptySubFacets.filteredProducts).toEqual([]);
    expect(emptySubFacets.categoryPoolCount).toBe(50);
    expect(emptySubFacets.brands.every((b) => b.count === 0)).toBe(true);
  });

  it("computes dynamic brand counts from active Search + Main Category + Subcategory (Kremler -> Nemlendirici => Avène (1))", () => {
    // Filtresiz durumda Avène toplam 3 ürüne sahiptir
    const unfiltered = computeCatalogFacets(products);
    const unfilteredAvene = unfiltered.brands.find((b) => b.slug === "avene");
    expect(unfilteredAvene?.count).toBe(3);

    // Kremler -> Nemlendirici seçildiğinde Avène sayısı 3 değil 1 olmalı
    const nemlendiriciFacets = computeCatalogFacets(products, {
      groupSlug: "kremler",
      subcategorySlug: "nemlendirici",
    });
    const aveneInNemlendirici = nemlendiriciFacets.brands.find(
      (b) => b.slug === "avene"
    );
    expect(aveneInNemlendirici?.count).toBe(1);

    // Nemlendirici ürünü olmayan markaların sayısı 0 olarak hesaplanmalı (disabled seçeneği için)
    const garnierInNemlendirici = nemlendiriciFacets.brands.find(
      (b) => b.slug === "garnier"
    );
    expect(garnierInNemlendirici?.count).toBe(0);
  });

  it("computes dynamic Main & Subcategory counts from active Search + Brand (Avène => Kremler (2) -> Nemlendirici (1))", () => {
    const aveneFacets = computeCatalogFacets(products, {
      brandSlug: "avene",
    });

    expect(aveneFacets.categoryPoolCount).toBe(3);
    expect(aveneFacets.filteredProducts).toHaveLength(3);

    const kremler = aveneFacets.groups.find((g) => g.slug === "kremler")!;
    const temizleme = aveneFacets.groups.find(
      (g) => g.slug === "temizleme-tonik"
    )!;
    const aktifBakim = aveneFacets.groups.find(
      (g) => g.slug === "aktif-bakim"
    )!;

    expect(kremler.count).toBe(2);
    expect(
      kremler.subcategories.find((s) => s.slug === "nemlendirici")?.count
    ).toBe(1);
    expect(
      kremler.subcategories.find((s) => s.slug === "gunes-kremi")?.count
    ).toBe(1);
    expect(
      kremler.subcategories.find((s) => s.slug === "goz-kremi")?.count
    ).toBe(0);

    expect(temizleme.count).toBe(1);
    expect(aktifBakim.count).toBe(0);
  });

  it("resolves combined Kremler + Nemlendirici + Avène to 1 product with consistent cross-faceted counts", () => {
    const combined = computeCatalogFacets(products, {
      groupSlug: "kremler",
      subcategorySlug: "nemlendirici",
      brandSlug: "avene",
    });

    expect(combined.filteredProducts).toHaveLength(1);
    expect(combined.filteredProducts[0]?.slug).toBe(
      "avene-cicalfate-plus-onarici-bakim-kremi"
    );

    // Marka sayacı Arama + Kremler + Nemlendirici üzerinden hesaplandığı için Avène (1) kalır
    expect(combined.brands.find((b) => b.slug === "avene")?.count).toBe(1);

    // Kategori sayaçları Arama + Avène üzerinden hesaplandığı için Kremler (2) ve Nemlendirici (1) kalır
    const kremler = combined.groups.find((g) => g.slug === "kremler")!;
    expect(kremler.count).toBe(2);
    expect(
      kremler.subcategories.find((s) => s.slug === "nemlendirici")?.count
    ).toBe(1);
  });

  it("intersects search query with both brand and category faceted counts and handles 0-product combinations", () => {
    const niacinamideWithCerave = computeCatalogFacets(products, {
      searchQuery: "niasinamid",
      brandSlug: "cerave",
    });

    expect(niacinamideWithCerave.categoryPoolCount).toBe(
      niacinamideWithCerave.filteredProducts.length
    );
    expect(niacinamideWithCerave.filteredProducts.length).toBeGreaterThan(0);

    const emptyFacets = computeCatalogFacets(products, {
      searchQuery: "hic-var-olmayan-aktif-bilesen-xyz",
      groupSlug: "kremler",
      subcategorySlug: "nemlendirici",
      brandSlug: "avene",
    });

    expect(emptyFacets.filteredProducts).toEqual([]);
    expect(emptyFacets.categoryPoolCount).toBe(0);
    expect(emptyFacets.groups.every((g) => g.count === 0)).toBe(true);
    expect(emptyFacets.brands.every((b) => b.count === 0)).toBe(true);
  });

  it("filters products and facet counts accurately by packaging symbolId", () => {
    const uvaFacets = computeCatalogFacets(products, {
      symbolId: "UVA-CIRCLE",
    });

    expect(uvaFacets.filteredProducts.length).toBeGreaterThan(0);
    expect(
      uvaFacets.filteredProducts.every((p) => p.symbols?.includes("uva-circle"))
    ).toBe(true);
    expect(uvaFacets.categoryPoolCount).toBe(uvaFacets.filteredProducts.length);
  });

  it("falls back to the full catalog when an unknown symbolId is provided", () => {
    const unknownSymbolFacets = computeCatalogFacets(products, {
      symbolId: "bilinmeyen-sembol",
    });

    expect(unknownSymbolFacets.filteredProducts).toHaveLength(products.length);
    expect(unknownSymbolFacets.categoryPoolCount).toBe(products.length);
  });
});
