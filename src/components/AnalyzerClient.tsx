"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronDown,
  Loader2,
} from "lucide-react";
import BlacklistManager from "@/components/BlacklistManager";
import CleanAlternatives from "@/components/CleanAlternatives";
import ReportCard from "@/components/ReportCard";
import { getAllIngredients, getProductBySlug } from "@/lib/data";
import { scoreIngredients } from "@/lib/scorer";

const INGREDIENT_COUNT = getAllIngredients().length;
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

interface SamplePreset {
  id: string;
  label: string;
  categorySlug: string;
  inci: string;
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "niacinamide-10",
    label: "Niacinamide %10",
    categorySlug: "serum",
    inci: "Aqua, Niacinamide %10, Pentylene Glycol, Glycerin, Zinc PCA, Panthenol, Sodium Hyaluronate, Allantoin, Xanthan Gum, Phenoxyethanol, Citric Acid",
  },
  {
    id: "gece-retinol",
    label: "Gece Retinol",
    categorySlug: "serum",
    inci: "Aqua, Glycerin, Caprylic/Capric Triglyceride, Squalane, Retinol, Ceramide NP, Panthenol, Palmitoyl Tripeptide-1, Tocopherol, Xanthan Gum, Phenoxyethanol",
  },
  {
    id: "aha-bha-peeling",
    label: "AHA + BHA Peeling",
    categorySlug: "serum",
    inci: "Aqua, Glycolic Acid, Propylene Glycol, Lactic Acid, Salicylic Acid, Glycerin, Panthenol, Sodium Hyaluronate, Centella Asiatica Extract, Xanthan Gum, Phenoxyethanol",
  },
  {
    id: "gunes-kremi-testi",
    label: "Güneş Kremi Testi",
    categorySlug: "gunes-kremi",
    inci: "Aqua, Alcohol Denat., Octocrylene, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Ethylhexyl Triazone, Glycerin, Butylene Glycol, Tocopherol, Xanthan Gum, Phenoxyethanol, Linalool, Parfum",
  },
];

const HERO_POPULAR_SLUGS = [
  {
    slug: "la-roche-posay-cicaplast-baume-b5-plus",
    shortLabel: "Cicaplast B5+",
  },
  {
    slug: "cerave-nemlendirici-krem",
    shortLabel: "CeraVe Krem",
  },
  {
    slug: "the-purest-solutions-niacinamide-5-zinc-pca-serum",
    shortLabel: "Niacinamide %5",
  },
];

const DEFAULT_SAMPLE = SAMPLE_PRESETS[3]; // Güneş Kremi Testi

const PROFILE_ORDER: SkinProfile[] = [
  "oily",
  "dry_sensitive",
  "combo",
  "pregnant",
];

interface ActiveSourceMeta {
  title: string;
  sampleId?: string;
  productSlug?: string;
  categorySlug?: string;
}

/**
 * OCR'dan okunan ham etiket metnindeki "Ingredients / İçindekiler" başlığını,
 * satır sonu tire bölünmelerini ve gereksiz satır kırılımlarını temizler.
 */
function cleanOcrExtractedText(rawOcr: string): string {
  let text = rawOcr.trim();
  if (!text) return "";

  const headerRegex =
    /(?:ingredients|içindekiler|icindekiler|bileşenler|bilesenler|inci)\s*[:.\-–—]?\s*/i;
  const headerMatch = text.match(headerRegex);
  if (headerMatch && typeof headerMatch.index === "number") {
    text = text.slice(headerMatch.index + headerMatch[0].length);
  }

  text = text.replace(/([a-zA-Z])-\s*[\r\n]+\s*([a-zA-Z])/g, "$1$2");
  text = text.replace(/[•·|]+/g, ", ");

  const hasDelimiters = /[,;]/.test(text);
  text = text.replace(/[\r\n]+/g, hasDelimiters ? " " : ", ");

  text = text
    .replace(/\s*,\s*,+\s*/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.;:\-–—]+|[\s.;:\-–—]+$/g, "")
    .trim();

  return text;
}

export default function AnalyzerClient() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");

  const popularProducts = useMemo(() => {
    return HERO_POPULAR_SLUGS.map((item) => {
      const product = getProductBySlug(item.slug);
      return product ? { product, shortLabel: item.shortLabel } : null;
    }).filter(
      (entry): entry is { product: Product; shortLabel: string } =>
        entry !== null
    );
  }, []);

  const initialState = useMemo(() => {
    if (productParam) {
      const found = getProductBySlug(productParam);
      if (found) {
        return {
          inci: found.inci,
          source: {
            title: `${found.brand} — ${found.name}`,
            productSlug: found.slug,
            categorySlug: found.categorySlug,
          } as ActiveSourceMeta,
          notFoundSlug: null as string | null,
        };
      }
      return {
        inci: DEFAULT_SAMPLE.inci,
        source: {
          title: `Örnek: ${DEFAULT_SAMPLE.label}`,
          sampleId: DEFAULT_SAMPLE.id,
          categorySlug: DEFAULT_SAMPLE.categorySlug,
        } as ActiveSourceMeta,
        notFoundSlug: productParam,
      };
    }

    return {
      inci: DEFAULT_SAMPLE.inci,
      source: {
        title: `Örnek: ${DEFAULT_SAMPLE.label}`,
        sampleId: DEFAULT_SAMPLE.id,
        categorySlug: DEFAULT_SAMPLE.categorySlug,
      } as ActiveSourceMeta,
      notFoundSlug: null as string | null,
    };
  }, [productParam]);

  const [inciInput, setInciInput] = useState<string>(initialState.inci);
  const [analyzedInci, setAnalyzedInci] = useState<string>(initialState.inci);
  const [activeSource, setActiveSource] = useState<ActiveSourceMeta | null>(
    initialState.source
  );
  const [profile, setProfile] = useState<SkinProfile>("combo");
  const [fragranceFree, setFragranceFree] = useState<boolean>(false);
  const [inciInfoOpen, setInciInfoOpen] = useState<boolean>(false);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);

  // OCR Durumları
  const [ocrRunning, setOcrRunning] = useState<boolean>(false);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [ocrStatusText, setOcrStatusText] = useState<string>("");
  const [ocrError, setOcrError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const reportAnchorRef = useRef<HTMLDivElement | null>(null);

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

  const handleProfileChange = useCallback((nextProfile: SkinProfile) => {
    setProfile(nextProfile);
    updateStoredPreferences({ profile: nextProfile });
  }, []);

  const handleFragranceFreeToggle = useCallback(() => {
    setFragranceFree((prev) => {
      const next = !prev;
      updateStoredPreferences({ fragranceFree: next });
      return next;
    });
  }, []);

  useEffect(() => {
    setInciInput(initialState.inci);
    setAnalyzedInci(initialState.inci);
    setActiveSource(initialState.source);
  }, [initialState]);

  const handleBlacklistChange = useCallback((entries: BlacklistEntry[]) => {
    setBlacklist(entries);
  }, []);

  const scrollToReportOnMobile = useCallback(() => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        reportAnchorRef.current?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    });
  }, []);

  useEffect(() => {
    if (!productParam || initialState.notFoundSlug) return;
    scrollToReportOnMobile();
  }, [productParam, initialState.notFoundSlug, scrollToReportOnMobile]);

  const analysisResult = useMemo(() => {
    if (!analyzedInci.trim()) {
      return null;
    }
    return scoreIngredients(analyzedInci, {
      profile,
      fragranceFree,
      blacklist,
    });
  }, [analyzedInci, profile, fragranceFree, blacklist]);

  const handleAnalyzeSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inciInput.trim();
    if (!trimmed) {
      textareaRef.current?.focus();
      return;
    }
    setAnalyzedInci(trimmed);
    if (!activeSource) {
      setActiveSource({ title: "Kullanıcı Etiket Metni" });
    }
    scrollToReportOnMobile();
  };

  const handleClear = () => {
    setInciInput("");
    setAnalyzedInci("");
    setActiveSource(null);
    setOcrError(null);
    textareaRef.current?.focus();
  };

  const handleSelectSample = (sample: SamplePreset) => {
    setOcrError(null);
    setInciInput(sample.inci);
    setAnalyzedInci(sample.inci);
    setActiveSource({
      title: `Örnek: ${sample.label}`,
      sampleId: sample.id,
      categorySlug: sample.categorySlug,
    });
    scrollToReportOnMobile();
  };

  const handleLoadProduct = (product: Product, shouldScrollOnMobile = true) => {
    setOcrError(null);
    setInciInput(product.inci);
    setAnalyzedInci(product.inci);
    setActiveSource({
      title: `${product.brand} — ${product.name}`,
      productSlug: product.slug,
      categorySlug: product.categorySlug,
    });

    if (shouldScrollOnMobile) {
      scrollToReportOnMobile();
    }
  };

  const handleTextareaChange = (value: string) => {
    setInciInput(value);
    if (activeSource && value.trim() !== analyzedInci.trim()) {
      setActiveSource({ title: "Özel Etiket Metni" });
    }
  };

  const handlePhotoSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setOcrError(null);
    setOcrRunning(true);
    setOcrProgress(5);
    setOcrStatusText("OCR motoru hazırlanıyor...");

    try {
      const Tesseract = await import("tesseract.js");
      const result = await Tesseract.recognize(file, "eng", {
        logger: (message) => {
          if (message.status === "recognizing text") {
            const pct = Math.min(
              99,
              Math.max(15, Math.round(message.progress * 85 + 15))
            );
            setOcrProgress(pct);
            setOcrStatusText(`Etiket metni okunuyor... %${pct}`);
          } else if (typeof message.progress === "number") {
            const warmup = Math.min(
              15,
              Math.max(5, Math.round(message.progress * 15))
            );
            setOcrProgress(warmup);
            setOcrStatusText("Dil modeli yükleniyor...");
          }
        },
      });

      setOcrProgress(100);
      const cleanedText = cleanOcrExtractedText(result.data.text ?? "");

      if (!cleanedText || cleanedText.length < 3) {
        setOcrError(
          "Fotoğraftaki içindekiler listesi okunamadı. Etiketi parlamayan ışıkta daha yakından çekip tekrar deneyin veya metni aşağıdaki kutuya doğrudan yapıştırın."
        );
        return;
      }

      setInciInput(cleanedText);
      setAnalyzedInci(cleanedText);
      setActiveSource({
        title: `Fotoğraftan Okunan Etiket (${file.name})`,
      });
      scrollToReportOnMobile();
    } catch {
      setOcrError(
        "Etiket görseli işlenemedi. Daha net bir fotoğrafla tekrar deneyebilir, içindekiler metnini kutuya yapıştırabilir veya ürünü Katalog'dan seçebilirsiniz."
      );
    } finally {
      setOcrRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* 1. SADE, FERAH EDİTÖRYAL BAŞLIK ŞERİDİ */}
      <section
        aria-label="Safİçerik etiket analizi başlığı"
        className="border-b border-hairline pb-7 sm:pb-9"
      >
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-botanical">
          Türkçe INCI &amp; Formül Laboratuvarı
        </span>

        <div className="mt-2.5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Cildinize ne sürdüğünüzü sade Türkçeyle okuyun.
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone sm:text-[15px]">
              Kozmetik etiketlerindeki teknik INCI listesini kendi cilt
              profilinize göre saniyeler içinde çözümleyin; gözenek tıkama, koku
              alerjeni ve hamilelik hassasiyetlerini şeffafça görün.{" "}
              <button
                type="button"
                onClick={() => setInciInfoOpen((prev) => !prev)}
                aria-expanded={inciInfoOpen}
                aria-controls="inci-nedir-panel"
                className="-my-2.5 inline-flex min-h-[44px] min-w-[44px] items-center gap-1 py-2.5 font-medium text-botanical underline-offset-4 transition-colors hover:text-botanical-deep hover:underline lg:my-0 lg:min-h-0 lg:min-w-0 lg:py-0"
              >
                <span>(INCI nedir?)</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    inciInfoOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </p>
          </div>

          {/* Katalogdan Tek Tıkla Dene (Çerçevesiz Düz Metin Satırı) */}
          {popularProducts.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0 text-xs lg:shrink-0 lg:justify-end lg:gap-x-3 lg:gap-y-1.5">
              <span className="font-medium text-stone">Katalogdan dene:</span>
              {popularProducts.map(({ product, shortLabel }) => {
                const isSelected = activeSource?.productSlug === product.slug;
                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleLoadProduct(product, true)}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center px-1.5 underline-offset-4 transition-colors hover:underline lg:min-h-0 lg:min-w-0 lg:px-0 ${
                      isSelected
                        ? "font-semibold text-botanical underline"
                        : "font-medium text-ink hover:text-botanical"
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Açılır (INCI nedir?) Editöryal Şerit — Kutu Yok, Yalnızca border-l-2 */}
        {inciInfoOpen && (
          <div
            id="inci-nedir-panel"
            className="mt-5 max-w-3xl border-l-2 border-botanical py-1 pl-4 text-xs leading-relaxed text-stone sm:text-sm"
          >
            <p className="text-ink">
              <strong className="font-semibold">INCI</strong> (Uluslararası
              Kozmetik İçerik Adlandırması), ürün kutularının arkasındaki{" "}
              <em>&ldquo;Ingredients / İçindekiler&rdquo;</em> bölümünde
              kullanılan ortak bilimsel dildir.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-xs">
              <span className="rounded-full bg-linen px-3 py-1 text-ink">
                Aqua = <strong className="font-sans text-botanical">Su</strong>
              </span>
              <span className="rounded-full bg-linen px-3 py-1 text-ink">
                Tocopherol ={" "}
                <strong className="font-sans text-botanical">E Vitamini</strong>
              </span>
              <span className="rounded-full bg-linen px-3 py-1 text-ink">
                Butyrospermum Parkii Butter ={" "}
                <strong className="font-sans text-botanical">Shea Yağı</strong>
              </span>
            </div>
            <p className="mt-2 text-xs text-stone">
              Bileşenler etikette{" "}
              <strong className="font-medium text-ink">
                en yüksek orandan en düşüğe
              </strong>{" "}
              doğru sıralanır; ilk 5 sıradaki{" "}
              <strong className="font-mono font-semibold text-terracotta-ink">
                ANA
              </strong>{" "}
              maddeler formülün gerçek karakterini belirler.
            </p>
          </div>
        )}
      </section>

      {/* 2. ANA 2 SÜTUNLU CANLI ANALİZ SAHNESİ (4 Sol / 8 Sağ) */}
      <div className="mt-8 sm:mt-10">
        {initialState.notFoundSlug && (
          <div className="mb-7 border-l-2 border-caution py-0.5 pl-4 text-xs text-stone">
            Aradığınız ürün bağlantısı (
            <code className="font-mono text-ink">
              {initialState.notFoundSlug}
            </code>
            ) katalogda bulunamadı; varsayılan örnek analiz yüklendi.
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* SOL 4 SÜTUN: Tek Parça Sade Giriş Masası (İç Çerçevesiz) */}
          <aside className="min-w-0 lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-linen/80 p-5 sm:p-6">
              <form onSubmit={handleAnalyzeSubmit}>
                {/* 1. Cilt Profili + Parfümsüz Anahtarı */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                      1. Cilt Profili
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={fragranceFree}
                      onClick={handleFragranceFreeToggle}
                      className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 rounded-xl py-1.5 text-left lg:min-h-0 lg:min-w-0 lg:py-0"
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

                  <div
                    role="radiogroup"
                    onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
                    aria-label="Cilt profili seçimi"
                    className="mt-2.5 grid grid-cols-2 gap-2 lg:mt-3 lg:gap-1.5"
                  >
                    {PROFILE_ORDER.map((key) => {
                      const selected = profile === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => handleProfileChange(key)}
                          className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl px-3 py-2.5 text-center text-xs leading-snug transition-colors lg:min-h-0 lg:min-w-0 lg:py-2 ${
                            selected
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

                {/* 2. INCI Metin Alanı + Fotoğraftan Oku (Kamera / Görsel) OCR */}
                <div className="mt-5 border-t border-hairline pt-5">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="inci-textarea"
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                    >
                      2. İçindekiler (INCI)
                    </label>

                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoSelect}
                        className="hidden"
                        aria-label="Ürün etiketi fotoğrafı yükle veya çek"
                      />
                      <button
                        type="button"
                        disabled={ocrRunning}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold text-botanical transition-colors hover:bg-botanical-wash disabled:cursor-wait disabled:opacity-60 lg:min-h-0 lg:min-w-0 lg:px-3 lg:py-1"
                      >
                        {ocrRunning ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                        ) : (
                          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>Fotoğraftan Oku</span>
                      </button>
                    </div>
                  </div>

                  {ocrRunning && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mb-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs font-medium text-ink">
                        <span>{ocrStatusText}</span>
                        <span className="font-mono tabular-nums text-botanical">
                          %{ocrProgress}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                        <div
                          className="h-full rounded-full bg-botanical transition-[width] duration-200 ease-out"
                          style={{ width: `${ocrProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {ocrError && (
                    <div
                      role="alert"
                      className="mb-3 border-l-2 border-risk py-0.5 pl-3 text-xs leading-relaxed text-risk"
                    >
                      {ocrError}
                    </div>
                  )}

                  <textarea
                    id="inci-textarea"
                    ref={textareaRef}
                    rows={5}
                    value={inciInput}
                    onChange={(e) => handleTextareaChange(e.target.value)}
                    aria-describedby="inci-textarea-hint"
                    placeholder="Örn: Aqua, Glycerin, Niacinamide, Panthenol, Phenoxyethanol..."
                    className="w-full resize-y rounded-xl bg-surface p-3.5 font-mono text-xs leading-relaxed text-ink placeholder:text-stone"
                  />

                  {inciInput.trim().length > 0 &&
                  inciInput.trim() !== analyzedInci.trim() ? (
                    <p
                      id="inci-textarea-hint"
                      role="status"
                      className="mt-2 text-[11px] font-medium leading-relaxed text-botanical"
                    >
                      Etiket metni değişti — yeni skoru hesaplamak için{" "}
                      <strong>İçeriği Analiz Et</strong> butonuna basın.
                    </p>
                  ) : (
                    <p
                      id="inci-textarea-hint"
                      className="mt-2 text-[11px] leading-relaxed text-stone"
                    >
                      Virgül veya satır sonuyla ayrılmış INCI ya da Türkçe
                      bileşen adlarını yapıştırabilirsiniz.
                    </p>
                  )}
                </div>

                {/* 4 Hızlı Örnek Kısayolu */}
                <div className="mt-4">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                    Hızlı Örnekler
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2 lg:gap-1.5">
                    {SAMPLE_PRESETS.map((sample) => {
                      const isSelected = activeSource?.sampleId === sample.id;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectSample(sample)}
                          className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 py-2 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-1 ${
                            isSelected
                              ? "bg-botanical-wash font-semibold text-botanical"
                              : "bg-surface/80 font-medium text-stone hover:bg-surface hover:text-ink"
                          }`}
                        >
                          {sample.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aksiyonlar: #26463B İçeriği Analiz Et + Temizle */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={!inciInput.trim() || ocrRunning}
                    className="inline-flex min-h-[44px] min-w-[148px] flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-botanical px-3.5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-botanical-deep disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    İçeriği Analiz Et
                  </button>

                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={!inciInput && !analyzedInci}
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-semibold text-stone transition-colors hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Metni Temizle
                  </button>
                </div>
              </form>

              {/* En Altta Katlanabilir Kişisel Kara Listem Satırı */}
              <div className="mt-5">
                <BlacklistManager
                  embedded
                  onChange={handleBlacklistChange}
                />
              </div>
            </div>
          </aside>

          {/* SAĞ 8 SÜTUN: Çerçevesiz Monograf Raporu + Keten Temiz Alternatifler Bandı */}
          <div
            ref={reportAnchorRef}
            id="analiz-raporu"
            className="min-w-0 scroll-mt-20 lg:col-span-8"
          >
            {analysisResult ? (
              <>
                <ReportCard
                  result={analysisResult}
                  sourceTitle={activeSource?.title ?? null}
                />
                <CleanAlternatives
                  currentScore={analysisResult.score}
                  isScoreReliable={analysisResult.isReliable}
                  profile={profile}
                  categorySlug={activeSource?.categorySlug}
                  excludeSlug={activeSource?.productSlug}
                  blacklist={blacklist}
                  onSelectProduct={(prod) => handleLoadProduct(prod, true)}
                />
              </>
            ) : (
              <div className="border-l-2 border-hairline py-8 pl-6">
                <p className="font-serif text-2xl font-medium text-ink">
                  Analiz için içerik listesi bekleniyor
                </p>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-stone">
                  Formül giriş masasına ürünün içindekiler metnini yapıştırıp{" "}
                  <strong className="font-semibold text-botanical">
                    İçeriği Analiz Et
                  </strong>{" "}
                  butonuna basın, etiket fotoğrafı okutun veya hazır
                  örneklerden birini seçin.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectSample(DEFAULT_SAMPLE)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-botanical px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep lg:min-h-0 lg:min-w-0"
                  >
                    Örnek Formül Yükle
                  </button>
                  <Link
                    href="/katalog"
                    className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-botanical underline-offset-4 transition-colors hover:underline lg:min-h-0"
                  >
                    <span>Katalogdan Ürün Seç</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. ALT BÖLÜM: 3 Sütunlu Sade Editöryal Araç Vitrini */}
      <section
        aria-label="Safİçerik formül araçları"
        className="mt-20 border-t border-hairline pt-12"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-botanical">
              Formül Araçları
            </span>
            <h2 className="mt-1.5 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
              Analizin Ötesinde Karşılaştırın
            </h2>
          </div>

          <Link
            href="/sozluk"
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-stone underline-offset-4 transition-colors hover:text-botanical hover:underline lg:min-h-0"
          >
            <span>{INGREDIENT_COUNT} Maddelik İçerik Sözlüğünü Keşfet</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 divide-y divide-hairline border-t border-hairline pt-7 md:grid-cols-3 md:divide-x md:divide-y-0">
          <Link
            href="/kiyasla"
            className="group flex flex-col justify-between pb-6 md:pb-0 md:pr-8"
          >
            <div>
              <span className="font-mono text-xs text-terracotta-ink">01</span>
              <h3 className="mt-2 font-serif text-xl font-medium text-ink transition-colors group-hover:text-botanical">
                İki Ürünü Kıyasla
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                İki formülün cilt uyum skorunu, ortak etken maddelerini ve baz
                farklarını tek tabloda yan yana karşılaştırın.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-botanical">
              <span className="underline-offset-4 group-hover:underline">
                Kıyaslamaya Geç
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>

          <Link
            href="/muadil"
            className="group flex flex-col justify-between py-6 md:px-8 md:py-0"
          >
            <div>
              <span className="font-mono text-xs text-terracotta-ink">02</span>
              <h3 className="mt-2 font-serif text-xl font-medium text-ink transition-colors group-hover:text-botanical">
                Muadil Bulucu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                Baz çözücüler hariç ağırlıklı aktif örtüşmesine göre sevdiğiniz
                ürüne en yakın formül alternatiflerini yüzde skoruyla görün.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-botanical">
              <span className="underline-offset-4 group-hover:underline">
                Muadil Ara
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>

          <Link
            href="/rutin"
            className="group flex flex-col justify-between pt-6 md:pl-8 md:pt-0"
          >
            <div>
              <span className="font-mono text-xs text-terracotta-ink">03</span>
              <h3 className="mt-2 font-serif text-xl font-medium text-ink transition-colors group-hover:text-botanical">
                Rutin Kontrolü
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                Retinol, AHA/BHA, C vitamini ve peptit gibi güçlü aktiflerin
                aynı rutinde çakışıp çakışmadığını saniyeler içinde test edin.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-botanical">
              <span className="underline-offset-4 group-hover:underline">
                Rutini Kontrol Et
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
