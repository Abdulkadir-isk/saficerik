"use client";

import { useEffect, useRef, useState } from "react";

export interface CountUpProps {
  /** `SITE_STATS` / `data.ts` kaynaklı nihai hedef sayı. */
  value: number;
  /** Sayım süresi (ms, varsayılan ~700 ms). */
  durationMs?: number;
  className?: string;
}

/**
 * SSR & hydration güvenli sayı sayacı.
 * - İlk SSR/istemci render'ında nihai `value` basılır (hydration mismatch ve JS-yok boşluğu olmaz).
 * - Sabit `font-mono tabular-nums` + hedef karakter genişliğinde `minWidth` ile 0 CLS üretir.
 * - `prefers-reduced-motion: reduce` veya mobil (`≤768px`) eşleştiğinde animasyonu atlar.
 */
export default function CountUp({
  value,
  durationMs = 700,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (!Number.isFinite(value) || value <= 0) {
      setDisplayValue(value);
      return;
    }

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (isMobile || prefersReduced) {
      setDisplayValue(value);
      return;
    }

    let rafId: number | null = null;
    let started = false;

    const runAnimation = () => {
      if (started) return;
      started = true;
      const startTime = performance.now();
      setDisplayValue(0);

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        const next = Math.round(value * eased);
        setDisplayValue(next);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplayValue(value);
          rafId = null;
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) {
      runAnimation();
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            runAnimation();
            break;
          }
        }
      },
      { rootMargin: "0px 0px 40px 0px", threshold: 0.05 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [value, durationMs]);

  const charWidth = `${String(value).length}ch`;

  return (
    <span
      ref={ref}
      style={{ minWidth: charWidth }}
      className={["inline-block font-mono tabular-nums", className]
        .filter(Boolean)
        .join(" ")}
    >
      {displayValue}
    </span>
  );
}
