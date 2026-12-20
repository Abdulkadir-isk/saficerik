import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import {
  getAllBrands,
  getBrandBySlug,
  getProductsByBrand,
} from "@/lib/data";
import { SITE_URL } from "@/lib/site";

interface BrandPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllBrands().map((brand) => ({
    slug: brand.slug,
  }));
}

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);

  if (!brand) {
    return {
      title: "Marka Bulunamadı",
    };
  }

  return {
    title: {
      absolute: `${brand.name} Ürünleri İçindekiler (INCI) Analizi | Safİçerik`,
    },
    description: `${brand.name} markasına ait ${brand.count} popüler ürünün Türkçe içerik (INCI) listesini, parfüm ve gözenek tıkama durumunu cilt tipinize göre analiz edin.`,
    alternates: {
      canonical: `/marka/${brand.slug}`,
    },
  };
}

function formatShortInci(inci: string, maxItems = 6): {
  preview: string;
  remaining: number;
} {
  const parts = inci
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (parts.length <= maxItems) {
    return { preview: parts.join(", "), remaining: 0 };
  }

  return {
    preview: parts.slice(0, maxItems).join(", "),
    remaining: parts.length - maxItems,
  };
}

export default async function BrandDetailPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);

  if (!brand) {
    notFound();
  }

  const products = getProductsByBrand(brand.slug);
  const otherBrands = getAllBrands().filter((b) => b.slug !== brand.slug);
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Ana Sayfa",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Katalog",
        item: `${SITE_URL}/katalog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: brand.name,
        item: `${SITE_URL}/marka/${brand.slug}`,
      },
    ],
  };

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      <JsonLd data={breadcrumbJsonLd} />
      {/* Üst Dönüş Bağlantısı */}
      <div>
        <Link
          href="/katalog"
          className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-stone underline-offset-4 transition-colors hover:text-brand hover:underline lg:min-h-0"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Katalog &amp; Markalara Dön</span>
        </Link>
      </div>

      {/* 1. Marka Editöryal Başlığı */}
      <header className="mt-5 border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Marka İçerik İncelemesi
        </span>

        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="break-words font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
            {brand.name}
          </h1>
          <span className="font-mono text-xs text-stone">
            {products.length} kayıtlı ürün
          </span>
        </div>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone sm:text-[15px]">
          <strong className="font-semibold text-ink">{brand.name}</strong>{" "}
          ürünlerinin tam içindekiler (INCI) listesini ve öne çıkan formül
          özelliklerini inceleyin; dilediğiniz ürünü tek tıkla kendi cilt
          profilinize göre puanlayın.
        </p>
      </header>

      {/* 2. Marka Ürünleri 3 Sütunlu Kart Izgarası */}
      <section
        aria-label={`${brand.name} ürünleri`}
        className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6"
      >
        {products.map((product) => {
          const { preview, remaining } = formatShortInci(product.inci, 6);

          return (
            <Card
              as="article"
              interactive
              key={product.id}
              className="flex min-w-0 flex-col justify-between p-5 sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                    {product.brand}
                  </span>
                  <Link
                    href={`/kategori/${product.categorySlug}`}
                    className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink transition-colors hover:bg-brand-wash hover:text-brand"
                  >
                    {product.category}
                  </Link>
                </div>

                <h2 className="mt-2 font-serif text-xl font-medium leading-snug text-ink">
                  {product.name}
                </h2>

                <div className="mt-2 flex items-start gap-1.5 text-xs font-medium text-stone">
                  <span
                    aria-hidden="true"
                    className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                  />
                  <span>{product.badge}</span>
                </div>

                <div className="mt-4 rounded-xl bg-linen px-3.5 py-2.5">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                    INCI Önizlemesi
                  </span>
                  <p className="mt-1 break-words font-mono text-xs leading-relaxed text-stone">
                    {preview}
                    {remaining > 0 && (
                      <span className="ml-1.5 font-sans text-[11px] font-medium text-terracotta-ink">
                        +{remaining} bileşen
                      </span>
                    )}
                  </p>
                </div>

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
        })}
      </section>

      {/* 3. Diğer Markalar Kartı */}
      {otherBrands.length > 0 && (
        <Card as="section" className="mt-12 p-6 sm:p-8">
          <h2 className="font-serif text-xl font-medium text-ink">
            Diğer Markaları Keşfedin
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {otherBrands.map((b) => (
              <Link
                key={b.slug}
                href={`/marka/${b.slug}`}
                className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-linen px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-brand hover:text-surface lg:min-h-0 lg:min-w-0 lg:py-1.5"
              >
                <span>{b.name}</span>
                <span className="font-mono text-[11px] text-stone transition-colors group-hover:text-surface/90">
                  {b.count}
                </span>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </PageContainer>
  );
}
