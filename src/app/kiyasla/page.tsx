import { Suspense } from "react";
import type { Metadata } from "next";
import CompareClient from "@/components/CompareClient";
import { getAllIngredients, getAllProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "İki Kozmetik Ürünü Yan Yana Kıyasla (INCI & Skor)",
  description:
    "İki kozmetik ürünün içindekiler (INCI) listesini, cilt tipinize göre uyum skorunu, ortak etken maddelerini ve formül farklarını yan yana karşılaştırın.",
  alternates: {
    canonical: "/kiyasla",
  },
};

function CompareFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto flex max-w-xl flex-col items-center space-y-3">
        <div className="h-6 w-48 rounded-full bg-[#FDF0F2]" />
        <div className="h-10 w-72 rounded-xl bg-[#F4E7E6]" />
      </div>
      <div className="h-44 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF]" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-72 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF]" />
        <div className="h-72 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF]" />
      </div>
    </div>
  );
}

export default function KiyaslaPage() {
  const products = getAllProducts();
  const ingredients = getAllIngredients();

  return (
    <Suspense fallback={<CompareFallback />}>
      <CompareClient products={products} ingredients={ingredients} />
    </Suspense>
  );
}
