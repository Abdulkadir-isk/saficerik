import { Suspense } from "react";
import type { Metadata } from "next";
import CompareClient from "@/components/CompareClient";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { getParsedProductInci } from "@/lib/catalog";
import { getAllProducts } from "@/lib/data";
import { buildComparePayload } from "@/lib/projections";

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
    <PageContainer
      role="status"
      aria-label="Karşılaştırma aracı yükleniyor"
      className="animate-pulse space-y-8 pb-8 pt-8 motion-reduce:animate-none sm:pt-12"
    >
      <div className="border-b border-hairline pb-7">
        <div className="h-3.5 w-48 rounded-full bg-linen" />
        <div className="mt-3 h-10 w-80 max-w-full rounded-xl bg-linen" />
        <div className="mt-3 h-4 w-full max-w-lg rounded-lg bg-linen/80" />
      </div>
      <Card className="h-36" aria-hidden="true">
        <span className="sr-only">Yükleniyor</span>
      </Card>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="h-72" aria-hidden="true">
          <span className="sr-only">Yükleniyor</span>
        </Card>
        <Card className="h-72" aria-hidden="true">
          <span className="sr-only">Yükleniyor</span>
        </Card>
      </div>
    </PageContainer>
  );
}

export default function KiyaslaPage() {
  const payload = buildComparePayload(getAllProducts(), getParsedProductInci);

  return (
    <Suspense fallback={<CompareFallback />}>
      <CompareClient payload={payload} />
    </Suspense>
  );
}
