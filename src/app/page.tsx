import { Suspense } from "react";
import type { Metadata } from "next";
import AnalyzerClient from "@/components/AnalyzerClient";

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
    <div
      role="status"
      aria-label="Etiket analizi yükleniyor"
      className="mx-auto max-w-7xl animate-pulse px-4 pb-6 pt-8 motion-reduce:animate-none sm:px-6 sm:pt-12 lg:px-8"
    >
      <div className="border-b border-hairline pb-8">
        <div className="h-3.5 w-52 rounded-full bg-linen" />
        <div className="mt-3 h-10 w-full max-w-xl rounded-xl bg-linen" />
        <div className="mt-3 h-4 w-full max-w-lg rounded-lg bg-linen/80" />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="h-[460px] rounded-2xl bg-linen/80 lg:col-span-4" />
        <div className="space-y-6 lg:col-span-8">
          <div className="h-32 rounded-2xl bg-linen/60" />
          <div className="h-24 rounded-2xl bg-linen/50" />
          <div className="h-80 rounded-2xl bg-linen/60" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<AnalyzerFallback />}>
      <AnalyzerClient />
    </Suspense>
  );
}
