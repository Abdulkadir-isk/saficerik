import { Suspense } from "react";
import type { Metadata } from "next";
import AnalyzerClient from "@/components/AnalyzerClient";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";

export const metadata: Metadata = {
  title: {
    absolute:
      "Safİçerik — Türkçe Kozmetik Etiket (INCI) Analizi ve Cilt Uyum Skoru",
  },
  description:
    "Kozmetik ürünlerin içindekiler (INCI) listesini yapıştırın veya fotoğrafını çekin; cilt tipinize göre 0–100 uyum skorunu, gözenek tıkama ve alerjen riskini sade Türkçe ile öğrenin.",
  alternates: {
    canonical: "/",
  },
};

function AnalyzerFallback() {
  return (
    <PageContainer
      role="status"
      aria-label="Etiket analizi yükleniyor"
      className="animate-pulse pb-12 pt-4 motion-reduce:animate-none sm:pt-6"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10">
        <div className="space-y-4 lg:col-span-7">
          <div className="hidden h-7 w-52 rounded-full bg-linen sm:block" />
          <div className="h-12 w-full max-w-xl rounded-xl bg-linen" />
          <div className="h-5 w-full max-w-lg rounded-lg bg-linen/80" />
          <Card className="h-[390px]" aria-hidden="true">
            <span className="sr-only">Yükleniyor</span>
          </Card>
        </div>
        <div className="space-y-4 lg:col-span-5">
          <Card className="h-[380px]" aria-hidden="true">
            <span className="sr-only">Yükleniyor</span>
          </Card>
          <Card className="h-60" aria-hidden="true">
            <span className="sr-only">Yükleniyor</span>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Card className="h-20" aria-hidden="true">
              <span className="sr-only">Yükleniyor</span>
            </Card>
            <Card className="h-20" aria-hidden="true">
              <span className="sr-only">Yükleniyor</span>
            </Card>
            <Card className="h-20" aria-hidden="true">
              <span className="sr-only">Yükleniyor</span>
            </Card>
            <Card className="h-20" aria-hidden="true">
              <span className="sr-only">Yükleniyor</span>
            </Card>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<AnalyzerFallback />}>
      <AnalyzerClient />
    </Suspense>
  );
}
