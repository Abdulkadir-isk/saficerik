import { describe, expect, it } from "vitest";
import {
  CATEGORY_GROUPS,
  computeCatalogFacets,
  getMainCategoryForSubcategory,
} from "@/lib/categories";
import { getAllProducts } from "@/lib/data";

describe("2-level category hierarchy and faceted catalog counts", () => {
  const products = getAllProducts();

  it("contains exactly 175 cosmetic & dermocosmetic products mapped across all 4 groups and 12/12 subcategories", () => {
    expect(products).toHaveLength(175);

    for (const product of products) {
      const parentGroup = getMainCategoryForSubcategory(product.categorySlug);
      expect(
        parentGroup,
        `Product ${product.slug} categorySlug "${product.categorySlug}" should belong to a main group`
      ).toBeDefined();
    }

    const initial = computeCatalogFacets(products);
    expect(initial.categoryPoolCount).toBe(175);
    expect(initial.filteredProducts).toHaveLength(175);

    const groupSum = initial.groups.reduce((acc, g) => acc + g.count, 0);
    expect(groupSum).toBe(175);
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

    // 12/12 alt kategorinin tamamında ürün bulunmalı
    const allSubFacets = initial.groups.flatMap((g) => g.subcategories);
    expect(allSubFacets).toHaveLength(12);
    expect(allSubFacets.every((s) => s.count >= 13)).toBe(true);

    const countBySub = new Map(allSubFacets.map((s) => [s.slug, s.count]));
    expect(countBySub.get("yuz-temizleme")).toBe(16);
    expect(countBySub.get("makyaj-temizleme")).toBe(14);
    expect(countBySub.get("tonik")).toBe(14);
    expect(countBySub.get("serum")).toBe(18);
    expect(countBySub.get("esans-ampul")).toBe(14);
    expect(countBySub.get("peeling-maske")).toBe(14);
    expect(countBySub.get("nemlendirici")).toBe(16);
    expect(countBySub.get("gunes-kremi")).toBe(16);
    expect(countBySub.get("goz-kremi")).toBe(14);
    expect(countBySub.get("bariyer-kremi")).toBe(13);
    expect(countBySub.get("dudak-bakimi")).toBe(13);
    expect(countBySub.get("vucut-el-bakimi")).toBe(13);

    const dudakVucut = initial.groups.find((g) => g.slug === "dudak-vucut")!;
    expect(dudakVucut.count).toBe(26);
  });

  it("handles selecting a filled subcategory or an empty brand+category combination cleanly", () => {
    const dudakVucutFacets = computeCatalogFacets(products, {
      groupSlug: "dudak-vucut",
    });
    expect(dudakVucutFacets.filteredProducts).toHaveLength(26);
    expect(dudakVucutFacets.categoryPoolCount).toBe(175);
    expect(
      dudakVucutFacets.brands.filter((b) => b.count > 0).length
    ).toBeGreaterThanOrEqual(10);

    const bariyerFacets = computeCatalogFacets(products, {
      groupSlug: "kremler",
      subcategorySlug: "bariyer-kremi",
    });
    expect(bariyerFacets.filteredProducts).toHaveLength(13);
    expect(
      bariyerFacets.filteredProducts.some(
        (p) => p.slug === "maruderm-panthenol-6-bariyer-onarici-ceramide-krem"
      )
    ).toBe(true);

    // 0 ürün eşleşen Marka + Ana Grup kesişimi temiz boş dizi döndürmeli
    const emptyIntersection = computeCatalogFacets(products, {
      groupSlug: "dudak-vucut",
      brandSlug: "garnier",
    });
    expect(emptyIntersection.filteredProducts).toEqual([]);
    expect(emptyIntersection.brands.find((b) => b.slug === "garnier")?.count).toBe(0);
  });

  it("computes dynamic brand counts from active Search + Main Category + Subcategory (Kremler -> Nemlendirici => Avène (1))", () => {
    // Filtresiz durumda Avène toplam 10 ürüne sahiptir
    const unfiltered = computeCatalogFacets(products);
    const unfilteredAvene = unfiltered.brands.find((b) => b.slug === "avene");
    expect(unfilteredAvene?.count).toBe(10);

    // Kremler -> Nemlendirici seçildiğinde Avène sayısı 10 değil 1 olmalı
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

  it("computes dynamic Main & Subcategory counts from active Search + Brand (Avène => Kremler (5) -> Nemlendirici (1))", () => {
    const aveneFacets = computeCatalogFacets(products, {
      brandSlug: "avene",
    });

    expect(aveneFacets.categoryPoolCount).toBe(10);
    expect(aveneFacets.filteredProducts).toHaveLength(10);

    const kremler = aveneFacets.groups.find((g) => g.slug === "kremler")!;
    const temizleme = aveneFacets.groups.find(
      (g) => g.slug === "temizleme-tonik"
    )!;
    const aktifBakim = aveneFacets.groups.find(
      (g) => g.slug === "aktif-bakim"
    )!;
    const dudakVucut = aveneFacets.groups.find(
      (g) => g.slug === "dudak-vucut"
    )!;

    expect(kremler.count).toBe(5);
    expect(
      kremler.subcategories.find((s) => s.slug === "nemlendirici")?.count
    ).toBe(1);
    expect(
      kremler.subcategories.find((s) => s.slug === "gunes-kremi")?.count
    ).toBe(2);
    expect(
      kremler.subcategories.find((s) => s.slug === "bariyer-kremi")?.count
    ).toBe(1);
    expect(
      kremler.subcategories.find((s) => s.slug === "goz-kremi")?.count
    ).toBe(1);

    expect(temizleme.count).toBe(2);
    expect(aktifBakim.count).toBe(1);
    expect(dudakVucut.count).toBe(2);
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

    // Kategori sayaçları Arama + Avène üzerinden hesaplandığı için Kremler (5) ve Nemlendirici (1) kalır
    const kremler = combined.groups.find((g) => g.slug === "kremler")!;
    expect(kremler.count).toBe(5);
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

  it("validates optional product sizes as non-empty string arrays", () => {
    const productsWithSizes = products.filter((p) => p.sizes !== undefined);
    expect(productsWithSizes.length).toBeGreaterThanOrEqual(15);

    for (const product of productsWithSizes) {
      expect(Array.isArray(product.sizes), product.slug).toBe(true);
      expect(product.sizes!.length, product.slug).toBeGreaterThan(0);
      for (const size of product.sizes!) {
        expect(typeof size, product.slug).toBe("string");
        expect(size.trim().length, `${product.slug} empty size`).toBeGreaterThan(0);
      }
    }
  });
});
