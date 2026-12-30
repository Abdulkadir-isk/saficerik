import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SymbolIcon from "@/components/SymbolIcon";
import Card from "@/components/ui/Card";
import Disclosure from "@/components/ui/Disclosure";
import PageContainer from "@/components/ui/PageContainer";
import SectionHeader from "@/components/ui/SectionHeader";
import { CTA, ctaWithCount } from "@/lib/cta";
import { getAllProducts, getAllSymbols } from "@/lib/data";

export const metadata: Metadata = {
  title: {
    absolute:
      "Kozmetik Ambalaj İşaretleri ve Anlamları (12M, e, Kum Saati) | Safİçerik",
  },
  description:
    "Kozmetik kutularının üzerindeki 6M/12M açık kavanoz (PAO), kum saati, e işareti, kitapçık, daire içinde UVA, vegan ve cruelty-free sembollerinin sade Türkçe anlamları.",
  alternates: {
    canonical: "/semboller",
  },
};

export default function SembollerPage() {
  const symbols = getAllSymbols();
  const products = getAllProducts();
  const productCountBySymbol = new Map<string, number>();

  for (const product of products) {
    for (const symId of product.symbols ?? []) {
      productCountBySymbol.set(
        symId,
        (productCountBySymbol.get(symId) ?? 0) + 1
      );
    }
  }

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      {/* 1. Editöryal Başlık Şeridi */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <SectionHeader
          as="h1"
          overline="Kutu & Şişe Okuma Rehberi"
          title="Kozmetik Ambalaj İşaretleri"
          subtitle="Krem, serum ve güneş koruyucu kutularının arkasındaki küçük sembollerin ne anlama geldiğini ve formüllerinizi nasıl saklamanız gerektiğini öğrenin."
          action={
            <Link
              href="/rafim"
              aria-label="PAO raf sayacını aç"
              className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:underline lg:min-h-0"
            >
              <span>{CTA.openTool}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          }
        />
      </header>

      {/* 2. Tek Açılır Native Accordion Sembol Listesi */}
      <section
        aria-label="Kozmetik ambalaj sembolleri listesi"
        className="mt-8 space-y-3"
      >
        {symbols.map((symbol) => {
          const matchingProductCount = productCountBySymbol.get(symbol.id) ?? 0;

          return (
            <Disclosure
              key={symbol.id}
              id={symbol.slug}
              name="semboller-accordion"
              summary={
                <div className="flex items-center gap-3.5 pr-2 sm:gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linen text-brand sm:h-14 sm:w-14">
                    <SymbolIcon
                      id={symbol.id}
                      className="h-7 w-7 sm:h-9 sm:w-9"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
                        {symbol.category}
                      </span>
                      <span className="font-mono text-xs font-semibold text-terracotta-ink">
                        {symbol.shortLabel}
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-serif text-lg font-medium leading-snug text-ink sm:text-xl">
                      {symbol.title}
                    </h2>
                  </div>
                </div>
              }
            >
              {/* Ne anlama gelir? */}
              <div>
                <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                  Ne anlama gelir?
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {symbol.meaning}
                </p>
              </div>

              <div className="mt-4 space-y-3">
                {/* Ne yapmalısınız? (Kart içi kenarlıksız bg-linen dolgu) */}
                <div className="rounded-xl bg-linen p-3.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                    Ne yapmalısınız?
                  </span>
                  <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
                    {symbol.whatToDo}
                  </p>
                </div>

                {/* Katalogda bu sembole sahip görünür ürünlere filtreli bağlantı */}
                <div className="flex items-center justify-between border-t border-hairline/70 pt-3">
                  {matchingProductCount > 0 ? (
                    <Link
                      href={`/katalog?sembol=${symbol.id}`}
                      aria-label={`${symbol.shortLabel} işaretli ${matchingProductCount} ürünü katalogda gör`}
                      className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
                    >
                      <span>
                        {ctaWithCount(CTA.showAll, matchingProductCount)}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  ) : (
                    <span className="font-mono text-[11px] text-stone">
                      Katalogda bu işareti taşıyan ürün henüz yok
                    </span>
                  )}
                </div>
              </div>
            </Disclosure>
          );
        })}
      </section>

      {/* 3. Bilgilendirme Kartı */}
      <Card
        as="aside"
        aria-label="Ambalaj işaretleri hakkında önemli not"
        className="mt-12 p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta-ink">
              Editöryal Hatırlatma
            </span>
            <h2 className="mt-1.5 font-serif text-2xl font-medium text-ink">
              Semboller Saklama Rehberidir, İçerik Garantisi Değildir
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone">
              Ambalaj işaretleri ürünün raf ömrü ve test standartları hakkında
              bilgi verir; ancak formülün kendi cilt profilinizle uyumunu
              anlamak için her zaman INCI içerik listesini kontrol etmelisiniz.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href="/katalog"
              aria-label="Kataloğa göz at"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-linen px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand sm:text-sm lg:min-h-0 lg:min-w-0"
            >
              {CTA.showAll}
            </Link>
            <Link
              href="/"
              aria-label="Etiket analizine git"
              className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep sm:text-sm lg:min-h-0 lg:min-w-0"
            >
              <span>{CTA.analyze}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </Card>
    </PageContainer>
  );
}
