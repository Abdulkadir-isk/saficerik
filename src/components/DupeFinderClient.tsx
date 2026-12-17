"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import { findProductDupes } from "@/lib/dupes";
import {
  getStoredBlacklist,
  getStoredPreferences,
  subscribeBlacklist,
  subscribePreferences,
  updateStoredPreferences,
} from "@/lib/storage";
import {
  SKIN_PROFILE_LABELS,
  type BlacklistEntry,
  type Product,
  type SkinProfile,
} from "@/lib/types";

type InputMode = "catalog" | "custom";

const QUICK_TARGETS = [
  {
    slug: "la-roche-posay-cicaplast-baume-b5-plus",
    label: "LRP Cicaplast B5+",
  },
  {
    slug: "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50",
    label: "Anthelios SPF 50+",
  },
  {
    slug: "garnier-c-vitamini-parlaklik-verici-serum",
    label: "Garnier C Vitamini",
  },
  {
    slug: "bioderma-sensibio-foaming-gel",
    label: "Bioderma Sensibio Jel",
  },
];

const PROFILE_ORDER: SkinProfile[] = [
  "oily",
  "dry_sensitive",
  "combo",
  "pregnant",
];

function getCompatTone(score: number) {
  if (score >= 75) {
    return {
      dot: "bg-safe",
      text: "text-safe",
    };
  }
  if (score >= 55) {
    return {
      dot: "bg-caution",
      text: "text-caution",
    };
  }
  return {
    dot: "bg-risk",
    text: "text-risk",
  };
}

interface DupeFinderClientProps {
  products: Product[];
}

export default function DupeFinderClient({ products }: DupeFinderClientProps) {
  const searchParams = useSearchParams();
  const targetParam = searchParams.get("target");

  const initialTargetSlug = useMemo(() => {
    if (targetParam) {
      const found = products.find(
        (p) => p.slug === targetParam.trim().toLowerCase()
      );
      if (found) return found.slug;
    }
    return QUICK_TARGETS[0].slug;
  }, [targetParam, products]);

  const [mode, setMode] = useState<InputMode>("catalog");
  const [selectedSlug, setSelectedSlug] = useState<string>(initialTargetSlug);
  const [customInciDraft, setCustomInciDraft] = useState<string>(
    "Aqua, Glycerin, Alcohol Denat., Niacinamide, Panthenol, Sodium Hyaluronate, Parfum, Linalool, Phenoxyethanol"
  );
  const [submittedCustomInci, setSubmittedCustomInci] = useState<string>(
    "Aqua, Glycerin, Alcohol Denat., Niacinamide, Panthenol, Sodium Hyaluronate, Parfum, Linalool, Phenoxyethanol"
  );
  const [profile, setProfile] = useState<SkinProfile>("combo");
  const [fragranceFree, setFragranceFree] = useState<boolean>(false);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);

  useEffect(() => {
    const syncBlacklist = () => setBlacklist(getStoredBlacklist());
    const syncPrefs = () => {
      const prefs = getStoredPreferences();
      setProfile(prefs.profile);
      setFragranceFree(prefs.fragranceFree);
    };

    syncBlacklist();
    syncPrefs();

    const unsubBlacklist = subscribeBlacklist(syncBlacklist);
    const unsubPrefs = subscribePreferences(syncPrefs);

    return () => {
      unsubBlacklist();
      unsubPrefs();
    };
  }, []);

  const handleProfileChange = (nextProfile: SkinProfile) => {
    setProfile(nextProfile);
    updateStoredPreferences({ profile: nextProfile });
  };

  const handleFragranceFreeToggle = () => {
    setFragranceFree((prev) => {
      const next = !prev;
      updateStoredPreferences({ fragranceFree: next });
      return next;
    });
  };

  useEffect(() => {
    if (targetParam) {
      const found = products.find(
        (p) => p.slug === targetParam.trim().toLowerCase()
      );
      if (found) {
        setMode("catalog");
        setSelectedSlug(found.slug);
      }
    }
  }, [targetParam, products]);

  const selectedTargetProduct = useMemo(
    () => products.find((p) => p.slug === selectedSlug) ?? products[0],
    [products, selectedSlug]
  );

  const dupeMatches = useMemo(() => {
    if (mode === "catalog") {
      return findProductDupes({
        targetProductSlug: selectedTargetProduct.slug,
        profile,
        fragranceFree,
        blacklist,
        limit: 4,
      });
    }
    return findProductDupes({
      customInci: submittedCustomInci,
      profile,
      fragranceFree,
      blacklist,
      limit: 4,
    });
  }, [
    mode,
    selectedTargetProduct.slug,
    submittedCustomInci,
    profile,
    fragranceFree,
    blacklist,
  ]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInciDraft.trim()) {
      setSubmittedCustomInci(customInciDraft.trim());
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* 1. Editöryal Başlık Şeridi */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-botanical">
          Ağırlıklı INCI Benzerlik Motoru
        </span>

        <div className="mt-2.5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Muadil Bulucu
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
              Su ve gliserin gibi standart baz çözücüleri dışarıda bırakarak,
              ana aktif ve fonksiyonel bileşen örtüşmesine göre en yakın formül
              alternatiflerini yüzde benzerlik çubuğuyla keşfedin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs lg:gap-x-3 lg:gap-y-1.5">
            <span className="font-medium text-stone">Hızlı hedef:</span>
            {QUICK_TARGETS.map((item) => {
              const isSelected =
                mode === "catalog" && selectedTargetProduct.slug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setMode("catalog");
                    setSelectedSlug(item.slug);
                  }}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center px-1.5 underline-offset-4 transition-colors hover:underline lg:min-h-0 lg:min-w-0 lg:px-0 ${
                    isSelected
                      ? "font-semibold text-botanical underline"
                      : "font-medium text-ink hover:text-botanical"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 2. Keten Giriş Alanı (İç Çerçevesiz) */}
      <section
        aria-label="Hedef ürün veya içerik seçimi"
        className="mt-8 rounded-2xl bg-linen/80 p-5 sm:p-7"
      >
        {/* Mod Seçici Sekmeler & Skor Profili */}
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-5 lg:flex-row lg:items-center">
          <div
            role="tablist"
            onKeyDown={(e) => handleRovingKeyDown(e, '[role="tab"]')}
            aria-label="Hedef belirleme yöntemi"
            className="flex w-full max-w-full rounded-full bg-surface/75 p-1 sm:inline-flex sm:w-auto sm:self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "catalog"}
              id="dupe-tab-catalog"
              aria-controls="dupe-panel"
              tabIndex={mode === "catalog" ? 0 : -1}
              onClick={() => setMode("catalog")}
              className={`inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center whitespace-nowrap rounded-full px-2.5 py-2 text-xs transition-colors sm:flex-initial sm:px-4 sm:text-sm lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                mode === "catalog"
                  ? "bg-botanical font-semibold text-surface"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              Katalogdan Ürün Seç
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "custom"}
              id="dupe-tab-custom"
              aria-controls="dupe-panel"
              tabIndex={mode === "custom" ? 0 : -1}
              onClick={() => setMode("custom")}
              className={`inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center whitespace-nowrap rounded-full px-2.5 py-2 text-xs transition-colors sm:flex-initial sm:px-4 sm:text-sm lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                mode === "custom"
                  ? "bg-botanical font-semibold text-surface"
                  : "font-medium text-stone hover:text-ink"
              }`}
            >
              INCI Metni Yapıştır
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2.5">
            <div className="w-full sm:w-auto">
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone sm:hidden">
                Cilt Profili
              </span>
              <div
                role="radiogroup"
                onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
                aria-label="Cilt profili seçimi"
                className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-1.5"
              >
                <span className="mr-1 hidden text-[11px] font-semibold uppercase tracking-[0.12em] text-stone sm:inline">
                  Cilt Profili:
                </span>
                {PROFILE_ORDER.map((key) => {
                  const active = profile === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => handleProfileChange(key)}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 py-2 text-center text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:py-1.5 ${
                        active
                          ? "bg-botanical font-semibold text-surface"
                          : "bg-surface/80 font-medium text-ink hover:bg-surface"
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
              aria-checked={fragranceFree}
              onClick={handleFragranceFreeToggle}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 self-start rounded-xl py-1.5 text-left sm:self-auto lg:min-h-0 lg:min-w-0 lg:py-0"
            >
              <span className="text-xs font-medium text-ink">
                Parfümsüz Tercihi
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  fragranceFree ? "bg-botanical" : "bg-hairline"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-surface shadow-sm transition-transform ${
                    fragranceFree ? "translate-x-4" : "translate-x-1"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {mode === "catalog" ? (
          <div role="tabpanel" id="dupe-panel" aria-labelledby="dupe-tab-catalog" className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="dupe-target-select"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
              >
                Muadilini Aradığınız Hedef Ürün
              </label>
              <select
                id="dupe-target-select"
                value={selectedTargetProduct.slug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="min-h-[44px] w-full truncate rounded-xl bg-surface px-4 py-3 text-xs font-medium text-ink sm:text-sm"
              >
                {products
                  .filter((p) => p.scope === "kozmetik")
                  .map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.brand} — {p.name} ({p.category})
                    </option>
                  ))}
              </select>
            </div>

            {/* Hedef Formül Özeti (Kutu Yok — Yalnızca border-l-2) */}
            <div className="border-l-2 border-botanical py-0.5 pl-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical">
                    Hedef Formül · {selectedTargetProduct.brand}
                  </span>
                  <h2 className="mt-0.5 font-serif text-lg font-medium text-ink">
                    {selectedTargetProduct.name}
                  </h2>
                </div>
                <span className="font-mono text-xs text-stone">
                  {selectedTargetProduct.category}
                </span>
              </div>
              <p className="mt-1.5 break-words [overflow-wrap:anywhere] font-mono text-xs leading-relaxed text-stone">
                {selectedTargetProduct.inci}
              </p>
            </div>
          </div>
        ) : (
          <form role="tabpanel" id="dupe-panel" aria-labelledby="dupe-tab-custom" onSubmit={handleCustomSubmit} className="mt-5 space-y-3.5">
            <label
              htmlFor="custom-dupe-textarea"
              className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              Hedef Ürünün İçindekiler (INCI) Metni
            </label>
            <textarea
              id="custom-dupe-textarea"
              rows={4}
              value={customInciDraft}
              onChange={(e) => setCustomInciDraft(e.target.value)}
              aria-describedby="custom-dupe-hint"
              placeholder="Örn: Aqua, Niacinamide, Zinc PCA, Panthenol, Sodium Hyaluronate..."
              className="w-full resize-y rounded-xl bg-surface p-3.5 font-mono text-xs leading-relaxed text-ink placeholder:text-stone sm:text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              {customInciDraft.trim().length > 0 &&
              customInciDraft.trim() !== submittedCustomInci.trim() ? (
                <p
                  id="custom-dupe-hint"
                  role="status"
                  className="text-xs font-medium text-botanical"
                >
                  İçerik metni değişti — sonuçları güncellemek için{" "}
                  <strong>Muadillerini Hesapla</strong> butonuna basın.
                </p>
              ) : (
                <p id="custom-dupe-hint" className="text-xs text-stone">
                  Su ve gliserin dışındaki aktif/fonksiyonel bileşenleri içeren
                  tam listeyi yapıştırın.
                </p>
              )}

              <button
                type="submit"
                disabled={!customInciDraft.trim()}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-botanical px-5 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm lg:min-h-0 lg:min-w-0"
              >
                Muadillerini Hesapla
              </button>
            </div>
          </form>
        )}
      </section>

      {/* 3. En Yakın İçerik Muadilleri (Çerçevesiz Monograf Satırları) */}
      <section aria-label="Bulunan içerik muadilleri" className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
          <h2 className="font-serif text-2xl font-medium text-ink">
            En Yakın İçerik Muadilleri
          </h2>
          <span className="font-mono text-xs text-stone">
            Baz çözücüler (Aqua, Glycerin, Citric Acid) ağırlık dışı tutuldu
          </span>
        </div>

        {dupeMatches.length === 0 ? (
          <div className="border-l-2 border-hairline py-8 pl-6">
            <p className="font-serif text-xl font-medium text-ink">
              Yeterli aktif bileşen örtüşmesi bulunamadı
            </p>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-stone">
              Yalnızca su veya gliserin içeren kısa metinler benzerlik hesabı
              için yeterli değildir. Etiketteki tam INCI listesini yapıştırın ya
              da katalogdan kayıtlı bir hedef ürün seçin.
            </p>
            {mode === "custom" && (
              <button
                type="button"
                onClick={() => setMode("catalog")}
                className="mt-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-botanical px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep lg:min-h-0 lg:min-w-0"
              >
                Katalogdan Ürün Seç
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-hairline border-b border-t border-hairline">
            {dupeMatches.map((match, index) => {
              const {
                product,
                similarity,
                compatibilityScore,
                isScoreReliable,
                blacklistMatches,
                sharedActives,
                sharedBaseCount,
                differences,
              } = match;

              const compatTone = getCompatTone(compatibilityScore);
              const compareHref =
                mode === "catalog"
                  ? `/kiyasla?a=${selectedTargetProduct.slug}&b=${product.slug}`
                  : `/kiyasla?a=${product.slug}`;

              return (
                <article key={product.id} className="py-8">
                  {/* Üst Satır: Ürün Başlığı & %XX Benzerlik Yatay Çubuğu */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
                    <div className="min-w-0 lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-terracotta-ink">
                          #0{index + 1} MUADİL
                        </span>
                        <span aria-hidden="true" className="text-stone">
                          ·
                        </span>
                        <Link
                          href={`/marka/${product.brandSlug}`}
                          className="text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical underline-offset-4 hover:underline"
                        >
                          {product.brand}
                        </Link>
                        <Link
                          href={`/kategori/${product.categorySlug}`}
                          className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink transition-colors hover:bg-botanical-wash hover:text-botanical"
                        >
                          {product.category}
                        </Link>
                      </div>

                      <h3 className="mt-2 font-serif text-2xl font-medium leading-snug text-ink">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone">{product.badge}</p>
                    </div>

                    {/* Sağ: %XX Benzerlik Yatay Çubuğu + Cilt Uyum Skoru */}
                    <div className="lg:col-span-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-botanical">
                            %{similarity}
                          </span>
                          <span className="text-xs font-medium text-stone">
                            İçerik Benzerliği
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {blacklistMatches.length > 0 && (
                            <span className="rounded-full bg-risk-wash px-2.5 py-0.5 text-[11px] font-semibold text-risk">
                              Kara Liste: {blacklistMatches.join(", ")}
                            </span>
                          )}

                          {isScoreReliable ? (
                            <span
                              className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${compatTone.text}`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${compatTone.dot}`}
                              />
                              <span>Uyum: {compatibilityScore}/100</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone">
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-stone"
                              />
                              <span>Güvenilir skor üretilemedi</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div
                        role="progressbar"
                        aria-valuenow={similarity}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Yüzde ${similarity} içerik benzerliği`}
                        className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-linen"
                      >
                        <div
                          className="h-full rounded-full bg-botanical transition-[width] duration-300 ease-out"
                          style={{ width: `${Math.min(100, Math.max(4, similarity))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Orta Satır: Ortak Aktifler & border-l-2 Fark Özetleri */}
                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="md:col-span-6">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                        Ortak Aktif &amp; Fonksiyonel Maddeler
                      </span>

                      {sharedActives.length > 0 ? (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 lg:gap-1.5">
                          {sharedActives.map((ing) => (
                            <Link
                              key={ing.slug}
                              href={`/icerik/${ing.slug}`}
                              className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-full bg-safe-wash px-3.5 py-2 text-xs font-medium text-safe transition-colors hover:bg-safe hover:text-surface lg:min-h-0 lg:min-w-0 lg:px-3 lg:py-1"
                            >
                              <span>{ing.trName.split("(")[0].trim()}</span>
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-3 w-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              />
                            </Link>
                          ))}
                          {sharedBaseCount > 0 && (
                            <span className="ml-1 font-mono text-xs text-stone">
                              +{sharedBaseCount} yardımcı madde ortak
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="mt-2 text-xs text-stone">
                          {sharedBaseCount} fonksiyonel taşıyıcı ve temizleyici
                          bileşen ortak.
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-6">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                        Öne Çıkan Farklar
                      </span>
                      <ul className="mt-2.5 space-y-2 border-l-2 border-terracotta/75 py-0.5 pl-4">
                        {differences.map((diff, i) => (
                          <li
                            key={i}
                            className="text-xs leading-relaxed text-ink"
                          >
                            {diff}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Alt Satır: Ambalaj Sembolleri + /kiyasla Kısayolu */}
                  <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <ProductSymbolRow
                      symbols={product.symbols}
                      className="mt-0"
                    />

                    <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                      <Link
                        href={`/?product=${product.slug}`}
                        aria-label={`${product.brand} ${product.name} etiketini çözümle`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-botanical-wash hover:text-botanical lg:min-h-0 lg:min-w-0"
                      >
                        Etiketi Çözümle
                      </Link>

                      <Link
                        href={compareHref}
                        aria-label={`${product.brand} ${product.name} ürününü yan yana kıyasla`}
                        className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-botanical px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep lg:min-h-0 lg:min-w-0"
                      >
                        <span>Yan Yana Kıyasla</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
