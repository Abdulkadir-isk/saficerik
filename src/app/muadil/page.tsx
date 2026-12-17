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
    <div
      role="status"
      aria-label="Muadil bulucu yükleniyor"
      className="mx-auto w-full max-w-7xl animate-pulse space-y-8 px-4 pb-8 pt-8 motion-reduce:animate-none sm:px-6 sm:pt-12 lg:px-8"
    >
      <div className="border-b border-hairline pb-7">
        <div className="h-3.5 w-48 rounded-full bg-linen" />
        <div className="mt-3 h-10 w-80 max-w-full rounded-xl bg-linen" />
        <div className="mt-3 h-4 w-full max-w-lg rounded-lg bg-linen/80" />
      </div>
      <div className="h-52 rounded-2xl bg-linen/80" />
      <div className="space-y-6">
        <div className="h-44 rounded-2xl bg-linen/55" />
        <div className="h-44 rounded-2xl bg-linen/55" />
      </div>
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
