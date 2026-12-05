import type { Metadata } from "next";
import DictionaryBrowser from "@/components/DictionaryBrowser";
import { getAllIngredients, getIngredientProductCounts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Türkçe Kozmetik İçerik (INCI) Sözlüğü",
  description:
    "Kozmetik ürünlerdeki 65+ temel INCI etken maddesinin Türkçe karşılıklarını, iyi geldiği cilt tiplerini, komedojenik gözenek tıkama skorlarını ve hamilelik uyumunu keşfedin.",
  alternates: {
    canonical: "/sozluk",
  },
};

export default function SozlukPage() {
  const ingredients = getAllIngredients();
  const productCounts = getIngredientProductCounts();

  return (
    <DictionaryBrowser
      ingredients={ingredients}
      productCounts={productCounts}
    />
  );
}
