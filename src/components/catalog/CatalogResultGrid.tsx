"use client";

import Link from "next/link";
import { ArrowRight, Camera } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import {
  PACKAGING_THEMES,
  type PackagingTheme,
} from "@/components/packaging3d/packagingConfig";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import {
  CATALOG_PAGE_SIZE,
  paginateList,
  remainingCount,
} from "@/lib/catalog";
import { CTA, ctaMore } from "@/lib/cta";
import type { FormulaFlags } from "@/lib/formulaFlags";
import type { Product, ScoreResult, SkinProfile } from "@/lib/types";

interface CatalogResultGridProps {
  products: Product[];
  page?: number;
  onLoadMore?: () => void;
  flagsByProductId: Record<string, FormulaFlags>;
  packagingByProductId: Map<string, PackagingTheme>;
  scoresByProductId: Map<string, ScoreResult>;
  prefsReady: boolean;
  profile: SkinProfile;
  onResetFilters: () => void;
}

export default function CatalogResultGrid({
  products,
  page = 1,
  onLoadMore,
  flagsByProductId,
  packagingByProductId,
  scoresByProductId,
  prefsReady,
  profile,
  onResetFilters,
}: CatalogResultGridProps) {
  if (products.length === 0) {
    return (
      <Card id="catalog-panel" className="mt-4 p-6 sm:p-8">
        <p className="font-serif text-xl font-medium text-ink">
          Eşleşen ürün bulunamadı
        </p>
        <p className="mt-1.5 text-sm text-stone">
          Arama terimini değiştirebilir veya filtreleri sıfırlayarak tüm
          kataloğa dönebilirsiniz.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" size="lg" onClick={onResetFilters}>
            {CTA.reset}
          </Button>
        </div>

        <Link
          href="/?tab=ocr"
          className="group mt-5 flex min-h-[48px] items-center justify-between gap-3 rounded-xl border border-brand/20 bg-brand-wash/60 px-4 py-3.5 text-left transition-colors hover:border-brand/40 hover:bg-brand-wash"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-brand shadow-sm"
            >
              <Camera className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold leading-snug text-ink group-hover:text-brand sm:text-sm">
              Aradığınız ürün katalogda yok mu? Etiketini kamerayla okutun veya
              INCI listesini yapıştırın
            </span>
          </div>
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-brand transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </Link>
      </Card>
    );
  }

  const visibleProducts = paginateList(products, page, CATALOG_PAGE_SIZE);
  const remaining = remainingCount(products, visibleProducts.length);

  return (
    <div id="catalog-panel">
      <ul className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6">
        {visibleProducts.map((product) => {
          const packagingTheme =
            packagingByProductId.get(product.id) ?? PACKAGING_THEMES.dropper;
          const scoreResult = scoresByProductId.get(product.id);
          const flags = flagsByProductId[product.id];

          return (
            <ProductCard
              key={product.id}
              as="li"
              product={product}
              packagingTheme={packagingTheme}
              scoreResult={scoreResult}
              prefsReady={prefsReady}
              profile={profile}
              flags={flags}
            />
          );
        })}
      </ul>

      <div className="mt-8 flex flex-col items-center gap-2.5">
        {remaining > 0 && onLoadMore && (
          <Button variant="secondary" size="lg" onClick={onLoadMore}>
            {ctaMore(Math.min(CATALOG_PAGE_SIZE, remaining))}
          </Button>
        )}
        <p aria-live="polite" className="font-mono text-xs text-stone">
          {visibleProducts.length} / {products.length} ürün gösterildi
        </p>
      </div>
    </div>
  );
}
