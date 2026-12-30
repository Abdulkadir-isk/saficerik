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

export default function HomePage() {
  return <AnalyzerClient />;
}
