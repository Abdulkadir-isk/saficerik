import { describe, expect, it } from "vitest";
import { getProductBySlug } from "@/lib/data";
import { findProductDupes } from "@/lib/dupes";

describe("findProductDupes", () => {
  it("finds target product case-insensitively with getProductBySlug semantics", () => {
    const exact = findProductDupes({
      targetProductSlug: "cerave-nemlendirici-krem",
      limit: 4,
    });
    const mixedCase = findProductDupes({
      targetProductSlug: "  CeraVe-Nemlendirici-Krem  ",
      limit: 4,
    });

    expect(mixedCase.map((m) => m.product.slug)).toEqual(
      exact.map((m) => m.product.slug)
    );
    expect(exact.every((m) => m.product.slug !== "cerave-nemlendirici-krem")).toBe(
      true
    );
  });

  it("exposes categoryBonusApplied separately without inflating similarity above pure Jaccard", () => {
    const target = getProductBySlug("garnier-c-vitamini-parlaklik-verici-serum")!;
    const dupes = findProductDupes({
      targetProductSlug: target.slug,
      profile: "combo",
      limit: 4,
    });

    expect(dupes.length).toBeGreaterThan(0);
    for (const match of dupes) {
      expect(match.similarity).toBeGreaterThanOrEqual(12);
      expect(match.similarity).toBeLessThanOrEqual(98);
      expect(match.categoryBonusApplied).toBe(
        match.product.categorySlug === target.categorySlug
      );
    }
  });

  it("reports high comedogenic difference bidirectionally when candidate has one and target does not", () => {
    const dupes = findProductDupes({
      targetProductSlug: "neutrogena-hydro-boost-yuz-gunes-kremi-spf50",
      profile: "combo",
      limit: 4,
    });
    const vichy = dupes.find(
      (match) => match.product.slug === "vichy-capital-soleil-uv-age-daily-spf50"
    );

    expect(vichy).toBeDefined();
    expect(
      vichy!.differences.some((d) =>
        d.includes("yüksek komedojenik bileşen yer alıyor")
      )
    ).toBe(true);
  });
});
