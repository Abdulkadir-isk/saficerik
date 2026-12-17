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
    <div
      role="status"
      aria-label="Karşılaştırma aracı yükleniyor"
      className="mx-auto w-full max-w-7xl animate-pulse space-y-8 px-4 pb-8 pt-8 motion-reduce:animate-none sm:px-6 sm:pt-12 lg:px-8"
    >
      <div className="border-b border-hairline pb-7">
        <div className="h-3.5 w-48 rounded-full bg-linen" />
        <div className="mt-3 h-10 w-80 max-w-full rounded-xl bg-linen" />
        <div className="mt-3 h-4 w-full max-w-lg rounded-lg bg-linen/80" />
      </div>
      <div className="h-44 rounded-2xl bg-linen/80" />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="h-72 rounded-2xl bg-linen/55" />
        <div className="h-72 rounded-2xl bg-linen/55" />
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
