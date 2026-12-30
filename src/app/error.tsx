"use client";

import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { CTA } from "@/lib/cta";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorBoundaryProps) {
  return (
    <PageContainer className="py-12 sm:py-20">
      <Card
        as="section"
        role="alert"
        className="mx-auto max-w-2xl border-l-4 border-l-risk p-6 sm:p-10"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-risk-wash px-3 py-1 font-mono text-xs font-semibold text-risk">
          <span>BEKLENMEYEN HATA</span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Sayfa yüklenirken bir sorun oluştu
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-stone sm:text-base">
          Geçici bir çalışma hatası meydana geldi. Tarayıcınızda saklanan cilt
          profili, kişisel kara liste ve PAO ürün rafı kayıtlarınız güvende
          tutulur.
        </p>

        {error.digest && (
          <p className="mt-3 font-mono text-xs text-stone">
            Hata kodu: {error.digest}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-surface shadow-brand-cta transition-colors hover:bg-brand-deep"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{CTA.retry}</span>
          </button>

          <Link
            href="/"
            className="group inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-linen px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand"
          >
            <span>{CTA.home}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}
