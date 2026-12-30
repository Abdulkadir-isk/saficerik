import type { Metadata } from "next";
import Link from "next/link";
import CatalogBrowser from "@/components/CatalogBrowser";
import { buttonClassName } from "@/components/ui/Button";
import Disclosure from "@/components/ui/Disclosure";
import PageContainer from "@/components/ui/PageContainer";
import { getCatalogFormulaFlagsMap } from "@/lib/catalog";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
} from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Katalog & Markalar — Kozmetik İçerik Rehberi",
    description:
      "Türkiye'de popüler kozmetik ve dermokozmetik ürünlerini marka, kategori ve analizden türetilmiş formül bulgularına göre inceleyin; tek tıkla INCI etiketlerini çözümleyin.",
    alternates: {
      canonical: `${SITE_URL}/katalog`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function KatalogPage() {
  const products = getAllProducts();
  const brands = getAllBrands().slice(0, 16);
  const categories = getAllCategories();
  // SSG sırasında bir kez hesaplanıp önbelleğe alınır; istemcide yeniden türetilmez
  const flagsByProductId = getCatalogFormulaFlagsMap(products);

  return (
    <>
      <CatalogBrowser
        products={products}
        flagsByProductId={flagsByProductId}
      />

      {/* Sunucu tarafında statik olarak basılan taranabilir Marka & Kategori bağlantı bandı */}
      <PageContainer
        as="section"
        aria-label="Marka ve kategori rehber sayfaları"
        className="pb-10 pt-2"
      >
        <Disclosure
          summary={
            <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Rehber Sayfaları
                </span>
                <h2 className="mt-0.5 font-display text-lg font-semibold text-ink sm:text-xl">
                  Markalar ve Kategoriler
                </h2>
              </div>
              <span className="rounded-full bg-linen px-3 py-1 font-mono text-xs font-semibold text-stone">
                {brands.length} marka · {categories.length} kategori
              </span>
            </div>
          }
        >
          <div className="space-y-6">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                Markalar ({brands.length})
              </h3>
              <ul
                aria-label="Marka sayfaları"
                className="mt-3 flex flex-wrap gap-2"
              >
                {brands.map((brand) => (
                  <li key={brand.slug}>
                    <Link
                      href={`/marka/${brand.slug}`}
                      className={buttonClassName({
                        variant: "chip",
                        size: "sm",
                      })}
                    >
                      <span>{brand.name}</span>
                      <span className="font-mono text-[11px] font-medium text-stone">
                        ({brand.count})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-hairline/70 pt-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                Kategoriler ({categories.length})
              </h3>
              <ul
                aria-label="Kategori sayfaları"
                className="mt-3 flex flex-wrap gap-2"
              >
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/kategori/${category.slug}`}
                      className={buttonClassName({
                        variant: "chip",
                        size: "sm",
                      })}
                    >
                      <span>{category.name}</span>
                      <span className="font-mono text-[11px] font-medium text-stone">
                        ({category.count})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Disclosure>
      </PageContainer>
    </>
  );
}
