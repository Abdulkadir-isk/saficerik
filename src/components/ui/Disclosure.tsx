import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export type DisclosureVariant = "card" | "subtle";

export interface DisclosureProps {
  /** Özet başlığı (<summary> içinde render edilir). */
  summary: ReactNode;
  /** Açıldığında akış içinde görünür hale gelen içerik. */
  children: ReactNode;
  /** İlk yüklemede açık başlamasını sağlar (varsayılan: false). */
  defaultOpen?: boolean;
  /** Modern tarayıcılarda aynı gruptaki native <details> öğelerini tek-açılır accordion yapar. */
  name?: string;
  /** Anchor / derin bağlantı için isteğe bağlı DOM kimliği. */
  id?: string;
  /**
   * Yüzey dili:
   * - `card`: Bağımsız kenarlıklı yüzey kartı (`rounded-2xl border border-hairline bg-surface shadow-card`).
   * - `subtle`: Bir `<Card>` içinde kullanıldığında çift kenarlığı önleyen `bg-linen` dolgu.
   */
  variant?: DisclosureVariant;
  className?: string;
  summaryClassName?: string;
  contentClassName?: string;
}

const DETAILS_VARIANT_CLASS: Record<DisclosureVariant, string> = {
  card: "group rounded-2xl border border-hairline bg-surface shadow-card",
  subtle: "group rounded-xl bg-linen",
};

const SUMMARY_VARIANT_CLASS: Record<DisclosureVariant, string> = {
  card: "flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-left transition-colors hover:bg-linen/50 [&::-webkit-details-marker]:hidden sm:px-6 sm:py-4",
  subtle:
    "flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-left transition-colors hover:bg-brand-wash/60 [&::-webkit-details-marker]:hidden sm:px-5 sm:py-3",
};

const CONTENT_VARIANT_CLASS: Record<DisclosureVariant, string> = {
  card: "border-t border-hairline/70 px-5 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5",
  subtle: "border-t border-hairline/70 px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5 sm:pt-4",
};

/**
 * İstemci JS gerektirmeyen native `<details>` / `<summary>` açılır bileşeni.
 * - Klavye (Enter / Space) ve ekran okuyucu semantiği tarayıcı tarafından yerel olarak sağlanır.
 * - Akış içinde açılır (konumlandırma `static`), böylece CLS üretmez.
 * - `@media print` kuralları kapalı içeriklerin yazdırmada görünür olmasını sağlar.
 */
export default function Disclosure({
  summary,
  children,
  defaultOpen = false,
  name,
  id,
  variant = "card",
  className,
  summaryClassName,
  contentClassName,
}: DisclosureProps) {
  const detailsClass = [DETAILS_VARIANT_CLASS[variant], className]
    .filter(Boolean)
    .join(" ");
  const summaryClass = [SUMMARY_VARIANT_CLASS[variant], summaryClassName]
    .filter(Boolean)
    .join(" ");
  const contentClass = [CONTENT_VARIANT_CLASS[variant], contentClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <details
      id={id}
      name={name}
      open={defaultOpen ? true : undefined}
      className={detailsClass}
    >
      <summary className={summaryClass}>
        <span className="min-w-0 flex-1">{summary}</span>
        <ChevronRight
          data-disclosure-chevron=""
          className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:text-brand group-open:rotate-90"
          aria-hidden="true"
        />
      </summary>
      <div data-disclosure-content="" className={contentClass}>
        {children}
      </div>
    </details>
  );
}
