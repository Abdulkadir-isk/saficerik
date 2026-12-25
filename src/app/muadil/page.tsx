import { Suspense } from "react";
import type { Metadata } from "next";
import DupeFinderClient from "@/components/DupeFinderClient";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { getAllProducts } from "@/lib/data";
import { toDupeProductSummaries } from "@/lib/projections";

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
    <PageContainer
      role="status"
      aria-label="Muadil bulucu yükleniyor"
      className="animate-pulse space-y-8 pb-8 pt-8 motion-reduce:animate-none sm:pt-12"
    >
      <div className="border-b border-hairline pb-7">
        <div className="h-3.5 w-48 rounded-full bg-linen" />
        <div className="mt-3 h-10 w-80 max-w-full rounded-xl bg-linen" />
        <div className="mt-3 h-4 w-full max-w-lg rounded-lg bg-linen/80" />
      </div>
      <Card className="h-52" aria-hidden="true">
        <span className="sr-only">Yükleniyor</span>
      </Card>
      <div className="space-y-5">
        <Card className="h-44" aria-hidden="true">
          <span className="sr-only">Yükleniyor</span>
        </Card>
        <Card className="h-44" aria-hidden="true">
          <span className="sr-only">Yükleniyor</span>
        </Card>
      </div>
    </PageContainer>
  );
}

export default function MuadilPage() {
  const products = toDupeProductSummaries(getAllProducts());

  return (
    <Suspense fallback={<DupeFallback />}>
      <DupeFinderClient products={products} />
    </Suspense>
  );
}
