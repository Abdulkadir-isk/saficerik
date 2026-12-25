import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import Card from "@/components/ui/Card";
import { formatInciPreview } from "@/lib/inciPreview";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  brandAsLink?: boolean;
  categoryAsLink?: boolean;
  showInciPreview?: boolean;
  headingAs?: "h2" | "h3";
}

/**
 * Marka, kategori ve içerik monografi sayfalarındaki ortak ürün vitrin kartı.
 */
export default function ProductCard({
  product,
  brandAsLink = true,
  categoryAsLink = true,
  showInciPreview = true,
  headingAs: Heading = "h2",
}: ProductCardProps) {
  const inciPreview = showInciPreview
    ? formatInciPreview(product.inci, 6)
    : null;

  return (
    <Card
      as="article"
      interactive
      className="flex min-w-0 flex-col justify-between p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {brandAsLink ? (
            <Link
              href={`/marka/${product.brandSlug}`}
              className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand underline-offset-4 hover:underline"
            >
              {product.brand}
            </Link>
          ) : (
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
              {product.brand}
            </span>
          )}

          {categoryAsLink ? (
            <Link
              href={`/kategori/${product.categorySlug}`}
              className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink transition-colors hover:bg-brand-wash hover:text-brand"
            >
              {product.category}
            </Link>
          ) : (
            <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
              {product.category}
            </span>
          )}
        </div>

        <Heading className="mt-2 font-serif text-xl font-medium leading-snug text-ink">
          {product.name}
        </Heading>

        <div className="mt-2 flex items-start gap-1.5 text-xs font-medium text-stone">
          <span
            aria-hidden="true"
            className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
          />
          <span>{product.badge}</span>
        </div>

        {inciPreview && (
          <div className="mt-4 rounded-xl bg-linen px-3.5 py-2.5">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
              INCI Önizlemesi
            </span>
            <p className="mt-1 break-words font-mono text-xs leading-relaxed text-stone">
              {inciPreview.preview}
              {inciPreview.remaining > 0 && (
                <span className="ml-1.5 font-sans text-[11px] font-medium text-terracotta-ink">
                  +{inciPreview.remaining} bileşen
                </span>
              )}
            </p>
          </div>
        )}

        <ProductSymbolRow symbols={product.symbols} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-2">
        <Link
          href={`/kiyasla?a=${product.slug}`}
          aria-label={`${product.brand} ${product.name} ürününü kıyasla`}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0 lg:min-w-0"
        >
          Kıyasla
        </Link>

        <Link
          href={`/?product=${product.slug}`}
          aria-label={`${product.brand} ${product.name} etiketini çözümle`}
          className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
        >
          <span>Etiketi Çözümle</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </Card>
  );
}
