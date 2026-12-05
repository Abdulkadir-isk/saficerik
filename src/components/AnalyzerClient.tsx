"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronDown,
  Clock,
  CopyCheck,
  Eraser,
  FlaskConical,
  HelpCircle,
  Layers,
  Loader2,
  Scale,
  SearchCheck,
  Sparkles,
} from "lucide-react";
import BlacklistManager from "@/components/BlacklistManager";
import CleanAlternatives from "@/components/CleanAlternatives";
import ReportCard from "@/components/ReportCard";
import { getProductBySlug } from "@/lib/data";
import { scoreIngredients } from "@/lib/scorer";
import { getStoredBlacklist } from "@/lib/storage";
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
    highlight: "Bariyer Onarıcı • Parfümsüz",
  },
  {
    slug: "cerave-nemlendirici-krem",
    highlight: "3 Temel Seramid • Kuru Cilt",
  },
  {
    slug: "the-purest-solutions-niacinamide-5-zinc-pca-serum",
    highlight: "Gözenek & Sebum • %5 B3",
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

  const heroProducts = useMemo(() => {
    return HERO_POPULAR_SLUGS.map((item) => {
      const product = getProductBySlug(item.slug);
      return product ? { product, highlight: item.highlight } : null;
    }).filter(
      (entry): entry is { product: Product; highlight: string } => entry !== null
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
    setBlacklist(getStoredBlacklist());
  }, []);

  useEffect(() => {
    setInciInput(initialState.inci);
    setAnalyzedInci(initialState.inci);
    setActiveSource(initialState.source);
  }, [initialState]);

  const handleBlacklistChange = useCallback((entries: BlacklistEntry[]) => {
    setBlacklist(entries);
  }, []);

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
  };

  const handleLoadProduct = (product: Product, shouldScrollOnMobile = false) => {
    setOcrError(null);
    setInciInput(product.inci);
    setAnalyzedInci(product.inci);
    setActiveSource({
      title: `${product.brand} — ${product.name}`,
      productSlug: product.slug,
      categorySlug: product.categorySlug,
    });

    if (shouldScrollOnMobile && typeof window !== "undefined") {
      requestAnimationFrame(() => {
        if (window.innerWidth < 1024) {
          reportAnchorRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      });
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
          "Fotoğrafta okunabilir bir içerik listesi seçilemedi. Lütfen etiketi daha yakından ve net ışıkta çekip tekrar deneyin."
        );
        return;
      }

      setInciInput(cleanedText);
      setAnalyzedInci(cleanedText);
      setActiveSource({
        title: `Fotoğraftan Okunan Etiket (${file.name})`,
      });
    } catch {
      setOcrError(
        "Görsel okunurken bir hata oluştu. İnternet bağlantınızı kontrol edip daha net bir etiket fotoğrafıyla tekrar deneyebilirsiniz."
      );
    } finally {
      setOcrRunning(false);
    }
  };

  return (
    <div className="w-full">
      {/* 1. TAM GENİŞLİK KOYU MÜRDÜM ÜST VİTRİN BANDI */}
      <section
        aria-label="Safİçerik karşılama vitrini"
        className="relative overflow-hidden border-b border-[#E8C5C8]/30 bg-gradient-to-br from-[#2B1320] via-[#3D1E2E] to-[#56273F] text-[#FAF5F2]"
      >
        {/* Hafif Gül Işığı (Ambient Glow) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#C94A6A]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#E8C5C8]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Sol 7 Sütun: Başlık, (INCI nedir?) ve 3 Mini İstatistik */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8]/30 bg-[#FFFFFF]/10 px-3 py-1 text-xs font-medium text-[#FDF0F2]">
                <Sparkles className="h-3.5 w-3.5 text-[#F4A8BA]" aria-hidden="true" />
                <span>Türkçe Kozmetik Etiket &amp; INCI Laboratuvarı</span>
              </div>

              <h1 className="mt-3.5 font-serif text-3xl font-semibold tracking-tight text-[#FAF5F2] sm:text-5xl">
                İçindekiler ne söylüyor?
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F4E7E6]/85 sm:text-base">
                Krem, serum ve güneş koruyucuların arkasındaki bilimsel INCI
                listesini kendi cilt profilinize göre saniyeler içinde sade
                Türkçeye çevirin; gözenek tıkama ve alerjen riskini tek ekranda
                görün.
              </p>

              {/* Tıklanabilir (INCI nedir?) + 3 Mini İstatistik */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setInciInfoOpen((prev) => !prev)}
                  aria-expanded={inciInfoOpen}
                  aria-controls="inci-nedir-box"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C94A6A] bg-[#C94A6A] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242]"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>(INCI nedir?)</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      inciInfoOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <span className="rounded-full border border-[#E8C5C8]/25 bg-[#FFFFFF]/10 px-3 py-1.5 font-mono text-xs text-[#FAF5F2]">
                  65+ Etken Madde
                </span>
                <span className="rounded-full border border-[#E8C5C8]/25 bg-[#FFFFFF]/10 px-3 py-1.5 font-mono text-xs text-[#FAF5F2]">
                  23 Ürün
                </span>
                <span className="rounded-full border border-[#E8C5C8]/25 bg-[#FFFFFF]/10 px-3 py-1.5 font-mono text-xs text-[#FAF5F2]">
                  8 Ambalaj İşareti
                </span>
              </div>

              {inciInfoOpen && (
                <div
                  id="inci-nedir-box"
                  className="mt-4 max-w-2xl rounded-2xl border border-[#E8C5C8]/30 bg-[#FFFFFF]/95 p-4 text-left text-xs leading-relaxed text-[#3D1E2E] shadow-lg sm:p-5 sm:text-sm"
                >
                  <p className="font-medium text-[#3D1E2E]">
                    <strong>INCI</strong> (Uluslararası Kozmetik İçerik
                    Adlandırması), dünyanın her yerinde kutuların arkasındaki{" "}
                    <em>&ldquo;Ingredients / İçindekiler&rdquo;</em> bölümünde
                    kullanılan standart bilimsel dildir.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <span className="rounded-lg border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-1 font-mono text-xs text-[#3D1E2E]">
                      Aqua ={" "}
                      <strong className="font-sans text-[#C94A6A]">Su</strong>
                    </span>
                    <span className="rounded-lg border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-1 font-mono text-xs text-[#3D1E2E]">
                      Tocopherol ={" "}
                      <strong className="font-sans text-[#C94A6A]">
                        E Vitamini
                      </strong>
                    </span>
                    <span className="rounded-lg border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-1 font-mono text-xs text-[#3D1E2E]">
                      Butyrospermum Parkii Butter ={" "}
                      <strong className="font-sans text-[#C94A6A]">
                        Shea Yağı
                      </strong>
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#6E495A]">
                    Maddeler kutuda <strong>en yüksek orandan en düşüğe</strong>{" "}
                    sıralanır; ilk 5 sıradaki <strong>ANA</strong> bileşen
                    ürünün gerçek karakterini belirler.
                  </p>
                </div>
              )}
            </div>

            {/* Sağ 5 Sütun: Tek Tıkla Analiz Başlatan 3 Popüler Ürün Kısayol Kartı */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E8C5C8]/25 bg-[#FFFFFF]/10 p-4 backdrop-blur-sm sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4E7E6]/90">
                    Popüler Ürünleri 1 Tıkla Dene
                  </span>
                  <Link
                    href="/katalog"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4A8BA] transition-colors hover:text-[#FFFFFF]"
                  >
                    <span>Tüm Katalog</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {heroProducts.map(({ product, highlight }) => {
                    const isSelected = activeSource?.productSlug === product.slug;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleLoadProduct(product, true)}
                        className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                          isSelected
                            ? "border-[#C94A6A] bg-[#FFFFFF] text-[#3D1E2E] shadow-md"
                            : "border-[#E8C5C8]/20 bg-[#2B1320]/55 text-[#FAF5F2] hover:border-[#E8C5C8]/50 hover:bg-[#2B1320]/80"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-bold uppercase tracking-wider ${
                                isSelected ? "text-[#C94A6A]" : "text-[#F4A8BA]"
                              }`}
                            >
                              {product.brand}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                isSelected
                                  ? "bg-[#FDF0F2] text-[#9B2242]"
                                  : "bg-[#FFFFFF]/10 text-[#F4E7E6]/90"
                              }`}
                            >
                              {highlight}
                            </span>
                          </div>
                          <div
                            className={`mt-0.5 truncate font-serif text-sm font-semibold ${
                              isSelected ? "text-[#3D1E2E]" : "text-[#FAF5F2]"
                            }`}
                          >
                            {product.name}
                          </div>
                        </div>

                        <ArrowUpRight
                          className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isSelected ? "text-[#C94A6A]" : "text-[#F4A8BA]"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ANA 2 SÜTUNLU CANLI ANALİZ STÜDYOSU (max-w-7xl) */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {initialState.notFoundSlug && (
          <div className="mb-6 rounded-xl border border-[#E8C5C8] bg-[#FDF0F2] px-4 py-3 text-center text-xs text-[#9B2242]">
            Aradığınız ürün bağlantısı (
            <code className="font-mono">{initialState.notFoundSlug}</code>)
            katalogda bulunamadı; varsayılan örnek analiz yüklendi.
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* SOL 5 SÜTUN: Yapışkan Kontrol Stüdyosu + Kişisel Kara Listem */}
          <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-20">
            <form
              onSubmit={handleAnalyzeSubmit}
              className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-6"
            >
              {/* Cilt Profili + Parfümsüz */}
              <div className="space-y-3.5 border-b border-[#E8C5C8]/70 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
                    1. Cilt Profili
                  </span>

                  {/* Parfümsüz Anahtarı */}
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-1">
                    <span className="text-xs font-semibold text-[#3D1E2E]">
                      Parfümsüz
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={fragranceFree}
                      aria-label="Parfümsüz tercih anahtarı"
                      onClick={() => setFragranceFree((prev) => !prev)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/40 ${
                        fragranceFree
                          ? "border-[#C94A6A] bg-[#C94A6A]"
                          : "border-[#E8C5C8] bg-[#F4E7E6]"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#FFFFFF] shadow transition-transform ${
                          fragranceFree ? "translate-x-4" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Cilt profili seçimi"
                  className="grid grid-cols-2 gap-2"
                >
                  {PROFILE_ORDER.map((key) => {
                    const selected = profile === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setProfile(key)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                          selected
                            ? "border-[#C94A6A] bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                            : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                        }`}
                      >
                        {SKIN_PROFILE_LABELS[key]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* İçindekiler Yapıştırma Alanı & Fotoğraftan Oku */}
              <div className="mt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="inci-textarea"
                    className="text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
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
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#C94A6A]/50 bg-[#FDF0F2] px-3 py-1.5 text-xs font-semibold text-[#C94A6A] transition-colors hover:border-[#C94A6A] hover:bg-[#C94A6A] hover:text-[#FFFFFF] disabled:cursor-wait disabled:opacity-60"
                    >
                      {ocrRunning ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Fotoğraftan Oku (Kamera)</span>
                    </button>
                  </div>
                </div>

                {activeSource && (
                  <div className="mb-2">
                    <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-2.5 py-0.5 text-[11px] font-medium text-[#6E495A]">
                      <FlaskConical
                        className="h-3 w-3 shrink-0 text-[#C94A6A]"
                        aria-hidden="true"
                      />
                      <span className="truncate">{activeSource.title}</span>
                    </span>
                  </div>
                )}

                {ocrRunning && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mb-3 rounded-xl border border-[#E8C5C8] bg-[#FDF0F2]/80 p-3"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#3D1E2E]">
                      <span>{ocrStatusText}</span>
                      <span className="font-mono text-[#C94A6A]">
                        %{ocrProgress}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F4E7E6]">
                      <div
                        className="h-full rounded-full bg-[#C94A6A] transition-all duration-200"
                        style={{ width: `${ocrProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {ocrError && (
                  <div className="mb-3 rounded-xl border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-2.5 text-xs text-[#9B2242]">
                    {ocrError}
                  </div>
                )}

                <textarea
                  id="inci-textarea"
                  ref={textareaRef}
                  rows={5}
                  value={inciInput}
                  onChange={(e) => handleTextareaChange(e.target.value)}
                  placeholder="Ürünün arkasındaki İçindekiler / Ingredients metnini yapıştır..."
                  className="w-full resize-y rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/60 p-3.5 font-mono text-xs leading-relaxed text-[#3D1E2E] placeholder-[#6E495A]/65 transition-colors focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
                />
              </div>

              {/* Hazır Örnekler */}
              <div className="mt-3.5">
                <span className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#6E495A]">
                  <Sparkles
                    className="h-3 w-3 text-[#C94A6A]"
                    aria-hidden="true"
                  />
                  Hazır Test Örnekleri
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PRESETS.map((sample) => {
                    const isSelected = activeSource?.sampleId === sample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSelectSample(sample)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                          isSelected
                            ? "border-[#C94A6A] bg-[#FDF0F2] font-semibold text-[#C94A6A]"
                            : "border-[#E8C5C8] bg-[#F4E7E6]/70 text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                        }`}
                      >
                        {sample.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Temizle & İçeriği Analiz Et */}
              <div className="mt-4 flex items-center gap-2.5 border-t border-[#E8C5C8]/70 pt-4">
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!inciInput && !analyzedInci}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8C5C8] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-semibold text-[#6E495A] transition-colors hover:border-[#9B2242]/50 hover:bg-[#FAF5F2] hover:text-[#3D1E2E] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Eraser className="h-4 w-4" aria-hidden="true" />
                  <span>Temizle</span>
                </button>

                <button
                  type="submit"
                  disabled={!inciInput.trim() || ocrRunning}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C94A6A] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/40 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  <SearchCheck className="h-4 w-4" aria-hidden="true" />
                  <span>İçeriği Analiz Et</span>
                </button>
              </div>
            </form>

            {/* Kişisel Kara Listem */}
            <BlacklistManager onChange={handleBlacklistChange} />
          </div>

          {/* SAĞ 7 SÜTUN: Canlı Rapor Kartı + Temiz Alternatifler */}
          <div ref={reportAnchorRef} id="analiz-raporu" className="lg:col-span-7">
            {analysisResult ? (
              <>
                <ReportCard
                  result={analysisResult}
                  sourceTitle={activeSource?.title ?? null}
                />
                <CleanAlternatives
                  currentScore={analysisResult.score}
                  profile={profile}
                  categorySlug={activeSource?.categorySlug}
                  excludeSlug={activeSource?.productSlug}
                  blacklist={blacklist}
                  onSelectProduct={(prod) => handleLoadProduct(prod, true)}
                />
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E8C5C8] bg-[#FFFFFF]/80 p-12 text-center shadow-sm">
                <p className="font-serif text-xl font-semibold text-[#3D1E2E]">
                  Analiz için içerik listesi bekleniyor
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#6E495A]">
                  Soldaki stüdyoya ürünün içindekiler metnini yapıştırıp{" "}
                  <strong className="text-[#C94A6A]">İçeriği Analiz Et</strong>{" "}
                  butonuna basın, etiket fotoğrafı çekin veya üstteki popüler
                  ürünlerden birini seçin.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 3. ALT 4 SÜTUNLU HIZLI KEŞİF ŞERİDİ */}
        <section
          aria-label="Safİçerik araçları hızlı keşif şeridi"
          className="mt-12 border-t border-[#E8C5C8]/80 pt-10"
        >
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C94A6A]">
                Tüm Kozmetik Araçları
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#3D1E2E]">
                Bilinçli Cilt Bakımını Keşfet
              </h2>
            </div>
            <Link
              href="/sozluk"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E495A] transition-colors hover:text-[#C94A6A]"
            >
              <span>65+ Maddelik İçerik Sözlüğüne Git</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/katalog"
              className="group flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C94A6A] hover:shadow-md"
            >
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 font-serif text-lg font-bold text-[#3D1E2E] group-hover:text-[#9B2242]">
                  Katalog &amp; Markalar
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E495A]">
                  Popüler dermokozmetik ve günlük bakım ürünlerini marka,
                  kategori ve ambalaj işaretleriyle inceleyin.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#C94A6A]">
                <span>Kataloğu Aç</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>

            <Link
              href="/kiyasla"
              className="group flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C94A6A] hover:shadow-md"
            >
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A]">
                  <Scale className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 font-serif text-lg font-bold text-[#3D1E2E] group-hover:text-[#9B2242]">
                  İki Ürünü Kıyasla
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E495A]">
                  İki ürünün cilt uyum skorunu, ortak etken maddelerini ve
                  formül farklarını yan yana karşılaştırın.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#C94A6A]">
                <span>Kıyaslamaya Başla</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>

            <Link
              href="/muadil"
              className="group flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C94A6A] hover:shadow-md"
            >
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A]">
                  <CopyCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 font-serif text-lg font-bold text-[#3D1E2E] group-hover:text-[#9B2242]">
                  Muadil Bulucu
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E495A]">
                  Baz çözücüler hariç ağırlıklı aktif örtüşmesine göre en yakın
                  formül alternatiflerini yüzde skoruyla görün.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#C94A6A]">
                <span>Muadil Ara</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>

            <Link
              href="/rafim"
              className="group flex flex-col justify-between rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C94A6A] hover:shadow-md"
            >
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 font-serif text-lg font-bold text-[#3D1E2E] group-hover:text-[#9B2242]">
                  Ürün Rafım / PAO
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E495A]">
                  Yeni açtığınız kremlerin 6M / 12M açık kavanoz süresini
                  kaydedin; tarihi yaklaşanları kaçırmayın.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#C94A6A]">
                <span>Rafımı Yönet</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
