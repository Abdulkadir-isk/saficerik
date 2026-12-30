import type { Metadata } from "next";
import CompareClient from "@/components/CompareClient";
import { getParsedProductInci } from "@/lib/catalog";
import { getAllProducts } from "@/lib/data";
import {
  buildComparePayload,
  toDupeProductSummaries,
} from "@/lib/projections";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kozmetik Muadil (Dupe) Bulucu — İçerik Benzerlik Analizi",
  description:
    "Sevdiğiniz kozmetik ürünlerin etken madde ve formül yapısına en çok benzeyen alternatif muadil (dupe) ürünleri yüzde benzerlik skoruyla bulun.",
  alternates: {
    canonical: `${SITE_URL}/muadil`,
  },
};

export default function MuadilPage() {
  const allProducts = getAllProducts();
  const payload = buildComparePayload(allProducts, getParsedProductInci);
  const dupeProducts = toDupeProductSummaries(allProducts);

  return (
    <CompareClient
      payload={payload}
      dupeProducts={dupeProducts}
      initialMode="dupe"
    />
  );
}
