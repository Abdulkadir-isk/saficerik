import type { Metadata } from "next";
import ShelfTrackerClient from "@/components/ShelfTrackerClient";
import { getAllIngredients, getAllProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Ürün Rafım — Kozmetik Açılış Tarihi ve PAO (6M/12M) Sayacı",
  description:
    "Yeni açtığınız krem, serum ve güneş koruyucuların açılış tarihini ve 6M / 12M PAO kullanım süresini kaydedin; tarihi yaklaşan ürünlerinizi tek bakışta takip edin.",
  alternates: {
    canonical: "/rafim",
  },
};

export default function RafimPage() {
  const catalogProducts = getAllProducts();
  const ingredients = getAllIngredients();

  return (
    <ShelfTrackerClient
      catalogProducts={catalogProducts}
      ingredients={ingredients}
    />
  );
}
