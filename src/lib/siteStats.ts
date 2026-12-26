/**
 * Sık kullanılan statik katalog ve sözlük sayaçları.
 * Header, Footer ve LabHeroIllustration gibi genel istemci bileşenlerinin
 * tam JSON veritabanını (`@/lib/data`) bundle'a çekmesini önler.
 * Değerler `scripts/validate-data.ts` ve Vitest testleri ile doğrulanır.
 */
export const SITE_STATS = {
  ingredientCount: 713,
  productCount: 100,
  brandCount: 16,
} as const;
