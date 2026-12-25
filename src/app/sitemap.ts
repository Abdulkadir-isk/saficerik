import type { MetadataRoute } from "next";
import {
  getAllBrands,
  getAllCategories,
  getAllIngredients,
} from "@/lib/data";

import { DATA_LAST_UPDATED, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = DATA_LAST_UPDATED;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/katalog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/kiyasla`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/muadil`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/rutin`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/sozluk`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/semboller`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/hakkinda`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/gizlilik`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/kaynaklar`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const ingredientRoutes: MetadataRoute.Sitemap = getAllIngredients().map(
    (ingredient) => ({
      url: `${SITE_URL}/icerik/${ingredient.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    })
  );

  const brandRoutes: MetadataRoute.Sitemap = getAllBrands().map((brand) => ({
    url: `${SITE_URL}/marka/${brand.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = getAllCategories().map(
    (category) => ({
      url: `${SITE_URL}/kategori/${category.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  );

  return [
    ...staticRoutes,
    ...ingredientRoutes,
    ...brandRoutes,
    ...categoryRoutes,
  ];
}
