import type { Metadata } from "next";
import CatalogBrowser from "@/components/CatalogBrowser";
import { getCatalogFormulaFlagsMap } from "@/lib/catalog";
import { getAllProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Katalog & Markalar — Kozmetik İçerik Rehberi",
  description:
    "Türkiye'de popüler kozmetik ve dermokozmetik ürünlerini marka, kategori ve analizden türetilmiş formül bulgularına göre inceleyin; tek tıkla INCI etiketlerini çözümleyin.",
  alternates: {
    canonical: "/katalog",
  },
};

export default function KatalogPage() {
  const products = getAllProducts();
  // SSG sırasında bir kez hesaplanıp önbelleğe alınır; istemcide yeniden türetilmez
  const flagsByProductId = getCatalogFormulaFlagsMap(products);

  return (
    <CatalogBrowser
      products={products}
      flagsByProductId={flagsByProductId}
    />
  );
}
