import type { Metadata } from "next";
import ShelfTrackerClient from "@/components/ShelfTrackerClient";
import { getParsedProductInci } from "@/lib/catalog";
import { getAllIngredients, getAllProducts } from "@/lib/data";
import { buildShelfPayload } from "@/lib/projections";

export const metadata: Metadata = {
  title: "Ürün Rafım — Kozmetik Açılış Tarihi ve PAO (6M/12M) Sayacı",
  description:
    "Yeni açtığınız krem, serum ve güneş koruyucuların açılış tarihini ve 6M / 12M PAO kullanım süresini kaydedin; tarihi yaklaşan ürünlerinizi tek bakışta takip edin.",
  alternates: {
    canonical: "/rafim",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RafimPage() {
  const payload = buildShelfPayload(
    getAllProducts(),
    getAllIngredients(),
    getParsedProductInci
  );

  return <ShelfTrackerClient payload={payload} />;
}
