import Link from "next/link";
import { getAllIngredients } from "@/lib/data";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const ingredientCount = getAllIngredients().length;

  return (
    <footer className="mt-20 border-t border-hairline bg-linen/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Sol: Marka Kimliği & Manifesto */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-block font-serif text-2xl font-medium tracking-tight text-ink"
            >
              Saf<em className="italic text-botanical">İçerik</em>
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
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
          >
            <div>
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Platform
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/"
                    className="text-ink transition-colors hover:text-botanical"
                  >
                    Etiket Analizi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/katalog"
                    className="text-ink transition-colors hover:text-botanical"
                  >
                    Katalog &amp; Markalar
                  </Link>
                </li>
                <li>
                  <Link
                    href="/rafim"
                    className="text-ink transition-colors hover:text-botanical"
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
              <ul className="mt-3.5 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/kiyasla"
                    className="text-ink transition-colors hover:text-botanical"
                  >
                    Ürün Kıyasla
                  </Link>
                </li>
                <li>
                  <Link
                    href="/muadil"
                    className="text-ink transition-colors hover:text-botanical"
                  >
                    Muadil Bulucu
                  </Link>
                </li>
                <li>
                  <Link
                    href="/rutin"
                    className="text-ink transition-colors hover:text-botanical"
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
              <ul className="mt-3.5 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/sozluk"
                    className="text-ink transition-colors hover:text-botanical"
                  >
                    İçerik Sözlüğü
                  </Link>
                </li>
                <li>
                  <Link
                    href="/semboller"
                    className="text-ink transition-colors hover:text-botanical"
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
