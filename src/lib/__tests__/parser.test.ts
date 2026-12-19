import { describe, expect, it } from "vitest";
import {
  normalizeInciKey,
  parseInci,
  parseInciWithOptional,
} from "@/lib/parser";
import { scoreIngredients } from "@/lib/scorer";

describe("normalizeInciKey (A)", () => {
  it("folds Turkish diacritics to ASCII equivalents", () => {
    expect(normalizeInciKey("Parfüm")).toBe(normalizeInciKey("Parfum"));
    expect(normalizeInciKey("yağ")).toBe(normalizeInciKey("yag"));
    expect(normalizeInciKey("süt")).toBe(normalizeInciKey("sut"));
    expect(normalizeInciKey("Şişe")).toBe(normalizeInciKey("sise"));
    expect(normalizeInciKey("İÇİNDEKİLER")).toBe("icindekiler");
  });

  it("preserves numeric chemical names such as 1,2-Hexanediol", () => {
    expect(normalizeInciKey("1,2-Hexanediol")).toBe("1,2-hexanediol");
    const parsed = parseInci("Aqua, 1,2-Hexanediol, Glycerin");
    expect(parsed.map((item) => item.cleaned)).toEqual([
      "aqua",
      "1,2-hexanediol",
      "glycerin",
    ]);
  });
});

describe("parseInci label parsing table (virgül, parantez, başlık, +/-, OCR)", () => {
  const cases: Array<{ name: string; input: string; expectedRaw: string[] }> = [
    {
      name: "splits adjacent colorant and 1,2-Hexanediol correctly",
      input: "CI 15985,1,2-Hexanediol",
      expectedRaw: ["CI 15985", "1,2-Hexanediol"],
    },
    {
      name: "preserves 1,3-Propanediol after numeric token without space",
      input: "CI 77891,1,3-Propanediol, Glycerin",
      expectedRaw: ["CI 77891", "1,3-Propanediol", "Glycerin"],
    },
    {
      name: "preserves 2,3-Butanediol and 2-Ethyl-1,3-hexanediol prefixes",
      input: "2,3-Butanediol, 2-Ethyl-1,3-hexanediol",
      expectedRaw: ["2,3-Butanediol", "2-Ethyl-1,3-hexanediol"],
    },
    {
      name: "splits plain numeric items separated by commas",
      input: "CI 19140, 15985, Glycerin",
      expectedRaw: ["CI 19140", "15985", "Glycerin"],
    },
    {
      name: "does not split on commas inside parentheses",
      input: "Aqua (Water, Eau), Glycerin, Parfum (Fragrance)",
      expectedRaw: ["Aqua (Water, Eau)", "Glycerin", "Parfum (Fragrance)"],
    },
    {
      name: "preserves nested commas inside parenthetical botanical names",
      input: "Aqua (Water, Eau), Butyrospermum Parkii (Shea, Karite) Butter, Niacinamide",
      expectedRaw: [
        "Aqua (Water, Eau)",
        "Butyrospermum Parkii (Shea, Karite) Butter",
        "Niacinamide",
      ],
    },
    {
      name: "strips colon-less Turkish header İÇİNDЕKİLER with space",
      input: "İÇİNDEKİLER Aqua, Glycerin, Niacinamide",
      expectedRaw: ["Aqua", "Glycerin", "Niacinamide"],
    },
    {
      name: "strips colon-less English header Ingredients with space",
      input: "Ingredients Aqua, Glycerin, Panthenol",
      expectedRaw: ["Aqua", "Glycerin", "Panthenol"],
    },
    {
      name: "strips header separated by newline without colon",
      input: "INCI Listesi\nAqua, Glycerin",
      expectedRaw: ["Aqua", "Glycerin"],
    },
    {
      name: "strips colon header with no space after colon",
      input: "İçindekiler:Aqua, Glycerin",
      expectedRaw: ["Aqua", "Glycerin"],
    },
    {
      name: "excludes +/- colorant tail from main parsed items",
      input: "Aqua, Glycerin, +/- CI 77891, CI 77491",
      expectedRaw: ["Aqua", "Glycerin"],
    },
    {
      name: "excludes (+/-) parenthetical colorant tail from main parsed items",
      input: "Aqua, Glycerin (+/- CI 77891, CI 77492, CI 77499)",
      expectedRaw: ["Aqua", "Glycerin"],
    },
    {
      name: "excludes May contain colorant tail from main parsed items",
      input: "Aqua, Glycerin, May contain: CI 77891, CI 77491",
      expectedRaw: ["Aqua", "Glycerin"],
    },
    {
      name: "excludes Peut contenir colorant tail from main parsed items",
      input: "Aqua, Glycerin. Peut contenir (+/-): CI 77891, CI 77491",
      expectedRaw: ["Aqua", "Glycerin"],
    },
    {
      name: "excludes Turkish İçerebilir tail from main parsed items",
      input: "Aqua, Glycerin, İçerebilir: CI 77891, CI 77499",
      expectedRaw: ["Aqua", "Glycerin"],
    },
    {
      name: "handles OCR-style semicolons, bullets, and newline delimiters",
      input: "Aqua • Glycerin; Panthenol\nNiacinamide",
      expectedRaw: ["Aqua", "Glycerin", "Panthenol", "Niacinamide"],
    },
    {
      name: "keeps Aqua (Water, Eau) matched to aqua after header strip",
      input: "Ingredients Aqua (Water, Eau), Glycerin, 1,2-Hexanediol",
      expectedRaw: ["Aqua (Water, Eau)", "Glycerin", "1,2-Hexanediol"],
    },
  ];

  it.each(cases)("$name", ({ input, expectedRaw }) => {
    expect(parseInci(input).map((item) => item.raw)).toEqual(expectedRaw);
  });

  it("does not include +/- tail in score or ANA (core) count", () => {
    const base = scoreIngredients("Aqua, Glycerin", { profile: "combo" });
    const withTail = scoreIngredients(
      "Aqua, Glycerin, +/- CI 77891, CI 77491, CI 77492, CI 77499",
      { profile: "combo" }
    );

    expect(withTail.counts.total).toBe(base.counts.total);
    expect(withTail.counts.core).toBe(base.counts.core);
    expect(withTail.score).toBe(base.score);
    expect(withTail.isReliable).toBe(true);
  });

  it("extracts optional colorant items separately via parseInciWithOptional", () => {
    const parsed = parseInciWithOptional(
      "Aqua, Glycerin (+/- CI 77891, CI 77492, CI 77499)"
    );
    expect(parsed.items.map((item) => item.raw)).toEqual(["Aqua", "Glycerin"]);
    expect(parsed.optionalIngredients).toEqual([
      "CI 77891",
      "CI 77492",
      "CI 77499",
    ]);

    const mayContain = parseInciWithOptional(
      "Aqua, Glycerin, May contain: CI 77891, CI 77491"
    );
    expect(mayContain.optionalIngredients).toEqual(["CI 77891", "CI 77491"]);

    const trOptional = parseInciWithOptional(
      "Aqua, Glycerin, İçerebilir: CI 77891, CI 77499"
    );
    expect(trOptional.optionalIngredients).toEqual(["CI 77891", "CI 77499"]);
  });
});
