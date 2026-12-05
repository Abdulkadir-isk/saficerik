"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardPaste,
  CopyCheck,
  PackageSearch,
  Scale,
  Sparkles,
} from "lucide-react";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import { findProductDupes } from "@/lib/dupes";
import {
  SKIN_PROFILE_LABELS,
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
    label: "LRP Anthelios SPF 50+",
  },
  {
    slug: "garnier-c-vitamini-parlaklik-verici-serum",
    label: "Garnier C Vitamini Serum",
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
        limit: 4,
      });
    }
    return findProductDupes({
      customInci: submittedCustomInci,
      profile,
      limit: 4,
    });
  }, [mode, selectedTargetProduct.slug, submittedCustomInci, profile]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInciDraft.trim()) {
      setSubmittedCustomInci(customInciDraft.trim());
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Başlık */}
      <header className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-1 text-xs font-semibold text-[#C94A6A]">
          <CopyCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ağırlıklı INCI Benzerlik Motoru</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3D1E2E] sm:text-5xl">
          Muadil (Dupe) Bulucu
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          Su ve gliserin gibi standart baz çözücüleri dışarıda bırakarak, ana
          aktif ve fonksiyonel bileşen örtüşmesine göre en yakın içerik
          muadillerini keşfedin.
        </p>
      </header>

      {/* Giriş Kartı: Katalogdan Seç veya Kendi INCI Metnini Yapıştır */}
      <section
        aria-label="Hedef ürün veya içerik seçimi"
        className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-7"
      >
        {/* Mod Seçici Sekmeler */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C5C8]/70 pb-4">
          <div
            role="tablist"
            aria-label="Hedef belirleme yöntemi"
            className="inline-flex rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "catalog"}
              onClick={() => setMode("catalog")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                mode === "catalog"
                  ? "bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                  : "text-[#6E495A] hover:text-[#3D1E2E]"
              }`}
            >
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              <span>Katalogdan Ürün Seç</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "custom"}
              onClick={() => setMode("custom")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                mode === "custom"
                  ? "bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                  : "text-[#6E495A] hover:text-[#3D1E2E]"
              }`}
            >
              <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
              <span>INCI Metni Yapıştır</span>
            </button>
          </div>

          {/* Cilt Profili Seçici */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E495A]">
              Skor Profili:
            </span>
            {PROFILE_ORDER.map((key) => {
              const active = profile === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProfile(key)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? "border-[#C94A6A] bg-[#FDF0F2] text-[#C94A6A]"
                      : "border-[#E8C5C8] bg-[#FAF5F2] text-[#6E495A] hover:text-[#3D1E2E]"
                  }`}
                >
                  {SKIN_PROFILE_LABELS[key]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mod 1: Katalogdan Hedef Ürün */}
        {mode === "catalog" ? (
          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="dupe-target-select"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
              >
                Muadilini Aradığınız Hedef Ürün
              </label>
              <select
                id="dupe-target-select"
                value={selectedTargetProduct.slug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-4 py-3 text-sm font-medium text-[#3D1E2E] focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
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

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6E495A]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[#C94A6A]"
                  aria-hidden="true"
                />
                Hızlı Seçim:
              </span>
              {QUICK_TARGETS.map((item) => {
                const isSelected = selectedTargetProduct.slug === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setSelectedSlug(item.slug)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-[#C94A6A] bg-[#FDF0F2] font-semibold text-[#C94A6A]"
                        : "border-[#E8C5C8] bg-[#F4E7E6]/70 text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Hedef Ürünün Özet Kutusu */}
            <div className="rounded-xl border border-[#E8C5C8]/80 bg-[#FAF5F2] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C94A6A]">
                    Hedef Formül: {selectedTargetProduct.brand}
                  </span>
                  <h2 className="font-serif text-lg font-semibold text-[#3D1E2E]">
                    {selectedTargetProduct.name}
                  </h2>
                </div>
                <span className="rounded-full border border-[#E8C5C8] bg-[#FFFFFF] px-3 py-0.5 text-xs font-medium text-[#6E495A]">
                  {selectedTargetProduct.category}
                </span>
              </div>
              <p className="mt-2 font-mono text-xs leading-relaxed text-[#6E495A]">
                {selectedTargetProduct.inci}
              </p>
            </div>
          </div>
        ) : (
          /* Mod 2: Kendi INCI Metnini Yapıştır */
          <form onSubmit={handleCustomSubmit} className="mt-5 space-y-3">
            <label
              htmlFor="custom-dupe-textarea"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
            >
              Hedef Ürünün İçindekiler (INCI) Metnini Yapıştırın
            </label>
            <textarea
              id="custom-dupe-textarea"
              rows={4}
              value={customInciDraft}
              onChange={(e) => setCustomInciDraft(e.target.value)}
              placeholder="Örn: Aqua, Niacinamide, Zinc PCA, Panthenol, Sodium Hyaluronate..."
              className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/70 p-3.5 font-mono text-xs leading-relaxed text-[#3D1E2E] focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20 sm:text-sm"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!customInciDraft.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C94A6A] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242] disabled:opacity-50 sm:text-sm"
              >
                <CopyCheck className="h-4 w-4" aria-hidden="true" />
                <span>Muadillerini Hesapla</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* En Yakın Muadiller Listesi */}
      <section aria-label="Bulunan içerik muadilleri" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-serif text-2xl font-bold text-[#3D1E2E]">
            En Yakın İçerik Muadilleri
          </h2>
          <span className="font-mono text-xs text-[#6E495A]">
            Baz çözücüler (Aqua, Glycerin, Citric Acid) hariç tutuldu
          </span>
        </div>

        {dupeMatches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E8C5C8] bg-[#FFFFFF] p-10 text-center">
            <p className="font-serif text-xl font-semibold text-[#3D1E2E]">
              Yeterli aktif örtüşmesi bulunamadı
            </p>
            <p className="mt-1.5 text-sm text-[#6E495A]">
              Lütfen en az birkaç kozmetik etken madde içeren tam bir INCI
              listesi girin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {dupeMatches.map((match, index) => {
              const {
                product,
                similarity,
                compatibilityScore,
                sharedActives,
                sharedBaseCount,
                differences,
              } = match;

              const compareHref =
                mode === "catalog"
                  ? `/kiyasla?a=${selectedTargetProduct.slug}&b=${product.slug}`
                  : `/kiyasla?a=${product.slug}`;

              return (
                <article
                  key={product.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:border-[#C94A6A]/80 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#6E495A]">
                          #{index + 1} Muadil
                        </span>
                        <Link
                          href={`/marka/${product.brandSlug}`}
                          className="text-xs font-bold uppercase tracking-wider text-[#C94A6A] hover:underline"
                        >
                          {product.brand}
                        </Link>
                        <Link
                          href={`/kategori/${product.categorySlug}`}
                          className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E] hover:border-[#C94A6A]"
                        >
                          {product.category}
                        </Link>
                      </div>

                      <h3 className="mt-2 font-serif text-xl font-bold text-[#3D1E2E]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#6E495A]">
                        {product.badge}
                      </p>
                    </div>

                    {/* %XX İçerik Benzerliği + Uyum Skoru Rozetleri */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C94A6A]/40 bg-[#FDF0F2] px-3.5 py-1.5 font-mono text-xs font-bold text-[#C94A6A] sm:text-sm">
                        %{similarity} İçerik Benzerliği
                      </span>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                        Cilt Uyumu: {compatibilityScore}/100
                      </span>
                    </div>
                  </div>

                  {/* Ortak Aktifler & Farklı Olanlar */}
                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E8C5C8]/70 pt-4 md:grid-cols-2">
                    {/* Sol: Ortak Aktifler */}
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#6E495A]">
                        Ortak Aktif &amp; Fonksiyonel Maddeler
                      </span>

                      {sharedActives.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {sharedActives.map((ing) => (
                            <Link
                              key={ing.slug}
                              href={`/icerik/${ing.slug}`}
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-xs font-semibold text-emerald-900 transition-colors hover:border-emerald-400"
                            >
                              <CheckCircle2
                                className="h-3 w-3 text-emerald-700"
                                aria-hidden="true"
                              />
                              <span>{ing.trName.split("(")[0].trim()}</span>
                            </Link>
                          ))}
                          {sharedBaseCount > 0 && (
                            <span className="rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-1 font-mono text-[11px] text-[#6E495A]">
                              +{sharedBaseCount} yardımcı madde ortak
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="mt-1.5 text-xs text-[#6E495A]">
                          {sharedBaseCount} fonksiyonel taşıyıcı/temizleyici
                          bileşen ortak.
                        </p>
                      )}
                    </div>

                    {/* Sağ: Farklı Olanlar */}
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#6E495A]">
                        Öne Çıkan Farklar
                      </span>
                      <ul className="mt-2 space-y-1.5">
                        {differences.map((diff, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#3D1E2E]"
                          >
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C94A6A]"
                              aria-hidden="true"
                            />
                            <span>{diff}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Ambalaj Sembolleri + Aksiyonlar */}
                  <div className="mt-4 flex flex-col justify-between gap-4 border-t border-[#E8C5C8]/60 pt-3.5 sm:flex-row sm:items-end">
                    <div className="-mt-3">
                      <ProductSymbolRow symbols={product.symbols} />
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                      <Link
                        href={`/?product=${product.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] px-3.5 py-2 text-xs font-semibold text-[#3D1E2E] transition-colors hover:border-[#C94A6A] hover:text-[#C94A6A]"
                      >
                        <span>Etiketi Çözümle</span>
                      </Link>

                      <Link
                        href={compareHref}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242]"
                      >
                        <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Yan Yana Kıyasla</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
