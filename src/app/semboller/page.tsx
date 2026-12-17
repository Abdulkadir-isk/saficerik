import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SymbolIcon from "@/components/SymbolIcon";
import { getAllSymbols } from "@/lib/data";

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

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* 1. Editöryal Başlık Şeridi */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-botanical">
          Kutu &amp; Şişe Okuma Rehberi
        </span>

        <div className="mt-2.5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Kozmetik Ambalaj İşaretleri
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
              Krem, serum ve güneş koruyucu kutularının arkasındaki küçük
              sembollerin ne anlama geldiğini ve formüllerinizi nasıl
              saklamanız gerektiğini öğrenin.
            </p>
          </div>

          <Link
            href="/rafim"
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-botanical underline-offset-4 transition-colors hover:underline lg:min-h-0"
          >
            <span>PAO Raf Sayacını Aç</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </header>

      {/* 2. Dergi Rehberi Görünümü: 3 Sütunlu Çerçevesiz Sembol Monografileri */}
      <section
        aria-label="Kozmetik ambalaj sembolleri listesi"
        className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10"
      >
        {symbols.map((symbol) => (
          <article
            key={symbol.id}
            id={symbol.slug}
            className="flex flex-col justify-between border-t border-hairline pt-7"
          >
            <div>
              {/* Üst Satır: Büyük SymbolIcon SVG + Kategori & Başlık */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linen text-botanical">
                  <SymbolIcon id={symbol.id} className="h-9 w-9" />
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

                  <h2 className="mt-2 font-serif text-xl font-medium leading-snug text-ink">
                    {symbol.title}
                  </h2>
                </div>
              </div>

              {/* Ne anlama gelir? */}
              <div className="mt-5">
                <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                  Ne anlama gelir?
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {symbol.meaning}
                </p>
              </div>
            </div>

            {/* Ne yapmalısınız? (border-l-2 Şerit) */}
            <div className="mt-5 border-l-2 border-botanical py-0.5 pl-4">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical">
                Ne yapmalısınız?
              </span>
              <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
                {symbol.whatToDo}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* 3. Keten Bilgilendirme Bandı */}
      <aside
        aria-label="Ambalaj işaretleri hakkında önemli not"
        className="mt-16 rounded-2xl bg-linen p-6 sm:p-8"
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
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-botanical-wash hover:text-botanical sm:text-sm lg:min-h-0 lg:min-w-0"
            >
              Kataloğa Göz At
            </Link>
            <Link
              href="/"
              className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-botanical px-5 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep sm:text-sm lg:min-h-0 lg:min-w-0"
            >
              <span>Etiket Analizine Git</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
