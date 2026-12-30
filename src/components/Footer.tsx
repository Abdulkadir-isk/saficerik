import Link from "next/link";
import PageContainer from "@/components/ui/PageContainer";
import { SITE_STATS } from "@/lib/siteStats";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const ingredientCount = SITE_STATS.ingredientCount;

  return (
    <footer className="mt-14 border-t border-hairline bg-linen/60 sm:mt-20">
      <PageContainer className="py-10 lg:py-12">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
          {/* Sol: Wordmark & Kısa Tanım */}
          <div className="max-w-md">
            <span className="inline-flex items-center font-display text-2xl font-semibold tracking-tight text-ink">
              Saf<span className="text-brand">İçerik</span>
            </span>
            <p className="mt-2.5 text-sm leading-relaxed text-stone">
              Kozmetik, dermokozmetik ve kişisel bakım etiketlerinin arkasındaki
              bilimsel INCI listelerini sade Türkçe ile çözümleyen, reklamsız ve
              şeffaf içerik platformu.
            </p>
            <p className="mt-3 font-mono text-xs text-stone">
              {ingredientCount} Kozmetik Bileşen · Türkçe INCI Çözümleyici ·
              Üyeliksiz
            </p>
          </div>

          {/* Sağ: Yalnızca Şeffaflık Grubu (Header tekrarları kaldırıldı) */}
          <nav aria-label="Şeffaflık bağlantıları" className="shrink-0">
            <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
              Şeffaflık
            </h2>
            <ul className="mt-2.5 flex flex-col gap-0.5 text-sm sm:mt-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
              <li>
                <Link
                  href="/hakkinda"
                  className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-brand hover:underline sm:min-h-0"
                >
                  Hakkında &amp; Metodoloji
                </Link>
              </li>
              <li>
                <Link
                  href="/kaynaklar"
                  className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-brand hover:underline sm:min-h-0"
                >
                  Bilimsel Kaynaklar
                </Link>
              </li>
              <li>
                <Link
                  href="/gizlilik"
                  className="inline-flex min-h-[44px] items-center text-ink underline-offset-4 transition-colors hover:text-brand hover:underline sm:min-h-0"
                >
                  Gizlilik Politikası
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-hairline pt-6 text-xs text-stone sm:flex-row sm:items-center">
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
      </PageContainer>
    </footer>
  );
}
