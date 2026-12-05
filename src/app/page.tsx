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
    <div className="w-full animate-pulse">
      <div className="border-b border-[#E8C5C8]/30 bg-gradient-to-br from-[#2B1320] via-[#3D1E2E] to-[#56273F]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="h-6 w-56 rounded-full bg-[#FFFFFF]/15" />
              <div className="h-12 w-96 max-w-full rounded-xl bg-[#FFFFFF]/20" />
              <div className="h-4 w-full max-w-xl rounded-lg bg-[#FFFFFF]/15" />
            </div>
            <div className="h-48 rounded-2xl bg-[#FFFFFF]/10 lg:col-span-5" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] lg:col-span-5" />
          <div className="h-96 rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] lg:col-span-7" />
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
