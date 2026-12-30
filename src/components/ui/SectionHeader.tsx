import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CTA } from "@/lib/cta";

export interface SectionHeaderProps {
  /** Üst etiket (DESIGN.md label-overline: 0.6875rem / 600 / 0.14em / büyük harf). */
  overline?: ReactNode;
  /** Ana başlık (DESIGN.md headline/title: font-display 600). */
  title: ReactNode;
  /** Tek cümlelik yardımcı alt başlık (text-stone). */
  subtitle?: ReactNode;
  /** Sağda özel aksiyon (segment kontrol / çip grubu / bağlantı). */
  action?: ReactNode;
  /** `action` verilmediğinde sağda `CTA.showAll` bağlantısı üretir. */
  href?: string;
  /** `href` bağlantısının görünen metni (varsayılan: `CTA.showAll`). */
  hrefLabel?: string;
  /** `href` bağlantısı için erişilebilir isim. */
  hrefAriaLabel?: string;
  /** Başlık düzeyi: sayfa üst başlığında `h1`, bölüm başlıklarında `h2` (varsayılan). */
  as?: "h1" | "h2";
  /** `aria-labelledby` bağlaması için isteğe bağlı başlık kimliği. */
  titleId?: string;
  className?: string;
}

/**
 * Sayfa ve bölüm başlıklarını ortak ritim ve tipografi hiyerarşisinde birleştirir.
 * Düzen: `flex flex-wrap items-end justify-between gap-4`.
 */
export default function SectionHeader({
  overline,
  title,
  subtitle,
  action,
  href,
  hrefLabel,
  hrefAriaLabel,
  as: Heading = "h2",
  titleId,
  className,
}: SectionHeaderProps) {
  const headingClass =
    Heading === "h1"
      ? "mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
      : "mt-1.5 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl";

  return (
    <div
      className={["flex flex-wrap items-end justify-between gap-4", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="min-w-0 max-w-2xl">
        {overline && (
          <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-brand">
            {overline}
          </span>
        )}
        <Heading id={titleId} className={headingClass}>
          {title}
        </Heading>
        {subtitle && (
          <p className="mt-2 text-sm leading-relaxed text-stone sm:text-[15px]">
            {subtitle}
          </p>
        )}
      </div>

      {action ? (
        <div className="shrink-0">{action}</div>
      ) : href ? (
        <Link
          href={href}
          aria-label={hrefAriaLabel}
          className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-sm transition-colors hover:border-brand/40 hover:text-brand lg:min-h-0"
        >
          <span>{hrefLabel ?? CTA.showAll}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </div>
  );
}
