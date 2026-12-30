import type { Metadata } from "next";
import RoutineChecker from "@/components/RoutineChecker";
import { getAllProducts, getClashRules } from "@/lib/data";
import { buildRoutineProductOptions } from "@/lib/routineProducts";

export const metadata: Metadata = {
  title: "Rutin Çakışma Kontrolü — Ürün & Aktif Etkileşimleri",
  description:
    "Kullandığınız kozmetik ürünleri veya Retinol, AHA, BHA, Saf C Vitamini, Niacinamide, Hyaluronik Asit, Benzoil Peroksit ve Peptit aktiflerini seçerek rutin çakışmalarını ve sabah-akşam sırasını kontrol edin.",
  alternates: {
    canonical: "/rutin",
  },
};

export default function RutinPage() {
  const rules = getClashRules();
  const products = buildRoutineProductOptions(getAllProducts());

  return <RoutineChecker rules={rules} products={products} />;
}
