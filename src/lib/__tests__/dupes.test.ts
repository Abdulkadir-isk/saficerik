import { describe, expect, it } from "vitest";
import { getProductBySlug } from "@/lib/data";
import {
  findProductDupes,
  SIMILARITY_STRONG,
  SIMILARITY_WEAK,
} from "@/lib/dupes";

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
      expect(match.similarity).toBeGreaterThan(0);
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

  it("removes the artificial 12% similarity floor and exports weak/strong thresholds", () => {
    expect(SIMILARITY_STRONG).toBe(40);
    expect(SIMILARITY_WEAK).toBe(20);

    // 1 ortak yüksek ağırlıklı aktif + çok sayıda benzersiz aktif => saf Jaccard %12 altında olmalı
    const dilutedInci = [
      "Niacinamide",
      "Retinal",
      "Bakuchiol",
      "Benzoyl Peroxide",
      "Azelaic Acid",
      "Copper Tripeptide-1",
      "Acetyl Hexapeptide-8",
      "Alpha-Arbutin",
      "Glutathione",
      "Glycolic Acid",
      "Lactic Acid",
      "Urea",
      "Zinc Oxide",
      "Titanium Dioxide",
      "Hydroxypinacolone Retinoate",
      "Ascorbyl Glucoside",
      "Sodium Ascorbyl Phosphate",
      "Tranexamic-X1",
      "CustomPeptide-X2",
      "CustomActive-X3",
    ].join(", ");

    const dupes = findProductDupes({
      customInci: dilutedInci,
      limit: 4,
    });

    expect(dupes.length).toBeGreaterThan(0);
    expect(dupes.some((match) => match.similarity < 12)).toBe(true);
  });

  it("prioritizes same-category candidates exclusively when >= 3 same-category matches exist", () => {
    const target = getProductBySlug(
      "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50"
    )!;
    const dupes = findProductDupes({
      targetProductSlug: target.slug,
      limit: 4,
    });

    expect(dupes.length).toBeGreaterThanOrEqual(3);
    for (const match of dupes) {
      expect(match.product.categorySlug).toBe(target.categorySlug);
      expect(match.categoryBonusApplied).toBe(true);
    }
  });
});
