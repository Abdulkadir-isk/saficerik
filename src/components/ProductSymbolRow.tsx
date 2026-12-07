"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import SymbolIcon from "@/components/SymbolIcon";
import { getSymbolById } from "@/lib/data";
import type { PackagingSymbol } from "@/lib/types";

interface ProductSymbolRowProps {
  symbols?: string[];
}

export default function ProductSymbolRow({ symbols }: ProductSymbolRowProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const resolvedSymbols: PackagingSymbol[] = (symbols ?? [])
    .map((id) => getSymbolById(id))
    .filter((item): item is PackagingSymbol => Boolean(item));

  useEffect(() => {
    if (!activeId) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActiveId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveId(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeId]);

  if (resolvedSymbols.length === 0) {
    return null;
  }

  const activeSymbol = resolvedSymbols.find((s) => s.id === activeId) ?? null;

  return (
    <div ref={containerRef} className="relative mt-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
          Ambalaj:
        </span>

        {resolvedSymbols.map((sym) => {
          const isOpen = activeId === sym.id;
          return (
            <button
              key={sym.id}
              type="button"
              aria-label={sym.title}
              aria-expanded={isOpen}
              onClick={() =>
                setActiveId((prev) => (prev === sym.id ? null : sym.id))
              }
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isOpen
                  ? "bg-botanical text-surface"
                  : "bg-linen text-ink hover:bg-botanical-wash hover:text-botanical"
              }`}
            >
              <SymbolIcon id={sym.id} className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono text-[10px] font-semibold">
                {sym.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Çerçevesiz Yüzen Açıklama Paneli */}
      {activeSymbol && (
        <div
          role="dialog"
          aria-label={`${activeSymbol.title} açıklaması`}
          className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-2xl bg-surface p-4 shadow-[0_18px_44px_-12px_rgba(24,24,22,0.16)] sm:right-auto sm:w-72"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <SymbolIcon
                id={activeSymbol.id}
                className="h-6 w-6 shrink-0 text-botanical"
              />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                  {activeSymbol.category}
                </span>
                <h4 className="font-serif text-sm font-medium leading-tight text-ink">
                  {activeSymbol.title}
                </h4>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveId(null)}
              aria-label="Açıklamayı kapat"
              className="rounded-full p-1 text-stone transition-colors hover:bg-linen hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-stone">
            {activeSymbol.meaning}
          </p>

          <div className="mt-3 flex items-center justify-end border-t border-hairline pt-2.5">
            <Link
              href="/semboller"
              className="inline-flex items-center gap-1 text-xs font-semibold text-botanical transition-colors hover:text-botanical-deep"
            >
              <span>Tüm İşaretler</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
