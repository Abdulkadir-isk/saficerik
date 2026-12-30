"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { ArrowRight, Camera, FileText, Search, Upload, X } from "lucide-react";
import Button from "@/components/ui/Button";
import type { ActiveSourceMeta } from "@/hooks/useAnalyzer";
import { CTA, ctaWithCount } from "@/lib/cta";
import type { Product } from "@/lib/types";

interface ProductSearchProps {
  productQuery: string;
  onProductQueryChange: (value: string) => void;
  searchError: string | null;
  onClearSearchError: () => void;
  ocrRunning: boolean;
  liveSearchMatches: Product[];
  quickSearchProducts: { product: Product; label: string }[];
  hasResult: boolean;
  activeSource: ActiveSourceMeta | null;
  searchInputRef: RefObject<HTMLInputElement | null>;
  cameraInputRef: RefObject<HTMLInputElement | null>;
  galleryInputRef: RefObject<HTMLInputElement | null>;
  onSearchSubmit: (e: React.FormEvent) => void;
  onLoadProduct: (product: Product, shouldScroll?: boolean) => void;
  onOpenPastePanel: () => void;
}

export default function ProductSearch({
  productQuery,
  onProductQueryChange,
  searchError,
  onClearSearchError,
  ocrRunning,
  liveSearchMatches,
  quickSearchProducts,
  hasResult,
  activeSource,
  searchInputRef,
  cameraInputRef,
  galleryInputRef,
  onSearchSubmit,
  onLoadProduct,
  onOpenPastePanel,
}: ProductSearchProps) {
  return (
    <div>
      <form
        onSubmit={onSearchSubmit}
        noValidate
        className="flex flex-col gap-2 sm:flex-row sm:items-stretch"
      >
        <label htmlFor="product-search-input" className="sr-only">
          Ürün, marka veya INCI ara
        </label>
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
          />
          <input
            id="product-search-input"
            ref={searchInputRef}
            type="search"
            value={productQuery}
            disabled={ocrRunning}
            onChange={(e) => {
              onProductQueryChange(e.target.value);
              if (searchError) onClearSearchError();
            }}
            aria-invalid={Boolean(searchError)}
            aria-describedby={searchError ? "product-search-error" : undefined}
            placeholder="Ürün, marka veya INCI ara — örn. CeraVe, Cicaplast, Niacinamide..."
            className="min-h-[48px] w-full rounded-xl border border-field bg-canvas py-3 pl-10 pr-10 text-sm text-ink placeholder:text-stone transition-colors focus:border-brand focus:bg-surface disabled:opacity-60"
          />
          {productQuery && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => {
                onProductQueryChange("");
                onClearSearchError();
                searchInputRef.current?.focus();
              }}
              aria-label="Aramayı temizle"
              className="absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          variant="primary"
          disabled={ocrRunning}
          className="min-h-[48px] sm:shrink-0"
          iconRight={
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          }
        >
          {CTA.analyze}
        </Button>
      </form>

      {searchError && (
        <p
          id="product-search-error"
          role="alert"
          className="mt-2 border-l-2 border-caution py-0.5 pl-3 text-xs font-medium leading-relaxed text-caution"
        >
          {searchError}
        </p>
      )}

      {/* Canlı Arama Sonuç Listesi */}
      {productQuery.trim().length > 0 && (
        <div className="mt-2.5">
          {liveSearchMatches.length > 0 ? (
            <div className="overflow-hidden rounded-xl bg-linen/75">
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-between border-b border-hairline/80 px-3.5 py-2 text-[11px] font-medium text-stone"
              >
                <span>{liveSearchMatches.length} ürün eşleşti</span>
                <span className="font-mono">Seç veya Enter ile analiz et</span>
              </div>
              <ul className="max-h-64 divide-y divide-hairline/80 overflow-y-auto">
                {liveSearchMatches.slice(0, 8).map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => onLoadProduct(product, true)}
                      className="group flex min-h-[44px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-brand-wash/55"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-brand">
                            {product.brand}
                          </span>
                          <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-stone">
                            {product.category}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs font-semibold text-ink group-hover:text-brand sm:text-sm">
                          {product.name}
                        </div>
                      </div>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
                      />
                    </button>
                  </li>
                ))}
              </ul>
              {liveSearchMatches.length > 8 && (
                <div className="border-t border-hairline/80 px-3.5 py-2 text-right">
                  <Link
                    href="/katalog"
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    {ctaWithCount(CTA.showAll, liveSearchMatches.length)} →
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-hairline bg-linen p-3.5 text-xs leading-relaxed text-stone">
              <p className="font-semibold text-ink">
                &ldquo;{productQuery.trim()}&rdquo; için katalogda eşleşme
                bulunamadı.
              </p>
              <p className="mt-1 text-xs text-stone">
                Aradığınız ürün katalogda yok mu? Etiketini kamerayla okutun
                veya INCI listesini yapıştırın.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => cameraInputRef.current?.click()}
                  iconLeft={
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                >
                  {CTA.scan}
                </Button>
                <Button
                  variant="chip"
                  size="sm"
                  onClick={() => galleryInputRef.current?.click()}
                  iconLeft={
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                >
                  {CTA.gallery}
                </Button>
                <Button
                  variant="chip"
                  size="sm"
                  onClick={onOpenPastePanel}
                  iconLeft={
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                >
                  {CTA.pasteInci}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tek Tıkla Popüler Ürün Çipleri */}
      {quickSearchProducts.length > 0 && (
        <div className="-mx-1 mt-2.5 flex items-center gap-2 overflow-x-auto px-1 py-1.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0">
          <span className="mr-0.5 shrink-0 text-xs font-medium text-stone">
            Popüler:
          </span>
          {quickSearchProducts.map(({ product, label }) => {
            const isSelected =
              hasResult && activeSource?.productSlug === product.slug;
            return (
              <Button
                key={product.id}
                variant="chip"
                size="sm"
                aria-pressed={isSelected}
                onClick={() => onLoadProduct(product, true)}
                className="whitespace-nowrap"
              >
                {label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
