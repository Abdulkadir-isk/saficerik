import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info, PackageCheck } from "lucide-react";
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
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Sayfa Başlığı */}
      <header className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-1 text-xs font-semibold text-[#C94A6A]">
          <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kutu &amp; Şişe Okuma Rehberi</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3D1E2E] sm:text-5xl">
          Kozmetik Ambalaj İşaretleri
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          Krem, serum ve güneş koruyucu kutularının arkasındaki küçük
          sembollerin ne söylediğini ve ürünlerinizi nasıl saklamanız
          gerektiğini öğrenin.
        </p>
      </header>

      {/* 3 Sütunlu Sembol Kartları Izgarası */}
      <section
        aria-label="Kozmetik ambalaj sembolleri listesi"
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {symbols.map((symbol) => (
          <article
            key={symbol.id}
            id={symbol.slug}
            className="flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-6 shadow-sm transition-colors hover:border-[#C94A6A]/70"
          >
            <div>
              {/* Üst Satır: Büyük SVG İkon + Kategori & Başlık */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A]">
                  <SymbolIcon id={symbol.id} className="h-9 w-9" />
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E]">
                        {symbol.category}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#C94A6A]">
                        {symbol.shortLabel}
                      </span>
                    </div>

                    <h2 className="mt-2 font-serif text-xl font-bold leading-snug text-[#3D1E2E]">
                      {symbol.title}
                    </h2>
                  </div>
                </div>

                {/* Bölüm 1: Ne anlama gelir? */}
                <div className="mt-5 border-t border-[#E8C5C8]/70 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E495A]">
                    Ne anlama gelir?
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#3D1E2E]">
                    {symbol.meaning}
                  </p>
                </div>
              </div>

              {/* Bölüm 2: Ne yapmalısın? */}
              <div className="mt-4 rounded-xl border border-[#E8C5C8]/80 bg-[#FAF5F2] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C94A6A]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ne yapmalısın?</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E495A] sm:text-sm">
                  {symbol.whatToDo}
                </p>
              </div>
            </article>
        ))}
      </section>

      {/* Alt Bilgilendirme Bandı */}
      <aside
        aria-label="Ambalaj işaretleri hakkında önemli not"
        className="rounded-2xl border border-[#E8C5C8] bg-[#FDF0F2]/80 p-6 shadow-sm sm:p-7"
      >
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8C5C8] bg-[#FFFFFF] text-[#9B2242]">
              <Info className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#3D1E2E]">
                Önemli Hatırlatma
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#6E495A]">
                Bu işaretler içeriği tek başına değerlendirmez, ürünü doğru
                saklama ve kullanma ipucu verir. Bir ürünün cilt tipinize
                gerçekten uyup uymadığını anlamak için her zaman INCI içerik
                listesini kontrol edin.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:justify-end">
            <Link
              href="/katalog"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8C5C8] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#3D1E2E] transition-colors hover:border-[#C94A6A] hover:text-[#C94A6A]"
            >
              <span>Kataloğa Göz At</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242]"
            >
              <span>Etiket Analiz Et</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
