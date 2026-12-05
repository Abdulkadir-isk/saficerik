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
  const [pinnedByClick, setPinnedByClick] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resolvedSymbols: PackagingSymbol[] = (symbols ?? [])
    .map((id) => getSymbolById(id))
    .filter((item): item is PackagingSymbol => Boolean(item));

  useEffect(() => {
    if (!activeId) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActiveId(null);
        setPinnedByClick(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveId(null);
        setPinnedByClick(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeId]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (resolvedSymbols.length === 0) {
    return null;
  }

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    if (pinnedByClick) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveId(null);
    }, 160);
  };

  const handleMouseEnter = (id: string) => {
    clearCloseTimer();
    if (!pinnedByClick) {
      setActiveId(id);
    }
  };

  const handleToggleClick = (id: string) => {
    clearCloseTimer();
    if (activeId === id && pinnedByClick) {
      setActiveId(null);
      setPinnedByClick(false);
    } else {
      setActiveId(id);
      setPinnedByClick(true);
    }
  };

  const activeSymbol = resolvedSymbols.find((s) => s.id === activeId) ?? null;

  return (
    <div
      ref={containerRef}
      className="relative mt-3.5"
      onMouseLeave={scheduleClose}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E495A]">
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
              onMouseEnter={() => handleMouseEnter(sym.id)}
              onClick={() => handleToggleClick(sym.id)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/30 ${
                isOpen
                  ? "border-[#C94A6A] bg-[#FDF0F2] text-[#C94A6A]"
                  : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A]/70 hover:bg-[#FDF0F2] hover:text-[#9B2242]"
              }`}
            >
              <SymbolIcon id={sym.id} className="h-4 w-4 shrink-0" />
              <span className="font-mono text-[10px] font-semibold">
                {sym.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Açılır Açıklama Kutusu (Popover) */}
      {activeSymbol && (
        <div
          role="dialog"
          aria-label={`${activeSymbol.title} açıklaması`}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleClose}
          className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-xl border border-[#E8C5C8] bg-[#FFFFFF] p-3.5 shadow-lg sm:right-auto sm:w-72"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A]">
                <SymbolIcon id={activeSymbol.id} className="h-5 w-5" />
              </span>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E495A]">
                  {activeSymbol.category}
                </span>
                <h4 className="font-serif text-sm font-bold leading-tight text-[#3D1E2E]">
                  {activeSymbol.title}
                </h4>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                setPinnedByClick(false);
              }}
              aria-label="Açıklamayı kapat"
              className="rounded-md p-0.5 text-[#6E495A] transition-colors hover:bg-[#FAF5F2] hover:text-[#3D1E2E]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#6E495A]">
            {activeSymbol.meaning}
          </p>

          <div className="mt-2.5 flex items-center justify-end border-t border-[#E8C5C8]/70 pt-2">
            <Link
              href="/semboller"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C94A6A] transition-colors hover:text-[#9B2242]"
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
