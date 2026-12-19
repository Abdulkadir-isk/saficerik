import type { Metadata } from "next";
import DictionaryBrowser from "@/components/DictionaryBrowser";
import { getIngredientProductCounts } from "@/lib/catalog";
import { getAllIngredients } from "@/lib/data";

const ingredientCount = getAllIngredients().length;

export const metadata: Metadata = {
  title: "Türkçe Kozmetik İçerik (INCI) Sözlüğü",
  description: `Kozmetik ürünlerdeki ${ingredientCount} INCI bileşeninin Türkçe karşılıklarını, iyi geldiği cilt tiplerini, komedojenik gözenek tıkama derecelerini ve hamilelik uyumunu keşfedin.`,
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
