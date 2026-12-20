import type { Metadata } from "next";
import CatalogBrowser from "@/components/CatalogBrowser";
import { getCatalogFormulaFlagsMap } from "@/lib/catalog";
import { VISIBLE_CATALOG_SCOPES } from "@/lib/constants";
import { getAllProducts } from "@/lib/data";
import type { ProductScope } from "@/lib/types";

export const metadata: Metadata = {
  title: "Katalog & Markalar — Kozmetik İçerik Rehberi",
  description:
    "Türkiye'de popüler kozmetik ve dermokozmetik ürünlerini marka, kategori ve analizden türetilmiş formül bulgularına göre inceleyin; tek tıkla INCI etiketlerini çözümleyin.",
  alternates: {
    canonical: "/katalog",
  },
};

export default function KatalogPage() {
  const visibleScopeSet = new Set<ProductScope>(VISIBLE_CATALOG_SCOPES);
  const visibleProducts = getAllProducts().filter((product) =>
    visibleScopeSet.has(product.scope)
  );
  // SSG sırasında bir kez hesaplanıp önbelleğe alınır; istemcide yeniden türetilmez
  const flagsByProductId = getCatalogFormulaFlagsMap(visibleProducts);

  return (
    <CatalogBrowser
      products={visibleProducts}
      flagsByProductId={flagsByProductId}
    />
  );
}
