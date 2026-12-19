"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Camera,
  ChevronDown,
  Clock,
  FileText,
  FlaskConical,
  LayoutGrid,
  Package,
  PencilLine,
  RotateCcw,
  ScanLine,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import BlacklistManager from "@/components/BlacklistManager";
import CleanAlternatives from "@/components/CleanAlternatives";
import LabHeroIllustration from "@/components/LabHeroIllustration";
import OcrTabPanel from "@/components/OcrTabPanel";
import ReportCard from "@/components/ReportCard";
import { useOcr } from "@/hooks/useOcr";
import { getIngredientProductCounts } from "@/lib/catalog";
import {
  getAllBrands,
  getAllIngredients,
  getAllProducts,
  getAllSymbols,
  getClashRules,
  getIngredientBySlug,
  getProductBySlug,
} from "@/lib/data";
import {
  normalizeInciKey,
  parseInci,
  parseInciWithOptional,
} from "@/lib/parser";
import { handleRovingKeyDown } from "@/lib/roving";
import { scoreIngredients } from "@/lib/scorer";
import {
  getStoredBlacklist,
  getStoredPreferences,
  subscribeBlacklist,
  subscribePreferences,
  updateStoredPreferences,
} from "@/lib/storage";
import type {
  BlacklistEntry,
  Ingredient,
  Product,
  SkinProfile,
} from "@/lib/types";

const ALL_INGREDIENTS = getAllIngredients();
const ALL_PRODUCTS = getAllProducts();
const INGREDIENT_COUNT = ALL_INGREDIENTS.length;
const PRODUCT_COUNT = ALL_PRODUCTS.length;
const BRAND_COUNT = getAllBrands().length;
const CLASH_COUNT = getClashRules().length;
const SYMBOL_COUNT = getAllSymbols().length;

type InputTab = "search" | "ocr" | "paste";

const PROFILE_ORDER: SkinProfile[] = [
  "oily",
  "dry_sensitive",
  "combo",
  "pregnant",
];

const HOME_PROFILE_LABELS: Record<SkinProfile, string> = {
  oily: "Yağlı / Akneye Eğilimli",
  dry_sensitive: "Kuru / Hassas",
  combo: "Karma",
  pregnant: "Hamilelik / Emzirme",
};

const QUICK_SEARCH_PRODUCT_SPECS = [
  {
    slug: "la-roche-posay-cicaplast-baume-b5-plus",
    label: "Cicaplast B5+",
  },
  {
    slug: "cerave-nemlendirici-krem",
    label: "CeraVe Krem",
  },
  {
    slug: "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50",
    label: "Anthelios SPF 50+",
  },
  {
    slug: "the-purest-solutions-niacinamide-5-zinc-pca-serum",
    label: "Niacinamide %5",
  },
  {
    slug: "bioderma-sensibio-h2o-misel-su",
    label: "Sensibio H2O",
  },
];

interface PastePreset {
  id: string;
  label: string;
  title: string;
  categorySlug: string;
  categoryLabel: string;
  inci: string;
}

const PASTE_PRESETS: PastePreset[] = [
  {
    id: "sample-gece-retinol",
    label: "Gece Retinol",
    title: "Örnek: Gece Retinol",
    categorySlug: "serum",
    categoryLabel: "Serum",
    inci: "Aqua, Glycerin, Caprylic/Capric Triglyceride, Squalane, Retinol, Ceramide NP, Panthenol, Palmitoyl Tripeptide-1, Tocopherol, Xanthan Gum, Phenoxyethanol",
  },
  {
    id: "sample-gunes-kremi-testi",
    label: "Güneş Kremi Testi",
    title: "Örnek: Güneş Kremi Testi",
    categorySlug: "gunes-kremi",
    categoryLabel: "Güneş Kremi",
    inci: "Aqua, Alcohol Denat., Octocrylene, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Ethylhexyl Triazone, Glycerin, Butylene Glycol, Tocopherol, Xanthan Gum, Phenoxyethanol, Linalool, Parfum",
  },
  {
    id: "sample-aha-bha",
    label: "AHA + BHA Peeling",
    title: "Örnek: AHA + BHA Peeling",
    categorySlug: "serum",
    categoryLabel: "Peeling Serum",
    inci: "Aqua, Glycolic Acid, Propylene Glycol, Lactic Acid, Salicylic Acid, Glycerin, Panthenol, Sodium Hyaluronate, Centella Asiatica Extract, Xanthan Gum, Phenoxyethanol",
  },
];

const POPULAR_INGREDIENT_SLUGS = [
  "niacinamide",
  "sodium-hyaluronate",
  "panthenol",
  "retinol",
  "salicylic-acid",
  "ceramide-np",
  "centella-asiatica-extract",
  "ascorbic-acid",
];

const POPULAR_PRODUCT_SLUGS = [
  "la-roche-posay-cicaplast-baume-b5-plus",
  "cerave-nemlendirici-krem",
  "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50",
  "the-purest-solutions-niacinamide-5-zinc-pca-serum",
  "bioderma-sensibio-h2o-misel-su",
  "garnier-c-vitamini-parlaklik-verici-serum",
];

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Profilini Seç",
    description:
      "Cilt tipini ve parfümsüz tercihini belirle; tüm skorlar profiline özel hesaplansın.",
  },
  {
    num: "02",
    title: "Ürünü Bul veya Okut",
    description:
      "Katalogdan canlı ara, ürün arkasını OCR kamerayla okut ya da INCI listesini yapıştır.",
  },
  {
    num: "03",
    title: "İlk 5 ANA Analizi",
    description:
      "Formülün ana gövdesi ağırlıklandırılır; komedojenik, hamilelik ve kara liste riskleri taranır.",
  },
  {
    num: "04",
    title: "Temiz Seçkiler",
    description:
      "Güvenilir skor 75 altındaysa kara listene saygılı, parfümsüz temiz alternatifler açılır.",
  },
];

interface ActiveSourceMeta {
  title: string;
  exampleId?: string;
  productSlug?: string;
  categorySlug?: string;
  categoryLabel?: string;
}

function resolveProductParamState(productParam: string | null) {
  if (!productParam) {
    return {
      inci: "",
      source: null as ActiveSourceMeta | null,
      notFoundSlug: null as string | null,
    };
  }

  const found = getProductBySlug(productParam);
  if (found) {
    return {
      inci: found.inci,
      source: {
        title: `${found.brand} — ${found.name}`,
        exampleId: `product-${found.slug}`,
        productSlug: found.slug,
        categorySlug: found.categorySlug,
        categoryLabel: found.category,
      } as ActiveSourceMeta,
      notFoundSlug: null as string | null,
    };
  }

  return {
    inci: "",
    source: null as ActiveSourceMeta | null,
    notFoundSlug: productParam,
  };
}

function formatInciSnippet(inci: string, maxItems = 4) {
  const parts = inci
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length <= maxItems) {
    return { preview: parts.join(", "), remaining: 0 };
  }
  return {
    preview: parts.slice(0, maxItems).join(", "),
    remaining: parts.length - maxItems,
  };
}

function getIngredientRiskBadge(risk: Ingredient["risk"]) {
  if (risk === "high") {
    return {
      label: "Yüksek Dikkat",
      dotClass: "bg-risk",
      textClass: "text-risk",
    };
  }
  if (risk === "med") {
    return {
      label: "Kontrollü",
      dotClass: "bg-caution",
      textClass: "text-caution",
    };
  }
  return {
    label: "Güvenli",
    dotClass: "bg-safe",
    textClass: "text-safe",
  };
}

export default function AnalyzerClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");

  // Türkçe karakter (İ/I/ı/i) duyarlı canlı ürün arama indeksi
  const searchableProducts = useMemo(() => {
    return ALL_PRODUCTS.map((product) => {
      const parsed = parseInci(product.inci, ALL_INGREDIENTS);
      const ingredientTerms = parsed
        .map((item) =>
          item.ingredient
            ? `${item.ingredient.trName} ${item.ingredient.inci} ${item.ingredient.aliases.join(" ")}`
            : item.raw
        )
        .join(" ");

      return {
        product,
        haystack: normalizeInciKey(
          `${product.brand} ${product.name} ${product.category} ${product.badge} ${ingredientTerms}`
        ),
      };
    });
  }, []);

  const quickSearchProducts = useMemo(() => {
    return QUICK_SEARCH_PRODUCT_SPECS.map((spec) => {
      const product = getProductBySlug(spec.slug);
      return product ? { product, label: spec.label } : null;
    }).filter(
      (entry): entry is { product: Product; label: string } => entry !== null
    );
  }, []);

  const popularIngredients = useMemo(() => {
    const counts = getIngredientProductCounts();
    return POPULAR_INGREDIENT_SLUGS.map((slug) => {
      const ingredient = getIngredientBySlug(slug);
      if (!ingredient) return null;
      return {
        ingredient,
        productCount: counts[ingredient.slug] ?? 0,
      };
    }).filter(
      (entry): entry is { ingredient: Ingredient; productCount: number } =>
        entry !== null
    );
  }, []);

  const popularProducts = useMemo<Product[]>(() => {
    return POPULAR_PRODUCT_SLUGS.map((slug) => getProductBySlug(slug)).filter(
      (p): p is Product => Boolean(p)
    );
  }, []);

  const initialProductState = useMemo(
    () => resolveProductParamState(productParam),
    [productParam]
  );

  const [activeTab, setActiveTab] = useState<InputTab>("search");
  const [productQuery, setProductQuery] = useState<string>("");
  const [inciInput, setInciInput] = useState<string>(initialProductState.inci);
  const [analyzedInci, setAnalyzedInci] = useState<string>(
    initialProductState.inci
  );
  const [activeSource, setActiveSource] = useState<ActiveSourceMeta | null>(
    initialProductState.source
  );
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(
    initialProductState.notFoundSlug
  );
  const [profile, setProfile] = useState<SkinProfile>("combo");
  const [fragranceFree, setFragranceFree] = useState<boolean>(false);
  const [inciInfoOpen, setInciInfoOpen] = useState<boolean>(false);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);
  const [inputError, setInputError] = useState<string | null>(null);
  const [mobileEditorOpen, setMobileEditorOpen] = useState<boolean>(false);

  const lastSyncedProductParamRef = useRef<string | null>(productParam);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const reportAnchorRef = useRef<HTMLDivElement | null>(null);
  const pageTopRef = useRef<HTMLDivElement | null>(null);

  const {
    ocrRunning,
    ocrProgress,
    ocrStatusText,
    ocrError,
    clearOcrError,
    cameraInputRef,
    galleryInputRef,
    handlePhotoSelect,
  } = useOcr({
    onBeforeStart: () => setInputError(null),
    onExtracted: (cleanedText, fileName) => {
      setInciInput(cleanedText);
      setAnalyzedInci(cleanedText);
      setNotFoundSlug(null);
      setMobileEditorOpen(false);
      setActiveSource({
        title: `Fotoğraftan Okunan Etiket (${fileName})`,
        categoryLabel: "Etiket OCR",
      });
      scrollToRef(pageTopRef, false);
    },
  });

  // İstemci tarafında localStorage tercih ve kara liste senkronizasyonu (SSR hydration-güvenli)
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

  const scrollToRef = useCallback(
    (targetRef: React.RefObject<HTMLElement | null>, onlyMobile = false) => {
      if (typeof window === "undefined") return;
      if (onlyMobile && window.innerWidth >= 1024) return;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          targetRef.current?.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start",
          });
        });
      });
    },
    []
  );

  // URL ?product=<slug> değiştiğinde katalog ürününü yükle
  useEffect(() => {
    if (productParam === lastSyncedProductParamRef.current) return;
    lastSyncedProductParamRef.current = productParam;

    const resolved = resolveProductParamState(productParam);
    setInciInput(resolved.inci);
    setAnalyzedInci(resolved.inci);
    setActiveSource(resolved.source);
    setNotFoundSlug(resolved.notFoundSlug);
    setInputError(null);
    clearOcrError();
    setMobileEditorOpen(false);

    if (resolved.inci) {
      scrollToRef(reportAnchorRef, true);
    }
  }, [productParam, scrollToRef, clearOcrError]);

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

  const handleBlacklistChange = useCallback((entries: BlacklistEntry[]) => {
    setBlacklist(entries);
  }, []);

  // Canlı ürün arama sonuçları
  const liveSearchMatches = useMemo(() => {
    const normalized = normalizeInciKey(productQuery);
    if (!normalized) return [];
    const tokens = normalized.split(" ").filter(Boolean);
    if (tokens.length === 0) return [];

    return searchableProducts
      .filter((entry) => tokens.every((t) => entry.haystack.includes(t)))
      .map((entry) => entry.product);
  }, [productQuery, searchableProducts]);

  const parsedAnalysis = useMemo(() => {
    if (!analyzedInci.trim()) {
      return null;
    }
    return parseInciWithOptional(analyzedInci);
  }, [analyzedInci]);

  const analysisResult = useMemo(() => {
    if (!parsedAnalysis) {
      return null;
    }
    return scoreIngredients(parsedAnalysis.items, {
      profile,
      fragranceFree,
      blacklist,
    });
  }, [parsedAnalysis, profile, fragranceFree, blacklist]);

  const hasResult = analysisResult !== null;

  const handleAnalyzeSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inciInput.trim();
    if (!trimmed) {
      setInputError(
        "Analizi başlatmak için ürünün içindekiler (INCI) listesini yapıştırın veya aşağıdaki örneklerden birini seçin."
      );
      textareaRef.current?.focus();
      return;
    }

    const previewScore = scoreIngredients(trimmed, {
      profile,
      fragranceFree,
      blacklist,
    });
    if (previewScore.counts.total === 0) {
      setInputError(
        "Geçerli bir bileşen adı bulunamadı. Virgül veya satır sonuyla ayrılmış INCI ya da Türkçe bileşen adları girin (ör. Aqua, Glycerin, Niacinamide)."
      );
      textareaRef.current?.focus();
      return;
    }

    setInputError(null);
    setNotFoundSlug(null);
    setAnalyzedInci(trimmed);
    setMobileEditorOpen(false);
    if (!activeSource) {
      setActiveSource({
        title: "Özel Etiket Metni",
        categoryLabel: "Özel Formül",
      });
    }
    scrollToRef(pageTopRef, false);
  };

  const handleClearText = () => {
    setInciInput("");
    setInputError(null);
    clearOcrError();
    textareaRef.current?.focus();
  };

  const handleNewAnalysis = () => {
    setProductQuery("");
    setInciInput("");
    setAnalyzedInci("");
    setActiveSource(null);
    setNotFoundSlug(null);
    setInputError(null);
    clearOcrError();
    setMobileEditorOpen(false);
    setActiveTab("search");

    if (productParam) {
      lastSyncedProductParamRef.current = null;
      router.replace("/", { scroll: false });
    }

    scrollToRef(pageTopRef, false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    });
  };

  const handleToggleMobileEditor = () => {
    setMobileEditorOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          if (activeTab === "paste") {
            textareaRef.current?.focus();
          } else if (activeTab === "search") {
            searchInputRef.current?.focus();
          }
        });
      }
      return next;
    });
  };

  const handleFocusDesktopEditor = () => {
    setActiveTab("paste");
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleSelectPastePreset = (preset: PastePreset) => {
    clearOcrError();
    setInputError(null);
    setNotFoundSlug(null);
    setInciInput(preset.inci);
    setAnalyzedInci(preset.inci);
    setMobileEditorOpen(false);
    setActiveSource({
      title: preset.title,
      exampleId: preset.id,
      categorySlug: preset.categorySlug,
      categoryLabel: preset.categoryLabel,
    });
    scrollToRef(pageTopRef, false);
  };

  const handleLoadProduct = (product: Product, shouldScroll = true) => {
    clearOcrError();
    setInputError(null);
    setNotFoundSlug(null);
    setProductQuery("");
    setInciInput(product.inci);
    setAnalyzedInci(product.inci);
    setMobileEditorOpen(false);
    setActiveSource({
      title: `${product.brand} — ${product.name}`,
      exampleId: `product-${product.slug}`,
      productSlug: product.slug,
      categorySlug: product.categorySlug,
      categoryLabel: product.category,
    });

    if (shouldScroll) {
      scrollToRef(pageTopRef, false);
    }
  };

  const handleTextareaChange = (value: string) => {
    setInciInput(value);
    if (inputError && value.trim().length > 0) {
      setInputError(null);
    }
    if (activeSource && value.trim() !== analyzedInci.trim()) {
      setActiveSource({
        title: "Özel Etiket Metni",
        categoryLabel: "Özel Formül",
      });
    }
  };

  const hasUnsavedEdit =
    hasResult &&
    inciInput.trim().length > 0 &&
    inciInput.trim() !== analyzedInci.trim();

  const discoveryTools = [
    {
      href: "/katalog",
      title: "Katalog & Markalar",
      description:
        "Türkiye pazarındaki popüler dermokozmetik, kişisel hijyen ve temizlik ürünlerini marka, kategori veya etken maddeye göre filtreleyin.",
      badge: `${PRODUCT_COUNT} Ürün · ${BRAND_COUNT} Marka`,
      icon: LayoutGrid,
      spanClass: "sm:col-span-2 lg:col-span-2 xl:col-span-2",
    },
    {
      href: "/sozluk",
      title: "İçerik Sözlüğü",
      description:
        "Her kozmetik bileşenin Türkçe karşılığını, komedojenik derecesini ve hamilelik/emzirme uyumunu keşfedin.",
      badge: `${INGREDIENT_COUNT} Monograf`,
      icon: BookOpen,
      spanClass: "",
    },
    {
      href: "/kiyasla",
      title: "İki Ürünü Kıyasla",
      description:
        "Kararsız kaldığınız iki formülün uyum skorunu, ortak etkenlerini ve farklarını yan yana görün.",
      badge: "Yan Yana",
      icon: ArrowLeftRight,
      spanClass: "",
    },
    {
      href: "/muadil",
      title: "Muadil Bul",
      description:
        "Baz çözücüler hariç ağırlıklı aktif örtüşmesiyle en yakın formül alternatiflerini yüzde skoruyla bulun.",
      badge: "Benzerlik %",
      icon: Sparkles,
      spanClass: "",
    },
    {
      href: "/rutin",
      title: "Rutin Kontrolü",
      description:
        "Retinol, AHA/BHA, C vitamini ve peptit gibi güçlü aktiflerin aynı rutinde çakışıp çakışmadığını test edin.",
      badge: `${CLASH_COUNT} Kural`,
      icon: ShieldCheck,
      spanClass: "",
    },
    {
      href: "/semboller",
      title: "Ambalaj İşaretleri",
      description:
        "Açık kavanoz (PAO), UVA halkası, e-işareti ve sertifika sembollerinin ne anlama geldiğini öğrenin.",
      badge: `${SYMBOL_COUNT} Sembol`,
      icon: ScanLine,
      spanClass: "",
    },
    {
      href: "/rafim",
      title: "Ürün Rafım (PAO)",
      description:
        "Açtığınız ürünlerin raf ömrünü takip edin ve kişisel kara listenizi cihazınızda saklayın.",
      badge: "PAO & Kara Liste",
      icon: Clock,
      spanClass: "lg:col-span-2 xl:col-span-1",
    },
  ];

  const liveStats = [
    {
      value: INGREDIENT_COUNT,
      label: "INCI Monografı",
      icon: FlaskConical,
      accentClass: "bg-botanical-wash text-botanical",
    },
    {
      value: PRODUCT_COUNT,
      label: "Katalog Ürünü",
      icon: Package,
      accentClass: "bg-botanical-wash text-botanical",
    },
    {
      value: BRAND_COUNT,
      label: "Marka",
      icon: Award,
      accentClass: "bg-terracotta-wash text-terracotta-ink",
    },
    {
      value: CLASH_COUNT,
      label: "Çakışma Kuralı",
      icon: ShieldAlert,
      accentClass: "bg-terracotta-wash text-terracotta-ink",
    },
  ];

  const inputTabs: { id: InputTab; label: string; icon: typeof Search }[] = [
    { id: "search", label: "Ürün Ara", icon: Search },
    { id: "ocr", label: "Fotoğraftan Oku", icon: Camera },
    { id: "paste", label: "INCI Yapıştır", icon: FileText },
  ];

  const renderAnalyzerCard = (compact: boolean) => (
    <div
      className={`rounded-2xl border border-hairline bg-surface shadow-[0_16px_40px_-18px_rgba(24,24,22,0.12)] ${
        compact ? "p-5 sm:p-6" : "p-5 sm:p-7"
      }`}
    >
      {/* ADIM 1: Cilt Profili + Parfümsüz Tercihi */}
      <div>
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-botanical font-mono text-[11px] font-semibold text-surface"
          >
            1
          </span>
          <span
            id="skin-profile-step-label"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-ink"
          >
            Cilt profilini belirle
          </span>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="skin-profile-step-label"
          onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
          className={`mt-3 grid gap-2 ${
            compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"
          }`}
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
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border px-3 py-2.5 text-center text-xs leading-snug transition-colors ${
                  compact ? "lg:min-h-0 lg:min-w-0 lg:py-2" : ""
                } ${
                  selected
                    ? "border-botanical bg-botanical font-semibold text-surface shadow-sm"
                    : "border-hairline bg-canvas font-medium text-ink hover:border-botanical/40 hover:bg-botanical-wash/50"
                }`}
              >
                {HOME_PROFILE_LABELS[key]}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-linen/75 px-3.5 py-2">
          <button
            type="button"
            role="switch"
            aria-checked={fragranceFree}
            onClick={handleFragranceFreeToggle}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2.5 rounded-lg py-1 text-left lg:min-h-0 lg:min-w-0 lg:py-0.5"
          >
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
            <span className="text-xs font-semibold text-ink">
              Parfümsüz Tercihi
            </span>
          </button>

          {!compact && (
            <span className="text-xs text-stone">
              Koku ve parfüm alerjenlerini öncelikli işaretle
            </span>
          )}
        </div>
      </div>

      {/* ADIM 2: 3 Sekmeli Kullanıcı Dostu Giriş (Ürün Ara | Fotoğraftan Oku | INCI Yapıştır) */}
      <div className="mt-5 border-t border-hairline pt-5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-botanical font-mono text-[11px] font-semibold text-surface"
          >
            2
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
            Ürünü seç veya etiketi ekle
          </span>
        </div>

        {/* 3 Sekme Çubuğu (Roving Tablist, 375px taşmasız) */}
        <div
          role="tablist"
          aria-label="Analiz giriş yöntemi"
          onKeyDown={(e) =>
            handleRovingKeyDown(e, '[role="tab"]', true, "horizontal")
          }
          className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-linen/85 p-1"
        >
          {inputTabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`input-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`input-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setActiveTab(tab.id);
                  setInputError(null);
                }}
                className={`inline-flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-center text-[11px] leading-tight transition-colors ${
                  compact
                    ? "lg:min-h-[44px] xl:flex-row xl:gap-1.5 xl:px-2.5 xl:text-xs"
                    : "sm:flex-row sm:gap-1.5 sm:px-3 sm:text-xs lg:min-h-[38px]"
                } ${
                  selected
                    ? "bg-surface font-semibold text-botanical shadow-sm"
                    : "font-medium text-stone hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* SEKME 1: ÜRÜN ARA (Varsayılan) */}
        {activeTab === "search" && (
          <div
            role="tabpanel"
            id="input-panel-search"
            aria-labelledby="input-tab-search"
            className="mt-4"
          >
            <label htmlFor="product-search-input" className="sr-only">
              Ürün veya marka ara
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
              />
              <input
                id="product-search-input"
                ref={searchInputRef}
                type="search"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Ürün veya marka ara — örn. CeraVe, Cicaplast, Niacinamide..."
                className="min-h-[48px] w-full rounded-xl border border-hairline bg-canvas py-3 pl-10 pr-10 text-sm text-ink placeholder:text-stone transition-colors focus:border-botanical focus:bg-surface"
              />
              {productQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setProductQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Aramayı temizle"
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-stone transition-colors hover:bg-linen hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Canlı Arama Sonuç Listesi */}
            {productQuery.trim().length > 0 && (
              <div className="mt-3">
                {liveSearchMatches.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex items-center justify-between border-b border-hairline/80 bg-canvas/80 px-3.5 py-2 text-[11px] font-medium text-stone"
                    >
                      <span>{liveSearchMatches.length} ürün eşleşti</span>
                      <span className="font-mono">Tek tıkla analiz et</span>
                    </div>
                    <ul className="max-h-72 divide-y divide-hairline/80 overflow-y-auto">
                      {liveSearchMatches.slice(0, 8).map((product) => (
                        <li key={product.id}>
                          <button
                            type="button"
                            onClick={() => handleLoadProduct(product, true)}
                            className="group flex min-h-[44px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-botanical-wash/45"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-botanical">
                                  {product.brand}
                                </span>
                                <span className="rounded-full bg-linen px-2 py-0.5 text-[10px] font-medium text-stone">
                                  {product.category}
                                </span>
                              </div>
                              <div className="mt-0.5 truncate text-xs font-semibold text-ink group-hover:text-botanical sm:text-sm">
                                {product.name}
                              </div>
                            </div>
                            <ArrowRight
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-botanical"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                    {liveSearchMatches.length > 8 && (
                      <div className="border-t border-hairline/80 bg-canvas/70 px-3.5 py-2 text-right">
                        <Link
                          href="/katalog"
                          className="text-xs font-semibold text-botanical hover:underline"
                        >
                          Tüm katalogda görüntüle ({liveSearchMatches.length}) →
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-hairline bg-canvas p-4 text-xs leading-relaxed text-stone">
                    <p className="font-semibold text-ink">
                      &ldquo;{productQuery.trim()}&rdquo; için katalogda eşleşme
                      bulunamadı.
                    </p>
                    <p className="mt-1">
                      Ürünün arka etiketini fotoğraf çekerek okutabilir veya
                      INCI listesini doğrudan yapıştırabilirsiniz.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab("ocr")}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-botanical/25 bg-botanical-wash/70 px-3 py-1.5 text-xs font-semibold text-botanical transition-colors hover:bg-botanical-wash lg:min-h-0"
                      >
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Fotoğraftan Oku</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("paste")}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-botanical/40 hover:text-botanical lg:min-h-0"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>INCI Yapıştır</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tek Tıkla Popüler Ürün Çipleri */}
            {quickSearchProducts.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-stone">
                  Popüler ürünler:
                </span>
                {quickSearchProducts.map(({ product, label }) => {
                  const isSelected =
                    hasResult && activeSource?.productSlug === product.slug;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleLoadProduct(product, true)}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border px-3 py-1.5 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-1 ${
                        isSelected
                          ? "border-botanical/30 bg-botanical-wash font-semibold text-botanical"
                          : "border-hairline bg-canvas font-medium text-stone hover:border-botanical/40 hover:bg-botanical-wash/50 hover:text-botanical"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SEKME 2: FOTOĞRAFTAN OKU (Tesseract OCR) */}
        {activeTab === "ocr" && (
          <OcrTabPanel
            ocrRunning={ocrRunning}
            ocrProgress={ocrProgress}
            ocrStatusText={ocrStatusText}
            ocrError={ocrError}
            cameraInputRef={cameraInputRef}
            galleryInputRef={galleryInputRef}
            onFileChange={handlePhotoSelect}
          />
        )}

        {/* SEKME 3: INCI YAPIŞTIR */}
        {activeTab === "paste" && (
          <div
            role="tabpanel"
            id="input-panel-paste"
            aria-labelledby="input-tab-paste"
            className="mt-4"
          >
            <form onSubmit={handleAnalyzeSubmit} noValidate>
              <label htmlFor="inci-textarea" className="sr-only">
                İçindekiler (INCI) metni
              </label>

              <textarea
                id="inci-textarea"
                ref={textareaRef}
                rows={compact ? 5 : 5}
                value={inciInput}
                onChange={(e) => handleTextareaChange(e.target.value)}
                aria-invalid={Boolean(inputError)}
                aria-describedby={
                  inputError ? "inci-textarea-error" : "inci-textarea-hint"
                }
                placeholder="Ürün arkasındaki İçindekiler (INCI) listesini buraya yapıştırın — örn: Aqua, Glycerin, Niacinamide, Panthenol, Phenoxyethanol..."
                className="w-full resize-y rounded-xl border border-hairline bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink placeholder:text-stone transition-colors focus:border-botanical focus:bg-surface sm:p-4 sm:text-[13px]"
              />

              {inputError ? (
                <p
                  id="inci-textarea-error"
                  role="alert"
                  className="mt-2.5 border-l-2 border-caution py-0.5 pl-3 text-xs font-medium leading-relaxed text-caution"
                >
                  {inputError}
                </p>
              ) : hasUnsavedEdit ? (
                <p
                  id="inci-textarea-hint"
                  role="status"
                  className="mt-2 text-xs font-medium leading-relaxed text-botanical"
                >
                  Etiket metni değişti — yeni skoru hesaplamak için{" "}
                  <strong>İçeriği Analiz Et</strong> butonuna basın.
                </p>
              ) : (
                <p
                  id="inci-textarea-hint"
                  className="mt-2 text-xs leading-relaxed text-stone"
                >
                  Virgül veya satır sonuyla ayrılmış INCI ya da Türkçe bileşen
                  adlarını yapıştırabilirsiniz.
                </p>
              )}

              {/* Hızlı Yapıştırma Örnekleri */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-stone">
                  Hazır formül:
                </span>
                {PASTE_PRESETS.map((preset) => {
                  const isSelected =
                    hasResult && activeSource?.exampleId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectPastePreset(preset)}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border px-3 py-1.5 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-1 ${
                        isSelected
                          ? "border-botanical/30 bg-botanical-wash font-semibold text-botanical"
                          : "border-hairline bg-canvas font-medium text-stone hover:border-botanical/40 hover:bg-botanical-wash/50 hover:text-botanical"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Analizi Başlat CTA */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={ocrRunning}
                  className={`group inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-botanical px-6 py-3 text-sm font-semibold text-surface shadow-[0_8px_20px_-8px_rgba(38,70,59,0.45)] transition-colors hover:bg-botanical-deep disabled:cursor-not-allowed disabled:opacity-45 ${
                    compact
                      ? "flex-1"
                      : "flex-1 sm:flex-initial sm:min-w-[230px]"
                  }`}
                >
                  <span>İçeriği Analiz Et</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>

                {inciInput.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearText}
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-hairline bg-canvas px-4 py-2.5 text-xs font-semibold text-stone transition-colors hover:border-botanical/30 hover:bg-linen hover:text-ink"
                  >
                    Metni Temizle
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Katlanabilir Kişisel Kara Listem */}
      <div className="mt-5">
        <BlacklistManager
          embedded
          surface="white"
          onChange={handleBlacklistChange}
        />
      </div>
    </div>
  );

  return (
    <div ref={pageTopRef} className="scroll-mt-20">
      {!hasResult ? (
        <>
          {/* ============================================================== */}
          {/* 1. GENİŞ 2 KOLONLU HERO KOMPOZİSYONU (ANALİZ ÖNCESİ, 1440px)  */}
          {/* ============================================================== */}
          <section
            aria-label="Safİçerik etiket analizi laboratuvarı"
            className="bg-gradient-to-b from-linen/65 via-canvas to-canvas"
          >
            <div className="mx-auto max-w-[1440px] px-4 pb-14 pt-7 sm:px-6 sm:pb-16 sm:pt-10 lg:px-10 xl:px-12">
              {notFoundSlug && (
                <div
                  role="status"
                  className="mb-6 rounded-xl border border-caution/25 bg-caution-wash/60 px-4 py-3 text-xs leading-relaxed text-ink"
                >
                  Aradığınız ürün bağlantısı (
                  <code className="font-mono font-semibold text-ink">
                    {notFoundSlug}
                  </code>
                  ) katalogda bulunamadı. Aşağıdan başka bir ürün arayabilir,
                  etiket okutabilir veya INCI listesini yapıştırabilirsiniz.
                </div>
              )}

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10 xl:gap-12">
                {/* SOL KOLON (7/12): Rozet + Büyük Başlık + Açıklama + 3 Sekmeli Analiz Kartı */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="inline-flex items-center gap-2 rounded-full border border-botanical/15 bg-botanical-wash px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-botanical">
                    <FlaskConical
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>TÜRKÇE INCI LABORATUVARI</span>
                  </div>

                  <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[46px] lg:leading-[1.08] xl:text-[50px]">
                    Cildinizin{" "}
                    <span className="text-botanical">dilinden anlayan</span>{" "}
                    içerik analizi.
                  </h1>

                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone sm:text-[15px]">
                    Kozmetik ürünlerin arkasındaki teknik INCI listelerini kendi
                    cilt profilinize göre sade Türkçeyle çözümleyin; gözenek
                    tıkama, parfüm ve hamilelik hassasiyetlerini şeffafça görün.{" "}
                    <button
                      type="button"
                      onClick={() => setInciInfoOpen((prev) => !prev)}
                      aria-expanded={inciInfoOpen}
                      aria-controls="inci-nedir-panel"
                      className="-my-2.5 inline-flex min-h-[44px] min-w-[44px] items-center gap-1 py-2.5 font-semibold text-botanical underline-offset-4 transition-colors hover:text-botanical-deep hover:underline lg:my-0 lg:min-h-0 lg:min-w-0 lg:py-0"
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

                  {inciInfoOpen && (
                    <div
                      id="inci-nedir-panel"
                      className="mt-4 rounded-2xl border border-hairline bg-surface p-4 text-xs leading-relaxed text-stone shadow-[0_8px_24px_-14px_rgba(24,24,22,0.08)] sm:text-sm"
                    >
                      <p className="text-ink">
                        <strong className="font-semibold">INCI</strong>{" "}
                        (Uluslararası Kozmetik İçerik Adlandırması), ürün
                        kutularının arkasındaki{" "}
                        <em>&ldquo;Ingredients / İçindekiler&rdquo;</em>{" "}
                        bölümünde kullanılan ortak bilimsel dildir.
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-xs">
                        <span className="rounded-full bg-linen px-3 py-1 text-ink">
                          Aqua ={" "}
                          <strong className="font-sans text-botanical">
                            Su
                          </strong>
                        </span>
                        <span className="rounded-full bg-linen px-3 py-1 text-ink">
                          Tocopherol ={" "}
                          <strong className="font-sans text-botanical">
                            E Vitamini
                          </strong>
                        </span>
                        <span className="rounded-full bg-linen px-3 py-1 text-ink">
                          Butyrospermum Parkii Butter ={" "}
                          <strong className="font-sans text-botanical">
                            Shea Yağı
                          </strong>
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

                  {/* 3 Sekmeli Analiz Kartı */}
                  <div className="mt-6">{renderAnalyzerCard(false)}</div>
                </div>

                {/* SAĞ KOLON (5/12): Etkileşimli Formül Halkası + 4 Adımlı "Nasıl Çalışır?" + Canlı İstatistikler */}
                <div className="min-w-0 space-y-5 lg:col-span-5">
                  {/* 1. Etkileşimli 3D Ambalaj Sahnesi (Vitrin Modu) */}
                  <div className="rounded-2xl border border-hairline bg-surface p-3.5 shadow-[0_14px_38px_-16px_rgba(24,24,22,0.09)] sm:p-4">
                    <LabHeroIllustration mode="showcase" />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline/80 px-1 pt-2.5 text-[11px] text-stone">
                      <span className="font-semibold text-ink">
                        Etkileşimli 3D Ambalaj Vitrini
                      </span>
                      <span className="font-mono">
                        Monografi için etken kartına tıkla
                      </span>
                    </div>
                  </div>

                  {/* 2. Numaralı 4 Adımlı "Nasıl Çalışır?" Görsel Yol Haritası */}
                  <div className="rounded-2xl border border-hairline bg-surface p-5 shadow-[0_10px_30px_-14px_rgba(24,24,22,0.08)] sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-xl font-semibold text-ink">
                        Nasıl Çalışır?
                      </h2>
                      <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone">
                        Üyeliksiz · Reklamsız
                      </span>
                    </div>

                    <ol className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {HOW_IT_WORKS_STEPS.map((step) => (
                        <li
                          key={step.num}
                          className="rounded-xl border border-hairline/80 bg-canvas/85 p-3.5"
                        >
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-terracotta-wash font-mono text-[11px] font-semibold text-terracotta-ink">
                              {step.num}
                            </span>
                            <span className="text-xs font-semibold text-ink">
                              {step.title}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-stone">
                            {step.description}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* 3. Gerçek Verilerden Beslenen Canlı İstatistik Kartları */}
                  <div
                    aria-label="Safİçerik veritabanı istatistikleri"
                    className="grid grid-cols-2 gap-3.5"
                  >
                    {liveStats.map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <div
                          key={stat.label}
                          className="flex items-center gap-3 rounded-2xl border border-hairline bg-surface px-4 py-3.5 shadow-[0_8px_22px_-14px_rgba(24,24,22,0.08)]"
                        >
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.accentClass}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="font-mono text-2xl font-semibold leading-none tabular-nums text-ink">
                              {stat.value}
                            </div>
                            <div className="mt-1 truncate text-xs font-medium text-stone">
                              {stat.label}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ============================================================== */}
          {/* 2A. KEŞİF BANTI 1: POPÜLER BİLEŞENLER (Ham Keten Katmanı)     */}
          {/* ============================================================== */}
          <section
            aria-label="Popüler kozmetik bileşenleri"
            className="border-y border-hairline bg-linen/70 py-14 sm:py-16"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-botanical">
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                    <span>İçerik Sözlüğünden Seçkiler</span>
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                    Popüler Bileşenler
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone">
                    Cilt bakım etiketlerinde en sık karşılaşılan etken maddeleri
                    sade Türkçe işlevi, komedojenik derecesi ve güvenlik
                    notlarıyla inceleyin.
                  </p>
                </div>

                <Link
                  href="/sozluk"
                  className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-sm transition-colors hover:border-botanical/40 hover:text-botanical lg:min-h-0"
                >
                  <span>{INGREDIENT_COUNT} Bileşenin Tamamını Gör</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                {popularIngredients.map(({ ingredient, productCount }) => {
                  const riskMeta = getIngredientRiskBadge(ingredient.risk);
                  return (
                    <Link
                      key={ingredient.slug}
                      href={`/icerik/${ingredient.slug}`}
                      className="group flex min-w-0 flex-col justify-between rounded-2xl border border-hairline bg-surface p-5 shadow-[0_8px_24px_-14px_rgba(24,24,22,0.08)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-botanical/40 hover:shadow-[0_16px_36px_-14px_rgba(24,24,22,0.14)]"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
                            {ingredient.category}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${riskMeta.textClass}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${riskMeta.dotClass}`}
                            />
                            <span>{riskMeta.label}</span>
                          </span>
                        </div>

                        <h3 className="mt-3 font-sans text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-botanical">
                          {ingredient.trName}
                        </h3>
                        <p className="mt-0.5 truncate font-mono text-xs text-stone">
                          INCI: {ingredient.inci}
                        </p>

                        <p className="mt-2.5 text-xs leading-relaxed text-stone">
                          {ingredient.role}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-hairline/80 pt-3 font-mono text-[11px] text-stone">
                        <span>Komedo: {ingredient.comedogenic}/5</span>
                        <span className="inline-flex items-center gap-1 font-sans font-semibold text-botanical">
                          <span className="font-mono font-normal text-stone">
                            {productCount} üründe
                          </span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ============================================================== */}
          {/* 2B. KEŞİF BANTI 2: POPÜLER ÜRÜNLERİ TEK TIKLA İNCELE          */}
          {/* ============================================================== */}
          <section
            aria-label="Popüler ürünleri tek tıkla incele"
            className="bg-canvas py-14 sm:py-16"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-linen px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-botanical">
                    <FlaskConical className="h-3 w-3" aria-hidden="true" />
                    <span>Katalogdan Anında Çözümle</span>
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                    Popüler Ürünleri Tek Tıkla İncele
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone">
                    Bir ürüne tıkladığınızda gerçek INCI listesi seçili cilt
                    profilinize ve kara listenize göre anında analiz edilir.
                  </p>
                </div>

                <Link
                  href="/katalog"
                  className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-sm transition-colors hover:border-botanical/40 hover:text-botanical lg:min-h-0"
                >
                  <span>{PRODUCT_COUNT} Ürünlük Kataloğu Aç</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {popularProducts.map((product) => {
                  const { preview, remaining } = formatInciSnippet(
                    product.inci,
                    4
                  );
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleLoadProduct(product, true)}
                      className="group flex min-h-[44px] min-w-0 flex-col justify-between rounded-2xl border border-hairline bg-surface p-5 text-left shadow-[0_8px_24px_-14px_rgba(24,24,22,0.08)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-botanical/45 hover:shadow-[0_16px_36px_-14px_rgba(24,24,22,0.14)] sm:p-6"
                    >
                      <div className="w-full">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical">
                            {product.brand}
                          </span>
                          <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
                            {product.category}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-botanical sm:text-xl">
                          {product.name}
                        </h3>

                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-stone">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                          />
                          <span>{product.badge}</span>
                        </div>

                        <div className="mt-4 rounded-xl border border-hairline/75 bg-canvas px-3.5 py-2.5">
                          <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                            INCI Önizlemesi
                          </span>
                          <p className="mt-1 font-mono text-[11px] leading-relaxed text-stone">
                            {preview}
                            {remaining > 0 && (
                              <span className="ml-1.5 font-sans font-semibold text-terracotta-ink">
                                +{remaining} bileşen
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex w-full items-center justify-between border-t border-hairline/80 pt-3.5 text-xs font-semibold text-botanical">
                        <span className="underline-offset-4 group-hover:underline">
                          Etiketi Anında Analiz Et
                        </span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ============================================================== */}
          {/* 2C. KEŞİF BANTI 3: KEŞFETMEYE BAŞLAYIN (7 Araç & Rehber)      */}
          {/* ============================================================== */}
          <section
            aria-label="Safİçerik araçları ve rehberleri"
            className="border-y border-hairline bg-botanical-wash/45 py-14 sm:py-16"
          >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-botanical">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Tüm Platform Araçları</span>
                </span>
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Keşfetmeye Başlayın
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-stone">
                  Etiket çözümlemenin ötesinde; ürünleri kıyaslayın, aktif
                  rutin çakışmalarını test edin, muadil arayın ve banyo
                  rafınızdaki PAO sürelerini takip edin.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {discoveryTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className={`group flex min-w-0 flex-col justify-between rounded-2xl border border-hairline bg-surface p-5 shadow-[0_8px_24px_-14px_rgba(24,24,22,0.08)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-botanical/45 hover:shadow-[0_16px_36px_-14px_rgba(24,24,22,0.14)] sm:p-6 ${tool.spanClass}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            aria-hidden="true"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-botanical-wash text-botanical transition-colors group-hover:bg-botanical group-hover:text-surface"
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone">
                            {tool.badge}
                          </span>
                        </div>

                        <h3 className="mt-4 font-display text-xl font-semibold text-ink transition-colors group-hover:text-botanical">
                          {tool.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-stone sm:text-sm">
                          {tool.description}
                        </p>
                      </div>

                      <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-botanical">
                        <span className="underline-offset-4 group-hover:underline">
                          Aracı Aç
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      ) : (
        /* ============================================================== */
        /* 3. ANALİZ SONRASI EKRAN DURUMU (GENİŞ 1440px MONOGRAF STÜDYO) */
        /* ============================================================== */
        <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-10 xl:px-12">
          {/* Üst Analiz Durum Çubuğu: Formülü Düzenle & Yeni Analiz */}
          <section
            aria-label="Aktif analiz özeti ve hızlı kontroller"
            className="flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface px-5 py-4 shadow-[0_8px_24px_-14px_rgba(24,24,22,0.08)] sm:flex-row sm:items-center sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-botanical-wash text-botanical"
              >
                <FlaskConical className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-botanical">
                  Canlı Formül Analizi
                </span>
                <h1 className="truncate font-display text-xl font-semibold text-ink sm:text-2xl">
                  {activeSource?.title ?? "İçerik Analiz Sonucu"}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMobileEditor}
                aria-expanded={mobileEditorOpen}
                aria-controls="formula-editor-desk"
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors lg:hidden ${
                  mobileEditorOpen
                    ? "border-botanical bg-botanical text-surface"
                    : "border-hairline bg-canvas text-botanical hover:border-botanical/40 hover:bg-botanical-wash/60"
                }`}
              >
                {mobileEditorOpen ? (
                  <>
                    <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Düzenlemeyi Kapat</span>
                  </>
                ) : (
                  <>
                    <SlidersHorizontal
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Formülü Düzenle</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleFocusDesktopEditor}
                className="hidden items-center justify-center gap-1.5 rounded-xl border border-hairline bg-canvas px-3.5 py-2 text-xs font-semibold text-botanical transition-colors hover:border-botanical/40 hover:bg-botanical-wash/60 lg:inline-flex"
              >
                <PencilLine
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Formülü Düzenle</span>
              </button>

              <button
                type="button"
                onClick={handleNewAnalysis}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-botanical px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-botanical-deep lg:min-h-0 lg:min-w-0"
              >
                <RotateCcw
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Yeni Analiz</span>
              </button>
            </div>
          </section>

          {/* 12 Sütunlu Analiz Sonrası Çalışma Alanı (Sol 4 Düzenleme Kartı / Sağ 8 Monograf Rapor) */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
            <section
              id="formula-editor-desk"
              aria-label="Formül düzenleme masası"
              className={`min-w-0 lg:col-span-4 lg:sticky lg:top-24 ${
                mobileEditorOpen ? "block" : "hidden lg:block"
              }`}
            >
              {renderAnalyzerCard(true)}
            </section>

            <div
              ref={reportAnchorRef}
              id="analiz-raporu"
              className="min-w-0 scroll-mt-20 lg:col-span-8"
            >
              {/* Canlı WebGL 3D Ambalaj Sahnesi (15 Form & Kategori Renk Tonlaması) */}
              <div className="mb-6 rounded-2xl border border-hairline bg-surface p-4 shadow-[0_12px_32px_-16px_rgba(24,24,22,0.09)] sm:p-5">
                <LabHeroIllustration
                  mode="analysis"
                  result={analysisResult}
                  categorySlug={activeSource?.categorySlug}
                  categoryLabel={activeSource?.categoryLabel}
                  productName={activeSource?.title}
                />
              </div>

              <div className="lg:rounded-2xl lg:border lg:border-hairline lg:bg-surface lg:p-7 lg:shadow-[0_14px_38px_-16px_rgba(24,24,22,0.09)] xl:p-8">
                <ReportCard
                  key={
                    activeSource?.productSlug ??
                    activeSource?.exampleId ??
                    analyzedInci.slice(0, 60)
                  }
                  result={analysisResult}
                  sourceTitle={activeSource?.title ?? null}
                  optionalIngredients={parsedAnalysis?.optionalIngredients}
                />
              </div>

              <CleanAlternatives
                currentScore={analysisResult.score}
                isScoreReliable={analysisResult.isReliable}
                profile={profile}
                categorySlug={activeSource?.categorySlug}
                excludeSlug={activeSource?.productSlug}
                blacklist={blacklist}
                onSelectProduct={(prod) => handleLoadProduct(prod, true)}
              />
            </div>
          </div>

          {/* Analiz Sonrası Hızlı Keşif Kısayolları */}
          <section
            aria-label="Diğer Safİçerik araçları"
            className="mt-14 border-t border-hairline pt-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-ink">
                Diğer Formül Araçlarına Geç
              </h2>
              <button
                type="button"
                onClick={handleNewAnalysis}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-botanical underline-offset-4 hover:underline lg:min-h-0"
              >
                <span>Ana Keşif Ekranına Dön</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {discoveryTools.slice(0, 4).map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={`post-${tool.href}`}
                    href={tool.href}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-surface px-4 py-3.5 shadow-[0_6px_18px_-12px_rgba(24,24,22,0.08)] transition-colors hover:border-botanical/40"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-botanical-wash text-botanical"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-ink group-hover:text-botanical">
                          {tool.title}
                        </div>
                        <div className="truncate font-mono text-[11px] text-stone">
                          {tool.badge}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-botanical"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
