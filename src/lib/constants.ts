import type { ProductScope } from "./types";

export const CORE_COUNT = 5;

/**
 * /katalog sayfasında gösterilecek ürün kapsamları.
 * Marka, kategori, içerik sayfaları ve sitemap bu sabitten etkilenmez.
 */
export const VISIBLE_CATALOG_SCOPES: readonly ProductScope[] = ["kozmetik"];
