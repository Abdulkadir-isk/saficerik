import Link from "next/link";
import { ArrowRight, BookOpen, FlaskConical, LayoutGrid } from "lucide-react";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { CTA } from "@/lib/cta";

export default function NotFound() {
  return (
    <PageContainer className="py-12 sm:py-20">
      <Card as="section" className="mx-auto max-w-2xl p-6 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-terracotta-wash px-3 py-1 font-mono text-xs font-semibold text-terracotta-ink">
          <span>404 · SAYFA BULUNAMADI</span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Aradığınız sayfa bulunamadı
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-stone sm:text-base">
          Bağlantı taşınmış, silinmiş ya da adres hatalı yazılmış olabilir.
          Aşağıdaki kısayollardan etiket analizine, ürün kataloğuna veya Türkçe
          INCI sözlüğüne doğrudan geçebilirsiniz.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-surface shadow-brand-cta transition-colors hover:bg-brand-deep"
          >
            <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{CTA.home}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/katalog"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-linen px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand"
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Katalog</span>
          </Link>

          <Link
            href="/sozluk"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-linen px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>İçerik Sözlüğü</span>
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}
