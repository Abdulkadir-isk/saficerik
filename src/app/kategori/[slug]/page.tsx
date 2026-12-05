import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Layers, Scale, Sparkles } from "lucide-react";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import {
  getAllCategories,
  getCategoryBySlug,
  getProductsByCategory,
} from "@/lib/data";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllCategories().map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return {
      title: "Kategori Bulunamadı",
    };
  }

  return {
    title: {
      absolute: `${category.name} İçindekiler (INCI) Analizi ve Ürünler | Safİçerik`,
    },
    description: `${category.name} kategorisindeki ${category.count} popüler ürünün Türkçe INCI içerik listesini, gözenek tıkama ve hassas cilt uyumunu karşılaştırın.`,
    alternates: {
      canonical: `/kategori/${category.slug}`,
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

export default async function CategoryDetailPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const products = getProductsByCategory(category.slug);
  const otherCategories = getAllCategories().filter(
    (c) => c.slug !== category.slug
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Üst Dönüş Bağlantısı */}
      <div>
        <Link
          href="/katalog"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#6E495A] transition-colors hover:border-[#C94A6A] hover:text-[#C94A6A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Katalog &amp; Markalara Dön</span>
        </Link>
      </div>

      {/* Kategori Başlık Kartı */}
      <header className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-6 shadow-sm sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3 py-1 text-xs font-semibold text-[#C94A6A]">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kategori İçerik Rehberi</span>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#3D1E2E] sm:text-4xl">
            {category.name}
          </h1>
          <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-3.5 py-1 font-mono text-xs font-semibold text-[#3D1E2E]">
            {products.length} Kayıtlı Ürün
          </span>
        </div>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          <strong>{category.name}</strong> kategorisinde yer alan ürünlerin
          içerik formüllerini inceleyin; parfüm, uçucu alkol ve aktif bileşen
          farklarını tek tıkla analiz edin.
        </p>
      </header>

      {/* Kategori Ürünleri Grid */}
      <section
        aria-label={`${category.name} ürünleri`}
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {products.map((product) => {
          const { preview, remaining } = formatShortInci(product.inci, 6);

          return (
            <article
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:border-[#C94A6A]/80 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/marka/${product.brandSlug}`}
                    className="text-xs font-bold uppercase tracking-wider text-[#C94A6A] transition-colors hover:text-[#9B2242] hover:underline"
                  >
                    {product.brand}
                  </Link>
                  <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E]">
                    {product.category}
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-lg font-semibold leading-snug text-[#3D1E2E]">
                  {product.name}
                </h2>

                <div className="mt-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-2.5 py-0.5 text-[11px] font-medium text-[#9B2242]">
                    <Sparkles
                      className="h-3 w-3 text-[#C94A6A]"
                      aria-hidden="true"
                    />
                    {product.badge}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-[#E8C5C8]/70 bg-[#FAF5F2]/80 p-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E495A]">
                    INCI Önizlemesi
                  </span>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-[#6E495A]">
                    {preview}
                    {remaining > 0 && (
                      <span className="ml-1 font-sans text-[11px] font-medium text-[#C94A6A]">
                        +{remaining} bileşen daha
                      </span>
                    )}
                  </p>
                </div>

                <ProductSymbolRow symbols={product.symbols} />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8C5C8]/60 pt-3.5">
                <Link
                  href={`/kiyasla?a=${product.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] px-3.5 py-2 text-xs font-semibold text-[#3D1E2E] transition-colors hover:border-[#C94A6A] hover:bg-[#FDF0F2] hover:text-[#C94A6A]"
                >
                  <Scale className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
                  <span>Kıyasla</span>
                </Link>

                <Link
                  href={`/?product=${product.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242]"
                >
                  <span>Etiketi Çözümle</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* Diğer Kategoriler Hızlı Geçiş */}
      {otherCategories.length > 0 && (
        <section className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-6 shadow-sm">
          <h2 className="font-serif text-lg font-semibold text-[#3D1E2E]">
            Diğer Kategorilere Göz Atın
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {otherCategories.map((c) => (
              <Link
                key={c.slug}
                href={`/kategori/${c.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-3 py-1 text-xs font-medium text-[#3D1E2E] transition-colors hover:border-[#C94A6A] hover:bg-[#FDF0F2] hover:text-[#C94A6A]"
              >
                <span>{c.name}</span>
                <span className="font-mono text-[11px] text-[#6E495A]">
                  ({c.count})
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
