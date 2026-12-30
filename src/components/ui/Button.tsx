import type { ComponentPropsWithRef, ReactNode } from "react";
import Link from "next/link";

export type ButtonVariant = "primary" | "secondary" | "chip" | "ghost";
export type ButtonSize = "lg" | "sm" | "icon";

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export const BUTTON_BASE_CLASS =
  "group inline-flex shrink-0 items-center justify-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45";

const POSITION_OVERRIDE_RE = /\b(?:absolute|fixed|sticky)\b/;

function resolveDefaultSize(variant: ButtonVariant): ButtonSize {
  return variant === "primary" ? "lg" : "sm";
}

function getSizeClass(size: ButtonSize, hasPositionOverride: boolean): string {
  if (size === "lg") {
    return "min-h-11 gap-2 rounded-xl px-6 py-2.5 text-sm";
  }

  const pos = hasPositionOverride ? "" : "relative ";

  if (size === "icon") {
    return `${pos}h-9 w-9 rounded-full p-0 after:absolute after:-inset-[5px] after:content-['']`;
  }

  // sm: görsel 36px yükseklik (h-9); kenarlıklı chip varyantında padding-box 34px olduğundan
  // ::after -inset-y-[5px] ile kenarlıklı ve kenarlıksız tüm varyantlarda ≥44px dokunma hedefi sağlar
  return `${pos}min-h-9 min-w-[32px] gap-1.5 rounded-full px-4 py-1.5 text-[13px] leading-[18px] after:absolute after:-inset-x-[6px] after:-inset-y-[5px] after:content-['']`;
}

function getVariantClass(variant: ButtonVariant, size: ButtonSize): string {
  switch (variant) {
    case "primary":
      return size === "lg"
        ? "bg-brand text-surface shadow-brand-cta hover:bg-brand-deep"
        : "bg-brand text-surface hover:bg-brand-deep";
    case "secondary":
      return "bg-linen text-ink hover:bg-brand-wash hover:text-brand";
    case "ghost":
      return "bg-transparent text-stone hover:bg-linen hover:text-ink";
    case "chip":
    default:
      return "border border-hairline/70 bg-surface text-stone hover:border-brand/40 hover:text-brand aria-[pressed=true]:border-brand/40 aria-[pressed=true]:bg-brand-wash aria-[pressed=true]:text-brand aria-[checked=true]:border-brand/40 aria-[checked=true]:bg-brand-wash aria-[checked=true]:text-brand";
  }
}

export function buttonClassName(options?: ButtonClassOptions): string {
  const variant: ButtonVariant = options?.variant ?? "chip";
  const size: ButtonSize = options?.size ?? resolveDefaultSize(variant);
  const hasPositionOverride = Boolean(
    options?.className && POSITION_OVERRIDE_RE.test(options.className)
  );

  const parts = [
    BUTTON_BASE_CLASS,
    getSizeClass(size, hasPositionOverride),
    getVariantClass(variant, size),
  ];

  if (options?.className) {
    parts.push(options.className);
  }

  return parts.join(" ");
}

interface ButtonSharedProps {
  variant?: ButtonVariant;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children?: ReactNode;
}

type ButtonSizeProps =
  | {
      size?: "lg" | "sm";
      "aria-label"?: string;
    }
  | {
      size: "icon";
      "aria-label": string;
    };

type NativeButtonProps = Omit<
  ComponentPropsWithRef<"button">,
  "className" | "children" | "aria-label"
> & {
  as?: "button";
  href?: never;
};

type AnchorButtonProps = Omit<
  ComponentPropsWithRef<"a">,
  "className" | "children" | "aria-label" | "href"
> & {
  as: "a";
  href: string;
};

export type ButtonProps = ButtonSharedProps &
  ButtonSizeProps &
  (NativeButtonProps | AnchorButtonProps);

function isInternalHref(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

/**
 * Merkezi buton ve aksiyon bağlantısı bileşeni.
 * - `lg`: Görünüm başına tek ana aksiyon (`min-h-11`, `px-6`, `rounded-xl`).
 * - `sm`: Kart ve satır içi aksiyonlar (görsel 36px `min-h-9`, `::after` ile 44px dokunma hedefi).
 * - `chip`: Kart içi varsayılan, gölgesiz ince kenarlıklı `sm` aksiyon.
 * - `icon`: Görsel 36×36, `::after` ile 44×44 dokunma hedefi; `aria-label` tip seviyesinde zorunlu.
 */
export default function Button(props: ButtonProps) {
  const variant: ButtonVariant = props.variant ?? "chip";
  const size: ButtonSize = props.size ?? resolveDefaultSize(variant);
  const classes = buttonClassName({
    variant,
    size,
    className: props.className,
  });

  const content = (
    <>
      {props.iconLeft}
      {props.children}
      {props.iconRight}
    </>
  );

  if (props.as === "a") {
    const {
      as: _as,
      variant: _variant,
      size: _size,
      iconLeft: _iconLeft,
      iconRight: _iconRight,
      className: _className,
      children: _children,
      href,
      ...anchorProps
    } = props;

    void _as;
    void _variant;
    void _size;
    void _iconLeft;
    void _iconRight;
    void _className;
    void _children;

    if (isInternalHref(href) && !anchorProps.target) {
      return (
        <Link href={href} className={classes} {...anchorProps}>
          {content}
        </Link>
      );
    }

    return (
      <a href={href} className={classes} {...anchorProps}>
        {content}
      </a>
    );
  }

  const {
    as: _as,
    variant: _variant,
    size: _size,
    iconLeft: _iconLeft,
    iconRight: _iconRight,
    className: _className,
    children: _children,
    href: _href,
    type = "button",
    ...buttonProps
  } = props;

  void _as;
  void _variant;
  void _size;
  void _iconLeft;
  void _iconRight;
  void _className;
  void _children;
  void _href;

  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
