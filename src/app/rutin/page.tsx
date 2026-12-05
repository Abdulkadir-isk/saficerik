import type { Metadata } from "next";
import RoutineChecker from "@/components/RoutineChecker";
import { getClashRules } from "@/lib/data";

export const metadata: Metadata = {
  title: "Rutin Çakışma Kontrolü — Hangi Aktifler Birlikte Kullanılmaz?",
  description:
    "Retinol, AHA, BHA, Saf C Vitamini, Niacinamide, Hyaluronik Asit, Benzoil Peroksit ve Peptitler arasındaki çakışmaları ve sabah-akşam kullanım sırasını kontrol edin.",
  alternates: {
    canonical: "/rutin",
  },
};

export default function RutinPage() {
  const rules = getClashRules();

  return <RoutineChecker rules={rules} />;
}
