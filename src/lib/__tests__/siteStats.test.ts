import { describe, expect, it } from "vitest";
import { getAllBrands, getAllIngredients, getAllProducts } from "@/lib/data";
import { SITE_STATS } from "@/lib/siteStats";

describe("SITE_STATS", () => {
  it("matches the exact counts in inci-db.json and products.json", () => {
    expect(SITE_STATS.ingredientCount).toBe(getAllIngredients().length);
    expect(SITE_STATS.productCount).toBe(getAllProducts().length);
    expect(SITE_STATS.brandCount).toBe(getAllBrands().length);
  });
});
