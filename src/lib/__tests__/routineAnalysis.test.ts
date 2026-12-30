import { describe, expect, it } from "vitest";
import { getAllProducts, getClashRules } from "@/lib/data";
import { analyzeProductRoutine } from "@/lib/routineAnalysis";
import { buildRoutineProductOptions } from "@/lib/routineProducts";

const rules = getClashRules();
const optionsBySlug = new Map(
  buildRoutineProductOptions(getAllProducts()).map((opt) => [opt.slug, opt])
);

function mustGet(slug: string) {
  const item = optionsBySlug.get(slug);
  if (!item) throw new Error(`Missing product option: ${slug}`);
  return item;
}

describe("analyzeProductRoutine", () => {
  it("flags cross-product AHA × Retinol danger and separates them into alternating nights", () => {
    const ahaToner = mustGet("the-ordinary-glycolic-acid-7-exfoliating-toner");
    const retinalCream = mustGet(
      "avene-retinalli-sikilastirici-goz-ve-dudak-kremi"
    );

    const analysis = analyzeProductRoutine([ahaToner, retinalCream], rules);

    expect(analysis.dangerCount).toBe(1);
    const danger = analysis.interactions.find((i) => i.status === "danger");
    expect(danger).toBeDefined();
    expect(danger!.productA.slug).toBe(ahaToner.slug);
    expect(danger!.activeA).toBe("AHA");
    expect(danger!.productB.slug).toBe(retinalCream.slug);
    expect(danger!.activeB).toBe("Retinol");

    expect(analysis.schedule.alternatingEvenings).toHaveLength(2);
    expect(analysis.sameProductFormulations).toHaveLength(0);
  });

  it("distinguishes same-product AHA+BHA co-formulation from cross-product clashes", () => {
    const peeling = mustGet("the-ordinary-aha-30-bha-2-peeling-solution");
    const baseCream = mustGet("la-roche-posay-cicaplast-baume-b5-plus");

    const analysis = analyzeProductRoutine([peeling, baseCream], rules);

    expect(analysis.dangerCount).toBe(0);
    expect(analysis.warnCount).toBe(0);
    expect(analysis.interactions).toHaveLength(0);
    expect(analysis.sameProductFormulations).toHaveLength(1);
    expect(analysis.sameProductFormulations[0].product.slug).toBe(peeling.slug);
    expect([
      analysis.sameProductFormulations[0].activeA,
      analysis.sameProductFormulations[0].activeB,
    ]).toEqual(["AHA", "BHA"]);
  });

  it("assigns pure Vitamin C to morning and Retinol + Peptides together to evening", () => {
    const vitC = mustGet("dermoskin-be-bright-arbutin-kompleks-serum");
    const retinol = mustGet("isana-love-your-skin-retinol-bakim-ampulu");
    const peptides = mustGet("bioderma-sensibio-defensive-serum");

    const analysis = analyzeProductRoutine([vitC, retinol, peptides], rules);

    expect(analysis.dangerCount).toBe(0);
    expect(analysis.warnCount).toBeGreaterThanOrEqual(2); // VitC×Retinol, VitC×Peptides
    expect(analysis.schedule.morning.map((p) => p.slug)).toEqual([vitC.slug]);
    expect(analysis.schedule.evening.map((p) => p.slug)).toEqual([
      retinol.slug,
      peptides.slug,
    ]);
    expect(analysis.schedule.alternatingEvenings).toHaveLength(0);
  });
});
