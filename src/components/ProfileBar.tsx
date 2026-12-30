"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { useUserPreferences } from "@/hooks/useStoredCollection";
import { CTA } from "@/lib/cta";
import { handleRovingKeyDown } from "@/lib/roving";
import { updateStoredPreferences } from "@/lib/storage";
import { SKIN_PROFILE_LABELS, type SkinProfile } from "@/lib/types";

const PROFILE_ORDER: SkinProfile[] = [
  "oily",
  "dry_sensitive",
  "combo",
  "pregnant",
];

const HIDDEN_BAR_ROUTES = new Set([
  "/",
  "/hakkinda",
  "/gizlilik",
  "/kaynaklar",
]);

export interface ProfileBarProps {
  variant?: "bar" | "inline";
}

/**
 * Tüm sayfalarda tek aktif cilt profili ve parfümsüz tercih çubuğu.
 * - `variant="bar"` (varsayılan): global üst şerit; ana sayfada (`/`) araç kartındaki satır içi
 *   bileşenle çakışmaması için gizlenir.
 * - `variant="inline"`: ana sayfa araç kartı içinde tek satır kenarlıksız şerit (CLS sıfır).
 * - Sunucuda DEFAULT_USER_PREFERENCES, mount sonrası localStorage senkronizasyonu (hydration-güvenli).
 * - Açık panel: roving-tabindex radiogroup + Parfümsüz anahtarı, Escape ile kapanıp odağı tetikleyiciye döndürür.
 */
export default function ProfileBar({ variant = "bar" }: ProfileBarProps) {
  const pathname = usePathname();
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const { prefs, ready: prefsReady } = useUserPreferences();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [statusAnnouncement, setStatusAnnouncement] = useState<string>("");

  // Rota değişince açık paneli kapat
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Escape ile kapatıp odağı tetikleyiciye döndür + dış tıklamada kapat
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const handleProfileSelect = (nextProfile: SkinProfile) => {
    updateStoredPreferences({ profile: nextProfile });
    setStatusAnnouncement(
      `Cilt profili ${SKIN_PROFILE_LABELS[nextProfile]} olarak güncellendi.`
    );
  };

  const handleFragranceToggle = () => {
    const updated = updateStoredPreferences({
      fragranceFree: !prefs.fragranceFree,
    });
    setStatusAnnouncement(
      updated.fragranceFree
        ? "Parfümsüz tercihi açıldı."
        : "Parfümsüz tercihi kapatıldı."
    );
  };

  // Ana sayfa (satır içi ProfileBar) ve bilgi/şeffaflık sayfalarında üst profil şeridini gizle
  if (variant === "bar" && HIDDEN_BAR_ROUTES.has(pathname)) {
    return null;
  }

  const isInline = variant === "inline";

  const summaryRow = (
    <div
      className={`flex h-12 items-center justify-between ${
        isInline ? "gap-1.5 sm:gap-3" : "gap-3"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden sm:gap-2">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full bg-brand"
        />
        <p
          className={`truncate leading-none text-stone ${
            isInline ? "text-[11px] sm:text-[13px]" : "text-xs sm:text-[13px]"
          }`}
        >
          <span>Profil: </span>
          {prefsReady ? (
            <>
              <strong className="font-semibold text-ink">
                {SKIN_PROFILE_LABELS[prefs.profile]}
              </strong>
              <span aria-hidden="true" className="mx-1 text-stone sm:mx-1.5">
                ·
              </span>
              <span
                className={
                  prefs.fragranceFree
                    ? "font-semibold text-brand"
                    : "font-medium text-stone"
                }
              >
                {prefs.fragranceFree ? "Parfümsüz Açık" : "Parfümsüz Kapalı"}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 align-middle">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-24 animate-pulse rounded-full bg-hairline/80 motion-reduce:animate-none"
              />
              <span className="sr-only">Cilt profili yükleniyor</span>
            </span>
          )}
        </p>
      </div>

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl text-xs font-semibold text-brand transition-colors hover:bg-brand-wash ${
          isInline ? "px-1.5 sm:gap-1.5 sm:px-2.5" : "gap-1.5 px-2.5"
        }`}
      >
        <span>{CTA.edit}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
    </div>
  );

  const controlsContent = (
    <div
      className={
        isInline
          ? "flex flex-col gap-2.5"
          : "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      }
    >
      <div className="min-w-0 flex-1">
        <span
          id={`${panelId}-label`}
          className={
            isInline
              ? "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
              : "mb-2 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone lg:sr-only"
          }
        >
          Cilt Profili Seçimi
        </span>
        <div
          role="radiogroup"
          aria-labelledby={`${panelId}-label`}
          onKeyDown={(e) =>
            handleRovingKeyDown(e, '[role="radio"]', true, "both")
          }
          className={
            isInline
              ? "grid grid-cols-2 gap-2 sm:grid-cols-4"
              : "grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-wrap lg:items-center"
          }
        >
          {PROFILE_ORDER.map((key) => {
            const selected = prefs.profile === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => handleProfileSelect(key)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-3 py-2 text-center text-xs transition-colors ${
                  selected
                    ? "bg-brand font-semibold text-surface"
                    : isInline
                      ? "bg-surface font-medium text-ink hover:bg-brand-wash hover:text-brand"
                      : "bg-linen font-medium text-ink hover:bg-brand-wash hover:text-brand"
                }`}
              >
                {SKIN_PROFILE_LABELS[key]}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={prefs.fragranceFree}
        onClick={handleFragranceToggle}
        className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left transition-colors hover:bg-brand-wash/60 sm:justify-start ${
          isInline ? "bg-surface self-start" : "bg-linen"
        }`}
      >
        <span className="text-xs font-semibold text-ink">
          Parfümsüz Tercihi
        </span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
            prefs.fragranceFree ? "bg-brand" : "bg-field"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-surface shadow-sm transition-transform ${
              prefs.fragranceFree ? "translate-x-4" : "translate-x-1"
            }`}
          />
        </span>
      </button>
    </div>
  );

  if (isInline) {
    return (
      <div
        ref={containerRef}
        role="region"
        aria-label="Cilt profili ve parfümsüz tercihi"
        data-testid="profile-bar-inline"
        className="rounded-xl bg-linen px-3 sm:px-3.5"
      >
        {summaryRow}
        <p role="status" aria-live="polite" className="sr-only">
          {statusAnnouncement}
        </p>
        {isOpen && (
          <div
            id={panelId}
            className="border-t border-hairline/80 pb-3.5 pt-3"
          >
            {controlsContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <section
      aria-label="Cilt profili ve parfümsüz tercihi"
      data-print-hide="true"
      className="w-full border-b border-hairline bg-linen/55 print:hidden"
    >
      <div ref={containerRef}>
        <PageContainer>
          {/* Kapalı: tek satır, sabit yükseklik (CLS yok) */}
          {summaryRow}
          <p role="status" aria-live="polite" className="sr-only">
            {statusAnnouncement}
          </p>

          {/* Açık: kompakt tek seviye kart panel */}
          {isOpen && (
            <div id={panelId} className="pb-3.5 pt-1">
              <Card className="p-3.5 sm:p-4">{controlsContent}</Card>
            </div>
          )}
        </PageContainer>
      </div>
    </section>
  );
}
