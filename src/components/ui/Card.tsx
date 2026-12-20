import type { HTMLAttributes, ReactNode } from "react";

type CardTag = "div" | "article" | "section" | "aside" | "li";

export const CARD_BASE_CLASS =
  "rounded-2xl border border-hairline bg-surface shadow-card";

export const CARD_INTERACTIVE_CLASS =
  "transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-card-hover";

export function cardClassName(options?: {
  interactive?: boolean;
  className?: string;
}): string {
  const parts = [CARD_BASE_CLASS];
  if (options?.interactive) {
    parts.push(CARD_INTERACTIVE_CLASS);
  }
  if (options?.className) {
    parts.push(options.className);
  }
  return parts.join(" ");
}

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: CardTag;
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Tek seviye kenarlıklı yüzey kartı (`bg-surface border border-hairline rounded-2xl shadow-card`).
 * Kural: Kart içinde ikinci bir kenarlıklı kart kullanılmaz; alt öğeler kenarlıksız `bg-linen` dolgu alır.
 */
export default function Card({
  as: Tag = "div",
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag className={cardClassName({ interactive, className })} {...rest}>
      {children}
    </Tag>
  );
}
