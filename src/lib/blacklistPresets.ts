import type { BlacklistEntry } from "./types";

export const QUICK_BLACKLIST_PRESETS: BlacklistEntry[] = [
  {
    id: "preset-parfum",
    label: "Parfüm",
    slug: "parfum",
    matcher: "fragrance",
    terms: ["parfum", "fragrance", "aroma", "linalool", "limonene"],
  },
  {
    id: "preset-dimethicone",
    label: "Silikon / Dimetikon",
    slug: "dimethicone",
    terms: [
      "dimethicone",
      "cyclopentasiloxane",
      "cyclomethicone",
      "cyclohexasiloxane",
      "amodimethicone",
      "phenyl trimethicone",
      "caprylyl methicone",
      "trimethylsiloxysilicate",
      "polymethylsilsesquioxane",
      "dimetikon",
      "silikon",
    ],
  },
  {
    id: "preset-alcohol-denat",
    label: "Kurutucu Alkol",
    slug: "alcohol-denat",
    matcher: "dryingAlcohol",
    terms: [
      "alcohol denat",
      "denatüre alkol",
      "isopropyl alcohol",
      "sd alcohol 40-b",
    ],
  },
  {
    id: "preset-salicylic-acid",
    label: "Salisilik Asit",
    slug: "salicylic-acid",
    terms: [
      "salicylic acid",
      "salisilik asit",
      "bha",
      "capryloyl salicylic acid",
    ],
  },
  {
    id: "preset-coconut-oil",
    label: "Hindistan Cevizi Yağı",
    slug: "cocos-nucifera-oil",
    terms: ["cocos nucifera oil", "coconut oil", "hindistan cevizi yağı"],
  },
  {
    id: "preset-paraben",
    label: "Paraben",
    slug: "methylparaben",
    terms: [
      "methylparaben",
      "propylparaben",
      "ethylparaben",
      "butylparaben",
      "paraben",
    ],
  },
  {
    id: "preset-sulfate",
    label: "SLS / SLES (Sülfat)",
    slug: "sodium-lauryl-sulfate",
    matcher: "sulfate",
    terms: [
      "sodium lauryl sulfate",
      "sodium laureth sulfate",
      "sls",
      "sles",
    ],
  },
  {
    id: "preset-phenoxyethanol",
    label: "Fenoksietanol",
    slug: "phenoxyethanol",
    terms: ["phenoxyethanol", "fenoksietanol"],
  },
];
