import type { Metadata } from "next";
import CatalogBrowser from "@/components/CatalogBrowser";
import { getAllIngredients, getAllProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Katalog & Markalar — Kozmetik İçerik Rehberi",
  description:
    "Türkiye'de popüler kozmetik, dermokozmetik, kişisel hijyen ve temizlik ürünlerini marka ve kategoriye göre inceleyin; tek tıkla INCI etiketlerini çözümleyin.",
  alternates: {
    canonical: "/katalog",
  },
};

export default function KatalogPage() {
  const products = getAllProducts();
  const ingredients = getAllIngredients();

  return <CatalogBrowser products={products} ingredients={ingredients} />;
}
