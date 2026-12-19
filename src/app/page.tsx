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
      className="mx-auto max-w-[1440px] animate-pulse px-4 pb-12 pt-8 motion-reduce:animate-none sm:px-6 sm:pt-10 lg:px-10 xl:px-12"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="h-7 w-52 rounded-full bg-linen" />
          <div className="h-12 w-full max-w-xl rounded-xl bg-linen" />
          <div className="h-5 w-full max-w-lg rounded-lg bg-linen/80" />
          <div className="h-[440px] rounded-2xl border border-hairline bg-surface" />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <div className="h-64 rounded-2xl border border-hairline bg-surface" />
          <div className="h-56 rounded-2xl border border-hairline bg-surface" />
          <div className="grid grid-cols-2 gap-3.5">
            <div className="h-20 rounded-2xl border border-hairline bg-surface" />
            <div className="h-20 rounded-2xl border border-hairline bg-surface" />
            <div className="h-20 rounded-2xl border border-hairline bg-surface" />
            <div className="h-20 rounded-2xl border border-hairline bg-surface" />
          </div>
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
