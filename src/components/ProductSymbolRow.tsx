"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import SymbolIcon from "@/components/SymbolIcon";
import { CTA } from "@/lib/cta";
import { handleRovingKeyDown } from "@/lib/roving";
import { getSymbolById } from "@/lib/symbols";
import type { PackagingSymbol, PackagingSymbolId } from "@/lib/types";

interface ProductSymbolRowProps {
  symbols?: PackagingSymbolId[];
  className?: string;
  /**
   * `true` (varsayılan): Detay/kıyasla/muadil yüzeylerinde tam etkileşimli sembol düğmeleri,
   * popover açıklaması ve `roving.ts` ok tuşu gezintisi sunar.
   * `false`: Kart ızgaralarında etkileşim bütçesini (≤ 2 hedef) korumak için salt görsel
   * rozetler + `+N` sayacı basar; etkileşimli popover ürün analiz detayında sunulur.
   */
  interactive?: boolean;
  /** Gösterilecek en fazla sembol sayısı; aşanlar `+N` sayı rozetiyle özetlenir. */
  maxVisible?: number;
}

export default function ProductSymbolRow({
  symbols,
  className = "mt-4",
  interactive = true,
  maxVisible,
}: ProductSymbolRowProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const baseId = useId();

  const resolvedSymbols: PackagingSymbol[] = (symbols ?? [])
    .map((id) => getSymbolById(id))
    .filter((item): item is PackagingSymbol => Boolean(item));

  const closePopover = (restoreFocus: boolean) => {
    const id = activeId;
    setActiveId(null);
    if (restoreFocus && id) {
      triggerRefs.current.get(id)?.focus();
    }
  };

  useEffect(() => {
    if (!interactive || !activeId) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActiveId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const focusInside = containerRef.current?.contains(
        document.activeElement
      );
      const id = activeId;
      setActiveId(null);
      if (focusInside && id) {
        triggerRefs.current.get(id)?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [interactive, activeId]);

  if (resolvedSymbols.length === 0) {
    return null;
  }

  const limit =
    typeof maxVisible === "number" && maxVisible > 0
      ? maxVisible
      : resolvedSymbols.length;
  const visibleSymbols = resolvedSymbols.slice(0, limit);
  const overflowSymbols = resolvedSymbols.slice(limit);
  const overflowCount = overflowSymbols.length;

  if (!interactive) {
    const srSummary = `Ambalaj işaretleri: ${resolvedSymbols
      .map((sym) => `${sym.shortLabel} (${sym.title})`)
      .join(", ")}.`;

    return (
      <div className={className}>
        <span className="sr-only">{srSummary}</span>
        <div
          aria-label="Ambalaj sembolleri"
          className="flex flex-wrap items-center gap-1.5"
        >
          <span
            aria-hidden="true"
            className="mr-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone"
          >
            Ambalaj:
          </span>

          {visibleSymbols.map((sym) => (
            <span
              key={sym.id}
              title={sym.title}
              aria-label={sym.title}
              className="inline-flex items-center gap-1 rounded-full bg-linen px-2.5 py-1 text-[11px] font-medium text-ink"
            >
              <SymbolIcon id={sym.id} className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono text-[10px] font-semibold">
                {sym.shortLabel}
              </span>
            </span>
          ))}

          {overflowCount > 0 && (
            <span
              title={overflowSymbols.map((sym) => sym.title).join(", ")}
              aria-label={`${overflowCount} ek ambalaj sembolü: ${overflowSymbols.map((sym) => sym.title).join(", ")}`}
              className="inline-flex items-center rounded-full bg-linen px-2 py-1 font-mono text-[10px] font-semibold text-stone"
            >
              +{overflowCount}
            </span>
          )}
        </div>
      </div>
    );
  }

  const activeSymbol = resolvedSymbols.find((s) => s.id === activeId) ?? null;
  const popoverId = `${baseId}-symbol-popover`;
  const popoverTitleId = `${baseId}-symbol-title`;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div
        role="group"
        aria-label="Ambalaj sembolleri"
        onKeyDown={(e) =>
          handleRovingKeyDown(e, "button[data-symbol-trigger]", false)
        }
        className="flex flex-wrap items-center gap-2 lg:gap-1.5"
      >
        <span
          aria-hidden="true"
          className="mr-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone"
        >
          Ambalaj:
        </span>

        {visibleSymbols.map((sym) => {
          const isOpen = activeId === sym.id;
          return (
            <button
              key={sym.id}
              ref={(node) => {
                if (node) triggerRefs.current.set(sym.id, node);
                else triggerRefs.current.delete(sym.id);
              }}
              data-symbol-trigger
              type="button"
              aria-label={sym.title}
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              aria-controls={isOpen ? popoverId : undefined}
              onClick={() =>
                setActiveId((prev) => (prev === sym.id ? null : sym.id))
              }
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium transition-colors lg:min-h-0 lg:min-w-0 lg:gap-1 lg:px-2.5 lg:py-1 ${
                isOpen
                  ? "bg-brand text-surface"
                  : "bg-linen text-ink hover:bg-brand-wash hover:text-brand"
              }`}
            >
              <SymbolIcon id={sym.id} className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono text-[10px] font-semibold">
                {sym.shortLabel}
              </span>
            </button>
          );
        })}

        {overflowCount > 0 && (
          <span
            title={overflowSymbols.map((sym) => sym.title).join(", ")}
            className="inline-flex items-center rounded-full bg-linen px-2 py-1 font-mono text-[10px] font-semibold text-stone"
          >
            +{overflowCount}
          </span>
        )}
      </div>

      {/* Çerçevesiz Yüzen Açıklama Paneli (modal olmayan diyalog; Escape ile kapanır) */}
      {activeSymbol && (
        <div
          id={popoverId}
          role="dialog"
          aria-labelledby={popoverTitleId}
          className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-2xl bg-surface p-4 shadow-popover sm:right-auto sm:w-72"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <SymbolIcon
                id={activeSymbol.id}
                className="h-6 w-6 shrink-0 text-brand"
              />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                  {activeSymbol.category}
                </span>
                <p
                  id={popoverTitleId}
                  className="font-serif text-sm font-medium leading-tight text-ink"
                >
                  {activeSymbol.title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => closePopover(true)}
              aria-label="Açıklamayı kapat"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone transition-colors hover:bg-linen hover:text-ink lg:h-7 lg:w-7"
            >
              <X className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-stone">
            {activeSymbol.meaning}
          </p>

          <div className="mt-3 flex items-center justify-end border-t border-hairline pt-2.5">
            <Link
              href="/semboller"
              aria-label="Tüm ambalaj işaretlerini gör"
              className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
            >
              <span>{CTA.showAll}</span>
              <ArrowRight
                className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
