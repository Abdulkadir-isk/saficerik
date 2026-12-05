import { Suspense } from "react";
import type { Metadata } from "next";
import DupeFinderClient from "@/components/DupeFinderClient";
import { getAllProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Kozmetik Muadil (Dupe) Bulucu — İçerik Benzerlik Analizi",
  description:
    "Sevdiğiniz kozmetik ürünlerin etken madde ve formül yapısına en çok benzeyen alternatif muadil (dupe) ürünleri yüzde benzerlik skoruyla bulun.",
  alternates: {
    canonical: "/muadil",
  },
};

function DupeFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto flex max-w-xl flex-col items-center space-y-3">
        <div className="h-6 w-48 rounded-full bg-[#FDF0F2]" />
        <div className="h-10 w-72 rounded-xl bg-[#F4E7E6]" />
      </div>
      <div className="h-52 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF]" />
      <div className="h-44 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF]" />
    </div>
  );
}

export default function MuadilPage() {
  const products = getAllProducts();

  return (
    <Suspense fallback={<DupeFallback />}>
      <DupeFinderClient products={products} />
    </Suspense>
  );
}
