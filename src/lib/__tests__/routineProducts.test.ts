import { describe, expect, it } from "vitest";
import { getParsedProductInci } from "@/lib/catalog";
import { getAllProducts, getProductBySlug } from "@/lib/data";
import {
  buildRoutineProductOptions,
  detectProductRoutineActives,
} from "@/lib/routineProducts";

describe("detectProductRoutineActives", () => {
  it("detects AHA, BHA, and Hyaluronik Asit on an AHA+BHA peeling product", () => {
    const product = getProductBySlug("the-ordinary-aha-30-bha-2-peeling-solution");
    expect(product).toBeDefined();

    const actives = detectProductRoutineActives(getParsedProductInci(product!));
    expect(actives).toEqual(["AHA", "BHA", "Hyaluronik Asit"]);
  });

  it("detects Retinol (via retinal), Niacinamide, and Hyaluronik Asit on a retinal eye cream", () => {
    const product = getProductBySlug(
      "avene-retinalli-sikilastirici-goz-ve-dudak-kremi"
    );
    expect(product).toBeDefined();

    const actives = detectProductRoutineActives(getParsedProductInci(product!));
    expect(actives).toEqual(["Retinol", "Niacinamide", "Hyaluronik Asit"]);
  });

  it("detects Niacinamide only on a dedicated Niacinamide serum", () => {
    const product = getProductBySlug("the-ordinary-niacinamide-10-zinc-1-serum");
    expect(product).toBeDefined();

    const actives = detectProductRoutineActives(getParsedProductInci(product!));
    expect(actives).toEqual(["Niacinamide"]);
  });

  it("returns empty actives for a base soothing moisturizer without routine clash actives", () => {
    const product = getProductBySlug("la-roche-posay-cicaplast-baume-b5-plus");
    expect(product).toBeDefined();

    const actives = detectProductRoutineActives(getParsedProductInci(product!));
    expect(actives).toEqual([]);
  });

  it("excludes citric acid from AHA and excludes stable vitamin C derivatives from Saf C Vitamini", () => {
    // Garnier C Vitamini serumu stabil 3-O-Ethyl Ascorbic Acid ve Citric Acid içerir
    const garnier = getProductBySlug("garnier-c-vitamini-parlaklik-verici-serum");
    expect(garnier).toBeDefined();

    const garnierActives = detectProductRoutineActives(
      getParsedProductInci(garnier!)
    );
    expect(garnierActives).not.toContain("Saf C Vitamini");
    expect(garnierActives).not.toContain("AHA");
    expect(garnierActives).toEqual(["BHA", "Niacinamide"]);

    // Saf L-Askorbik Asit içeren ürün Saf C Vitamini olarak tespit edilmeli
    const dermoskin = getProductBySlug(
      "dermoskin-be-bright-arbutin-kompleks-serum"
    );
    expect(dermoskin).toBeDefined();

    const dermoskinActives = detectProductRoutineActives(
      getParsedProductInci(dermoskin!)
    );
    expect(dermoskinActives).toContain("Saf C Vitamini");
  });

  it("detects Peptitler on peptide-containing products", () => {
    const bioderma = getProductBySlug("bioderma-sensibio-defensive-serum");
    expect(bioderma).toBeDefined();

    const actives = detectProductRoutineActives(getParsedProductInci(bioderma!));
    expect(actives).toEqual(["Hyaluronik Asit", "Peptitler"]);
  });
});

describe("buildRoutineProductOptions", () => {
  it("projects all catalog products with minimal fields and omits raw INCI strings", () => {
    const allProducts = getAllProducts();
    const options = buildRoutineProductOptions(allProducts);

    expect(options).toHaveLength(allProducts.length);

    for (const option of options) {
      expect(Object.keys(option).sort()).toEqual([
        "actives",
        "brand",
        "category",
        "name",
        "slug",
      ]);
      expect("inci" in option).toBe(false);
    }

    // Ham INCI metinleri istemci projeksiyonuna sızmamalı
    const serialized = JSON.stringify(options);
    expect(serialized).not.toContain("AQUA / WATER");
    expect(serialized).not.toContain("PROPYLENE GLYCOL");
  });
});
