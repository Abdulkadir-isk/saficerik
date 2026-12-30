import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import Card from "@/components/ui/Card";
import Disclosure from "@/components/ui/Disclosure";
import PageContainer from "@/components/ui/PageContainer";
import { CTA } from "@/lib/cta";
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

export default async function BrandDetailPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);

  if (!brand) {
    notFound();
  }

  const products = getProductsByBrand(brand.slug);
  const otherBrands = getAllBrands().filter((b) => b.slug !== brand.slug);
  const primaryBrands = otherBrands.slice(0, 12);
  const overflowBrands = otherBrands.slice(12);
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
          aria-label="Katalog ve markalara dön"
          className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-stone underline-offset-4 transition-colors hover:text-brand hover:underline lg:min-h-0"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>{CTA.back}</span>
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
      <section aria-label={`${brand.name} ürünleri`} className="mt-8">
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} as="li" product={product} />
          ))}
        </ul>
      </section>

      {/* 3. Diğer Markalar Kartı */}
      {otherBrands.length > 0 && (
        <Card as="section" className="mt-12 p-6 sm:p-8">
          <h2 className="font-serif text-xl font-medium text-ink">
            Diğer Markaları Keşfedin
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {primaryBrands.map((b) => (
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
          {overflowBrands.length > 0 && (
            <Disclosure
              variant="subtle"
              className="mt-4"
              summary={
                <span className="text-xs font-semibold text-ink sm:text-sm">
                  Diğer markalar (+{overflowBrands.length})
                </span>
              }
            >
              <div className="flex flex-wrap gap-2">
                {overflowBrands.map((b) => (
                  <Link
                    key={b.slug}
                    href={`/marka/${b.slug}`}
                    className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-brand hover:text-surface lg:min-h-0 lg:min-w-0 lg:py-1.5"
                  >
                    <span>{b.name}</span>
                    <span className="font-mono text-[11px] text-stone transition-colors group-hover:text-surface/90">
                      {b.count}
                    </span>
                  </Link>
                ))}
              </div>
            </Disclosure>
          )}
        </Card>
      )}
    </PageContainer>
  );
}
