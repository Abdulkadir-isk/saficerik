import type { Metadata } from "next";
import CompareClient from "@/components/CompareClient";
import { getParsedProductInci } from "@/lib/catalog";
import { getAllProducts } from "@/lib/data";
import {
  buildComparePayload,
  toDupeProductSummaries,
} from "@/lib/projections";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  // ?mode=dupe (veya diğer sorgu parametreleri) geldiğinde mod parametresi canonical'dan düşülür;
  // /kiyasla her zaman kendi temiz canonical URL'sine işaret eder.
  return {
    title: "İki Kozmetik Ürünü Yan Yana Kıyasla (INCI & Skor)",
    description:
      "İki kozmetik ürünün içindekiler (INCI) listesini, cilt tipinize göre uyum skorunu, ortak etken maddelerini ve formül farklarını yan yana karşılaştırın.",
    alternates: {
      canonical: `${SITE_URL}/kiyasla`,
    },
  };
}

export default function KiyaslaPage() {
  const allProducts = getAllProducts();
  const payload = buildComparePayload(allProducts, getParsedProductInci);
  const dupeProducts = toDupeProductSummaries(allProducts);

  return (
    <CompareClient
      payload={payload}
      dupeProducts={dupeProducts}
      initialMode="manual"
    />
  );
}
