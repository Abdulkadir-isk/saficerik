"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface RevealProps {
  children: ReactNode;
  className?: string;
  /** İsteğe bağlı geçiş gecikmesi (ms). */
  delayMs?: number;
}

/**
 * SSR / JS-kapalı güvenli bölüm giriş animasyonu.
 * - İlk render `opacity-100 translate-y-0` olarak basılır (JS kapalıysa içerik görünür, hydration eşleşir).
 * - Yalnızca masaüstünde (>768px), `prefers-reduced-motion: reduce` kapalıyken ve
 *   öğe ilk boyamada katlama çizgisinin (fold) altındayken gizlenip IntersectionObserver ile girer.
 * - `transform` + `opacity` kullanır (düzen akışını değiştirmez → 0 CLS); tetiklenince `disconnect()`.
 */
export default function Reveal({
  children,
  className,
  delayMs = 0,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (!("IntersectionObserver" in window)) return;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (isMobile || prefersReduced) return;

    // Katlama çizgisinin üstündeki bölümleri asla gizleme (LCP / flicker yok)
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) return;

    setArmed(true);
    setVisible(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        rootMargin: "0px 0px 80px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  const motionClass = armed
    ? visible
      ? "translate-y-0 opacity-100 transition-[opacity,transform] duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
      : "translate-y-8 opacity-0"
    : "translate-y-0 opacity-100";

  return (
    <div
      ref={ref}
      data-reveal=""
      style={armed && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={[motionClass, className].filter(Boolean).join(" ")}
    >
      {children}
    </div>
  );
}
