import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[#E8C5C8] bg-[#FFFFFF]/70">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/"
              className="font-serif text-xl font-semibold tracking-tight text-[#3D1E2E]"
            >
              Saf<em className="italic text-[#C94A6A]">İçerik</em>
            </Link>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#6E495A]">
              Kozmetik ve kişisel bakım etiketlerini sade Türkçe ile çözümleyen,
              şeffaf ve reklamsız içerik rehberi.
            </p>
          </div>

          <nav
            aria-label="Alt bilgi bağlantıları"
            className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-[#6E495A]"
          >
            <Link href="/" className="transition-colors hover:text-[#C94A6A]">
              Etiket Analizi
            </Link>
            <Link href="/katalog" className="transition-colors hover:text-[#C94A6A]">
              Katalog
            </Link>
            <Link href="/kiyasla" className="transition-colors hover:text-[#C94A6A]">
              Kıyasla
            </Link>
            <Link href="/muadil" className="transition-colors hover:text-[#C94A6A]">
              Muadil Bul
            </Link>
            <Link href="/rutin" className="transition-colors hover:text-[#C94A6A]">
              Rutin
            </Link>
            <Link href="/sozluk" className="transition-colors hover:text-[#C94A6A]">
              Sözlük
            </Link>
            <Link href="/semboller" className="transition-colors hover:text-[#C94A6A]">
              İşaretler
            </Link>
            <Link href="/rafim" className="transition-colors hover:text-[#C94A6A]">
              Rafım
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-[#E8C5C8]/70 pt-6 text-xs text-[#6E495A] sm:flex-row sm:items-center">
          <p>
            Bilgilendirme: Safİçerik analizleri içerik okuryazarlığı amaçlıdır;
            tıbbi teşhis veya dermatolojik tedavi önerisi yerine geçmez.
          </p>
          <p
            suppressHydrationWarning
            className="shrink-0 font-mono text-[11px] text-[#6E495A]"
          >
            © {currentYear} Safİçerik
          </p>
        </div>
      </div>
    </footer>
  );
}
