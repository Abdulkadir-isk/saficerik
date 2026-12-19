import Link from "next/link";
import { getAllIngredients } from "@/lib/data";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const ingredientCount = getAllIngredients().length;

  return (
    <footer className="mt-14 border-t border-hairline bg-linen/60 sm:mt-20">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16 xl:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Sol: Marka Kimliği & Manifesto */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="group inline-flex min-h-[44px] items-center font-display text-2xl font-semibold tracking-tight text-ink sm:min-h-0"
            >
              Saf
              <span className="text-botanical transition-colors group-hover:text-terracotta-ink">
                İçerik
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone">
              Kozmetik, dermokozmetik ve kişisel bakım etiketlerinin arkasındaki
              bilimsel INCI listelerini sade Türkçe ile çözümleyen, reklamsız ve
              şeffaf içerik platformu.
            </p>
            <p className="mt-4 font-mono text-xs text-stone">
              {ingredientCount} Kozmetik Bileşen · Türkçe INCI Çözümleyici ·
              Üyeliksiz
            </p>
          </div>

          {/* Sağ: 8 Temel Sayfanın Tamamı Doğrudan Açık SEO Bağlantısı Olarak Korunur */}
          <nav
            aria-label="Alt bilgi bağlantıları"
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 sm:gap-8 lg:col-span-7"
          >
            <div>
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Platform
              </h2>
              <ul className="mt-2.5 space-y-0.5 text-sm sm:mt-3.5 sm:space-y-2.5">
                <li>
                  <Link
                    href="/"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    Etiket Analizi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/katalog"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    Katalog &amp; Markalar
                  </Link>
                </li>
                <li>
                  <Link
                    href="/rafim"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    Ürün Rafım (PAO)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Formül Araçları
              </h2>
              <ul className="mt-2.5 space-y-0.5 text-sm sm:mt-3.5 sm:space-y-2.5">
                <li>
                  <Link
                    href="/kiyasla"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    Ürün Kıyasla
                  </Link>
                </li>
                <li>
                  <Link
                    href="/muadil"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    Muadil Bulucu
                  </Link>
                </li>
                <li>
                  <Link
                    href="/rutin"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    Rutin Kontrolü
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                İçerik Rehberi
              </h2>
              <ul className="mt-2.5 space-y-0.5 text-sm sm:mt-3.5 sm:space-y-2.5">
                <li>
                  <Link
                    href="/sozluk"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    İçerik Sözlüğü
                  </Link>
                </li>
                <li>
                  <Link
                    href="/semboller"
                    className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-botanical hover:underline sm:min-h-0"
                  >
                    Ambalaj İşaretleri
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-hairline pt-6 text-xs text-stone sm:flex-row sm:items-center">
          <p>
            Bilgilendirme: Safİçerik analizleri kozmetik içerik okuryazarlığı
            amaçlıdır; tıbbi teşhis veya dermatolojik tedavi önerisi yerine
            geçmez.
          </p>
          <p
            suppressHydrationWarning
            className="shrink-0 font-mono text-[11px] text-stone"
          >
            © {currentYear} Safİçerik
          </p>
        </div>
      </div>
    </footer>
  );
}
