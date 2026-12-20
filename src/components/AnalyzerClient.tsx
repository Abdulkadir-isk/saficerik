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
  Loader2,
  Package,
  PencilLine,
  RotateCcw,
  ScanLine,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import BlacklistManager from "@/components/BlacklistManager";
import CleanAlternatives from "@/components/CleanAlternatives";
import LabHeroIllustration from "@/components/LabHeroIllustration";
import OcrTabPanel from "@/components/OcrTabPanel";
import ProfileBar from "@/components/ProfileBar";
import ReportCard from "@/components/ReportCard";
import Card, { cardClassName } from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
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
import { scoreIngredients } from "@/lib/scorer";
import {
  DEFAULT_USER_PREFERENCES,
  getStoredBlacklist,
  getStoredPreferences,
  subscribeBlacklist,
  subscribePreferences,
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

  const [pasteOpen, setPasteOpen] = useState<boolean>(false);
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
  const [profile, setProfile] = useState<SkinProfile>(
    DEFAULT_USER_PREFERENCES.profile
  );
  const [fragranceFree, setFragranceFree] = useState<boolean>(
    DEFAULT_USER_PREFERENCES.fragranceFree
  );
  const [inciInfoOpen, setInciInfoOpen] = useState<boolean>(false);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);
  const [inputError, setInputError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [pendingOcrFileName, setPendingOcrFileName] = useState<string | null>(
    null
  );
  const [mobileEditorOpen, setMobileEditorOpen] = useState<boolean>(false);

  const lastSyncedProductParamRef = useRef<string | null>(productParam);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pasteSectionRef = useRef<HTMLDivElement | null>(null);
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
    onBeforeStart: () => {
      setInputError(null);
      setSearchError(null);
    },
    onExtracted: (cleanedText, fileName) => {
      // Fotoğraf sonrası metin onayı akışı: okunan INCI metnini düzenlenebilir alana yerleştir
      setInciInput(cleanedText);
      setPendingOcrFileName(fileName);
      setPasteOpen(true);
      setInputError(null);
      setSearchError(null);
      setNotFoundSlug(null);
      setMobileEditorOpen(true);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;
          pasteSectionRef.current?.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "nearest",
          });
          textareaRef.current?.focus();
        });
      });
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
    setSearchError(null);
    setPendingOcrFileName(null);
    clearOcrError();
    setMobileEditorOpen(false);

    if (resolved.inci) {
      scrollToRef(reportAnchorRef, true);
    }
  }, [productParam, scrollToRef, clearOcrError]);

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = productQuery.trim();
    if (!trimmed) {
      setSearchError(
        "Analiz başlatmak için bir ürün adı, marka veya INCI bileşeni yazın."
      );
      searchInputRef.current?.focus();
      return;
    }

    if (liveSearchMatches.length > 0) {
      setSearchError(null);
      handleLoadProduct(liveSearchMatches[0], true);
      return;
    }

    // Katalogda doğrudan ürün eşleşmesi yoksa girilen metin geçerli bir INCI listesi mi kontrol et
    const previewScore = scoreIngredients(trimmed, {
      profile,
      fragranceFree,
      blacklist,
    });
    if (
      previewScore.counts.total > 0 &&
      (trimmed.includes(",") || previewScore.counts.matched > 0)
    ) {
      clearOcrError();
      setInputError(null);
      setSearchError(null);
      setNotFoundSlug(null);
      setPendingOcrFileName(null);
      setProductQuery("");
      setInciInput(trimmed);
      setAnalyzedInci(trimmed);
      setMobileEditorOpen(false);
      setActiveSource({
        title: "Özel Etiket Metni",
        categoryLabel: "Özel Formül",
      });
      scrollToRef(pageTopRef, false);
      return;
    }

    setSearchError(
      `“${trimmed}” için katalogda ürün veya sözlükte INCI eşleşmesi bulunamadı. Etiketi okutabilir veya INCI Yapıştır alanını kullanabilirsiniz.`
    );
  };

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
    setSearchError(null);
    setNotFoundSlug(null);
    setAnalyzedInci(trimmed);
    setMobileEditorOpen(false);
    if (pendingOcrFileName) {
      setActiveSource({
        title: `Fotoğraftan Okunan Etiket (${pendingOcrFileName})`,
        categoryLabel: "Etiket OCR",
      });
      setPendingOcrFileName(null);
    } else if (!activeSource) {
      setActiveSource({
        title: "Özel Etiket Metni",
        categoryLabel: "Özel Formül",
      });
    }
    scrollToRef(pageTopRef, false);
  };

  const handleClearText = () => {
    setInciInput("");
    setPendingOcrFileName(null);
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
    setSearchError(null);
    setPendingOcrFileName(null);
    clearOcrError();
    setMobileEditorOpen(false);
    setPasteOpen(false);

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
        setPasteOpen(true);
        requestAnimationFrame(() => {
          textareaRef.current?.focus();
        });
      }
      return next;
    });
  };

  const handleFocusDesktopEditor = () => {
    setPasteOpen(true);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleOpenPastePanel = () => {
    setPasteOpen(true);
    setSearchError(null);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleSelectPastePreset = (preset: PastePreset) => {
    clearOcrError();
    setInputError(null);
    setSearchError(null);
    setPendingOcrFileName(null);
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
    setSearchError(null);
    setPendingOcrFileName(null);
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
      label: "Monograf",
      icon: FlaskConical,
      accentClass: "bg-brand-wash text-brand",
    },
    {
      value: PRODUCT_COUNT,
      label: "Katalog Ürünü",
      icon: Package,
      accentClass: "bg-brand-wash text-brand",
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

  const renderAnalyzerCard = (compact: boolean) => (
    <Card className={compact ? "p-4 sm:p-5" : "p-4 sm:p-5 lg:p-6"}>
      <div className="space-y-3.5">
        {/* MOBİL (≤640px, analiz öncesi): Tam genişlik birincil "Etiketi Tara (Kamera)" düğmesi (min-h 48px) */}
        {!compact && (
          <div className="sm:hidden">
            <button
              type="button"
              disabled={ocrRunning}
              data-testid="mobile-camera-cta"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-surface shadow-brand-cta transition-colors hover:bg-brand-deep disabled:cursor-wait disabled:opacity-60"
            >
              {ocrRunning ? (
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {ocrRunning
                  ? `Etiket Okunuyor... %${ocrProgress}`
                  : "Etiketi Tara (Kamera)"}
              </span>
            </button>
          </div>
        )}

        {/* 1. ARAMA (Ürün, marka veya INCI) — Enter ile anında analiz */}
        <div>
          <form onSubmit={handleSearchSubmit} noValidate>
            <label htmlFor="product-search-input" className="sr-only">
              Ürün, marka veya INCI ara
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
                disabled={ocrRunning}
                onChange={(e) => {
                  setProductQuery(e.target.value);
                  if (searchError) setSearchError(null);
                }}
                aria-invalid={Boolean(searchError)}
                aria-describedby={
                  searchError ? "product-search-error" : undefined
                }
                placeholder="Ürün, marka veya INCI ara — örn. CeraVe, Cicaplast, Niacinamide..."
                className="min-h-[48px] w-full rounded-xl border border-field bg-canvas py-3 pl-10 pr-10 text-sm text-ink placeholder:text-stone transition-colors focus:border-brand focus:bg-surface disabled:opacity-60"
              />
              {productQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setProductQuery("");
                    setSearchError(null);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Aramayı temizle"
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-stone transition-colors hover:bg-linen hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          {searchError && (
            <p
              id="product-search-error"
              role="alert"
              className="mt-2 border-l-2 border-caution py-0.5 pl-3 text-xs font-medium leading-relaxed text-caution"
            >
              {searchError}
            </p>
          )}

          {/* Canlı Arama Sonuç Listesi */}
          {productQuery.trim().length > 0 && (
            <div className="mt-2.5">
              {liveSearchMatches.length > 0 ? (
                <div className="overflow-hidden rounded-xl bg-linen/75">
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center justify-between border-b border-hairline/80 px-3.5 py-2 text-[11px] font-medium text-stone"
                  >
                    <span>{liveSearchMatches.length} ürün eşleşti</span>
                    <span className="font-mono">
                      Seç veya Enter ile analiz et
                    </span>
                  </div>
                  <ul className="max-h-64 divide-y divide-hairline/80 overflow-y-auto">
                    {liveSearchMatches.slice(0, 8).map((product) => (
                      <li key={product.id}>
                        <button
                          type="button"
                          onClick={() => handleLoadProduct(product, true)}
                          className="group flex min-h-[44px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-brand-wash/55"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-brand">
                                {product.brand}
                              </span>
                              <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-stone">
                                {product.category}
                              </span>
                            </div>
                            <div className="mt-0.5 truncate text-xs font-semibold text-ink group-hover:text-brand sm:text-sm">
                              {product.name}
                            </div>
                          </div>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {liveSearchMatches.length > 8 && (
                    <div className="border-t border-hairline/80 px-3.5 py-2 text-right">
                      <Link
                        href="/katalog"
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        Tüm katalogda görüntüle ({liveSearchMatches.length}) →
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-linen p-3.5 text-xs leading-relaxed text-stone">
                  <p className="font-semibold text-ink">
                    &ldquo;{productQuery.trim()}&rdquo; için katalogda eşleşme
                    bulunamadı.
                  </p>
                  <p className="mt-1">
                    Ürünün arka etiketini fotoğraf çekerek okutabilir veya INCI
                    listesini doğrudan yapıştırabilirsiniz.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-surface px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-wash lg:min-h-0"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Fotoğraf Çek</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Galeriden Seç</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenPastePanel}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0"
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
            <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              <span className="mr-0.5 shrink-0 text-xs font-medium text-stone">
                Popüler:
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
                    className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-1 ${
                      isSelected
                        ? "bg-brand-wash font-semibold text-brand"
                        : "bg-linen font-medium text-ink hover:bg-brand-wash hover:text-brand"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. PROFILEBAR (Tek Satır, Hydration-Güvenli) */}
        <ProfileBar variant="inline" />

        {/* 3. ETİKETİ TARA ŞERİDİ ("Fotoğraf Çek" + "Galeriden Seç") */}
        <OcrTabPanel
          ocrRunning={ocrRunning}
          ocrProgress={ocrProgress}
          ocrStatusText={ocrStatusText}
          ocrError={ocrError}
          cameraInputRef={cameraInputRef}
          galleryInputRef={galleryInputRef}
          compact={compact}
        />

        {/* 4. INCI YAPIŞTIR (İkincil Açılır Alan + Fotoğraf Sonrası Metin Onayı) */}
        <div ref={pasteSectionRef}>
          <button
            type="button"
            onClick={() => {
              setPasteOpen((prev) => {
                const next = !prev;
                if (next) {
                  requestAnimationFrame(() => {
                    textareaRef.current?.focus();
                  });
                }
                return next;
              });
            }}
            aria-expanded={pasteOpen}
            aria-controls="inci-paste-panel"
            className="group flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-linen/70 px-3.5 py-2.5 text-left transition-colors hover:bg-linen"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-stone transition-colors group-hover:text-brand"
              />
              <div className="min-w-0">
                <span className="text-xs font-semibold text-ink group-hover:text-brand sm:text-[13px]">
                  {pendingOcrFileName
                    ? "Okunan Etiket Metnini Onayla"
                    : "INCI Yapıştır"}
                </span>
                <span className="ml-2 hidden text-[11px] text-stone sm:inline">
                  {pendingOcrFileName
                    ? pendingOcrFileName
                    : "İçindekiler listesini kopyalayıp yapıştır"}
                </span>
              </div>
            </div>

            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 text-stone transition-transform duration-150 ${
                pasteOpen ? "rotate-180 text-ink" : ""
              }`}
            />
          </button>

          {pasteOpen && (
            <div id="inci-paste-panel" className="mt-2.5">
              <form onSubmit={handleAnalyzeSubmit} noValidate>
                {pendingOcrFileName && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mb-2.5 rounded-xl bg-brand-wash px-3.5 py-2.5 text-xs leading-relaxed text-brand"
                  >
                    <strong className="font-semibold">
                      Etiket fotoğrafı okundu ({pendingOcrFileName}).
                    </strong>{" "}
                    Metni kontrol edip gerekirse düzelttikten sonra{" "}
                    <strong className="font-semibold">Analiz Et</strong>{" "}
                    düğmesine basın.
                  </div>
                )}

                <label htmlFor="inci-textarea" className="sr-only">
                  İçindekiler (INCI) metni
                </label>

                <textarea
                  id="inci-textarea"
                  ref={textareaRef}
                  rows={compact ? 4 : 4}
                  value={inciInput}
                  onChange={(e) => handleTextareaChange(e.target.value)}
                  aria-invalid={Boolean(inputError)}
                  aria-describedby={
                    inputError ? "inci-textarea-error" : "inci-textarea-hint"
                  }
                  placeholder="Ürün arkasındaki İçindekiler (INCI) listesini buraya yapıştırın — örn: Aqua, Glycerin, Niacinamide, Panthenol, Phenoxyethanol..."
                  className="w-full resize-y rounded-xl border border-field bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink placeholder:text-stone transition-colors focus:border-brand focus:bg-surface sm:text-[13px]"
                />

                {inputError ? (
                  <p
                    id="inci-textarea-error"
                    role="alert"
                    className="mt-2 border-l-2 border-caution py-0.5 pl-3 text-xs font-medium leading-relaxed text-caution"
                  >
                    {inputError}
                  </p>
                ) : hasUnsavedEdit ? (
                  <p
                    id="inci-textarea-hint"
                    role="status"
                    className="mt-2 text-xs font-medium leading-relaxed text-brand"
                  >
                    Etiket metni değişti — yeni skoru hesaplamak için{" "}
                    <strong>Analiz Et</strong> düğmesine basın.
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
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="mr-0.5 text-xs font-medium text-stone">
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
                        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3 py-1.5 text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:px-2.5 lg:py-1 ${
                          isSelected
                            ? "bg-brand-wash font-semibold text-brand"
                            : "bg-linen font-medium text-ink hover:bg-brand-wash hover:text-brand"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Birincil "Analiz Et →" CTA (yalnızca yapıştırma ve fotoğraf sonrası metin onayı akışında) */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={ocrRunning}
                    className={`group inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-surface shadow-brand-cta transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-45 ${
                      compact
                        ? "flex-1"
                        : "flex-1 sm:flex-initial sm:min-w-[200px]"
                    }`}
                  >
                    <span>Analiz Et</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>

                  {inciInput.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearText}
                      className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-linen px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand"
                    >
                      Metni Temizle
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>

        {/* 5. KİŞİSEL KARA LİSTE */}
        <BlacklistManager
          embedded
          surface="white"
          onChange={handleBlacklistChange}
        />

        {/* GÜVEN SATIRI (Tarayıcıda canlı OCR ağ doğrulaması sonrası) */}
        <p
          data-testid="hero-trust-line"
          className="flex items-center gap-2 border-t border-hairline pt-3 text-xs font-medium text-stone"
        >
          <ShieldCheck
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-brand"
          />
          <span>Üyeliksiz · Reklamsız · Fotoğrafın cihazından çıkmaz</span>
        </p>
      </div>
    </Card>
  );

  return (
    <div ref={pageTopRef} className="scroll-mt-20">
      {/* Tekil gizli OCR dosya girişleri (Kamera capture + Galeri) */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoSelect}
        className="hidden"
        aria-label="Kameradan etiket fotoğrafı çek"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoSelect}
        className="hidden"
        aria-label="Galeriden etiket fotoğrafı seç"
      />

      {!hasResult ? (
        <>
          {/* ============================================================== */}
          {/* 1. GENİŞ 2 KOLONLU HERO KOMPOZİSYONU (ANALİZ ÖNCESİ, 1440px)  */}
          {/* ============================================================== */}
          <section
            aria-label="Safİçerik etiket analizi laboratuvarı"
            className="bg-gradient-to-b from-linen/65 via-canvas to-canvas"
          >
            <PageContainer className="pb-12 pt-4 sm:pb-14 sm:pt-6">
              {notFoundSlug && (
                <div
                  role="status"
                  className="mb-5 rounded-xl border border-caution/25 bg-caution-wash/60 px-4 py-3 text-xs leading-relaxed text-ink"
                >
                  Aradığınız ürün bağlantısı (
                  <code className="font-mono font-semibold text-ink">
                    {notFoundSlug}
                  </code>
                  ) katalogda bulunamadı. Aşağıdan başka bir ürün arayabilir,
                  etiket okutabilir veya INCI listesini yapıştırabilirsiniz.
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
                {/* SOL KOLON (7/12): Başlık + Eylem Odaklı Araç Kartı */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="hidden items-center gap-2 rounded-full border border-brand/15 bg-brand-wash px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand sm:inline-flex">
                    <FlaskConical
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>TÜRKÇE INCI LABORATUVARI</span>
                  </div>

                  <h1 className="font-display text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:mt-3 sm:text-4xl lg:text-[40px] lg:leading-[1.08] xl:text-[44px]">
                    Cildinizin{" "}
                    <span className="text-brand">dilinden anlayan</span>{" "}
                    içerik analizi.
                  </h1>

                  <p className="mt-2 max-w-2xl text-xs leading-relaxed text-stone sm:mt-2.5 sm:text-sm">
                    Kozmetik ürünlerin arkasındaki teknik INCI listelerini kendi
                    cilt profilinize göre sade Türkçeyle çözümleyin; gözenek
                    tıkama, parfüm ve hamilelik hassasiyetlerini şeffafça görün.{" "}
                    <button
                      type="button"
                      onClick={() => setInciInfoOpen((prev) => !prev)}
                      aria-expanded={inciInfoOpen}
                      aria-controls="inci-nedir-panel"
                      className="-my-2.5 inline-flex min-h-[44px] min-w-[44px] items-center gap-1 py-2.5 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:my-0 lg:min-h-0 lg:min-w-0 lg:py-0"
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
                    <Card
                      id="inci-nedir-panel"
                      className="mt-3 p-4 text-xs leading-relaxed text-stone sm:text-sm"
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
                          <strong className="font-sans text-brand">
                            Su
                          </strong>
                        </span>
                        <span className="rounded-full bg-linen px-3 py-1 text-ink">
                          Tocopherol ={" "}
                          <strong className="font-sans text-brand">
                            E Vitamini
                          </strong>
                        </span>
                        <span className="rounded-full bg-linen px-3 py-1 text-ink">
                          Butyrospermum Parkii Butter ={" "}
                          <strong className="font-sans text-brand">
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
                    </Card>
                  )}

                  {/* Eylem Odaklı Araç Kartı */}
                  <div className="mt-3.5 sm:mt-4">{renderAnalyzerCard(false)}</div>
                </div>

                {/* SAĞ KOLON (5/12): 3D Ambalaj Vitrini + "Nasıl Çalışır?" + Canlı İstatistikler */}
                <div className="min-w-0 space-y-4 lg:col-span-5">
                  {/* 1. Etkileşimli 3D Ambalaj Sahnesi (Vitrin Modu) */}
                  <Card className="p-3 sm:p-3.5">
                    <LabHeroIllustration mode="showcase" />
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-hairline/80 px-1 pt-2 text-[11px] text-stone">
                      <span className="font-semibold text-ink">
                        Etkileşimli 3D Ambalaj Vitrini
                      </span>
                      <span className="font-mono">
                        Monograf için etken kartına tıkla
                      </span>
                    </div>
                  </Card>

                  {/* 2. Numaralı 4 Adımlı "Nasıl Çalışır?" Görsel Yol Haritası */}
                  <Card className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2
                        data-testid="how-it-works-heading"
                        className="font-display text-lg font-semibold text-ink sm:text-xl"
                      >
                        Nasıl Çalışır?
                      </h2>
                      <span
                        data-testid="how-it-works-badge"
                        className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone"
                      >
                        Üyeliksiz · Reklamsız
                      </span>
                    </div>

                    <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {HOW_IT_WORKS_STEPS.map((step) => (
                        <li
                          key={step.num}
                          className="rounded-xl bg-linen p-3"
                        >
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-terracotta-wash font-mono text-[11px] font-semibold text-terracotta-ink">
                              {step.num}
                            </span>
                            <span className="text-xs font-semibold text-ink">
                              {step.title}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-stone">
                            {step.description}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </Card>

                  {/* 3. Gerçek Verilerden Beslenen Canlı İstatistik Kartları */}
                  <div
                    aria-label="Safİçerik veritabanı istatistikleri"
                    className="grid grid-cols-2 gap-3"
                  >
                    {liveStats.map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <Card
                          key={stat.label}
                          className="flex items-center gap-3 px-3.5 py-3"
                        >
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stat.accentClass}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="font-mono text-xl font-semibold leading-none tabular-nums text-ink sm:text-2xl">
                              {stat.value}
                            </div>
                            <div className="mt-1 truncate text-xs font-medium text-stone">
                              {stat.label}
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>
            </PageContainer>
          </section>

          {/* ============================================================== */}
          {/* 2A. KEŞİF BANTI 1: POPÜLER BİLEŞENLER (Ham Keten Katmanı)     */}
          {/* ============================================================== */}
          <section
            aria-label="Popüler kozmetik bileşenleri"
            className="border-y border-hairline bg-linen/70 py-14 sm:py-16"
          >
            <PageContainer>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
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
                  className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-sm transition-colors hover:border-brand/40 hover:text-brand lg:min-h-0"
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
                      className={cardClassName({
                        interactive: true,
                        className:
                          "group flex min-w-0 flex-col justify-between p-5",
                      })}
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

                        <h3 className="mt-3 font-sans text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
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
                        <span className="inline-flex items-center gap-1 font-sans font-semibold text-brand">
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
            </PageContainer>
          </section>

          {/* ============================================================== */}
          {/* 2B. KEŞİF BANTI 2: POPÜLER ÜRÜNLERİ TEK TIKLA İNCELE          */}
          {/* ============================================================== */}
          <section
            aria-label="Popüler ürünleri tek tıkla incele"
            className="bg-canvas py-14 sm:py-16"
          >
            <PageContainer>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-linen px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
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
                  className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-sm transition-colors hover:border-brand/40 hover:text-brand lg:min-h-0"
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
                      className={cardClassName({
                        interactive: true,
                        className:
                          "group flex min-h-[44px] min-w-0 flex-col justify-between p-5 text-left sm:p-6",
                      })}
                    >
                      <div className="w-full">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                            {product.brand}
                          </span>
                          <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
                            {product.category}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-brand sm:text-xl">
                          {product.name}
                        </h3>

                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-stone">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                          />
                          <span>{product.badge}</span>
                        </div>

                        <div className="mt-4 rounded-xl bg-linen px-3.5 py-2.5">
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

                      <div className="mt-5 flex w-full items-center justify-between border-t border-hairline/80 pt-3.5 text-xs font-semibold text-brand">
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
            </PageContainer>
          </section>

          {/* ============================================================== */}
          {/* 2C. KEŞİF BANTI 3: KEŞFETMEYE BAŞLAYIN (7 Araç & Rehber)      */}
          {/* ============================================================== */}
          <section
            aria-label="Safİçerik araçları ve rehberleri"
            className="border-y border-hairline bg-brand-wash/45 py-14 sm:py-16"
          >
            <PageContainer>
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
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
                      className={cardClassName({
                        interactive: true,
                        className: `group flex min-w-0 flex-col justify-between p-5 sm:p-6 ${tool.spanClass}`,
                      })}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            aria-hidden="true"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand transition-colors group-hover:bg-brand group-hover:text-surface"
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone">
                            {tool.badge}
                          </span>
                        </div>

                        <h3 className="mt-4 font-display text-xl font-semibold text-ink transition-colors group-hover:text-brand">
                          {tool.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-stone sm:text-sm">
                          {tool.description}
                        </p>
                      </div>

                      <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-brand">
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
            </PageContainer>
          </section>
        </>
      ) : (
        /* ============================================================== */
        /* 3. ANALİZ SONRASI EKRAN DURUMU (MONOGRAF STÜDYO)               */
        /* ============================================================== */
        <PageContainer className="pb-10 pt-6 sm:pt-8">
          {/* Üst Analiz Durum Çubuğu: Formülü Düzenle & Yeni Analiz */}
          <Card
            as="section"
            aria-label="Aktif analiz özeti ve hızlı kontroller"
            className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand"
              >
                <FlaskConical className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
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
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors lg:hidden ${
                  mobileEditorOpen
                    ? "bg-brand text-surface"
                    : "bg-linen text-brand hover:bg-brand-wash"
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
                className="hidden items-center justify-center gap-1.5 rounded-xl bg-linen px-3.5 py-2 text-xs font-semibold text-brand transition-colors hover:bg-brand-wash lg:inline-flex"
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
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
              >
                <RotateCcw
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Yeni Analiz</span>
              </button>
            </div>
          </Card>

          {/* Mobil analiz sonrası canlı profil seçici (düzenleyici kapalıyken 1 dokunuşla erişim) */}
          {!mobileEditorOpen && (
            <div className="mt-4 lg:hidden">
              <ProfileBar variant="inline" />
            </div>
          )}

          {/* 12 Sütunlu Analiz Sonrası Çalışma Alanı (Sol 4 Düzenleme Kartı / Sağ 8 Monograf Rapor) */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
            <section
              id="formula-editor-desk"
              aria-label="Formül düzenleme masası"
              className={`min-w-0 lg:col-span-4 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] ${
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
              <Card className="mb-6 p-4 sm:p-5">
                <LabHeroIllustration
                  mode="analysis"
                  result={analysisResult}
                  categorySlug={activeSource?.categorySlug}
                  categoryLabel={activeSource?.categoryLabel}
                  productName={activeSource?.title}
                />
              </Card>

              <Card className="p-5 sm:p-7 xl:p-8">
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
              </Card>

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
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0"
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
                    className={cardClassName({
                      interactive: true,
                      className:
                        "group flex items-center justify-between gap-3 px-4 py-3.5",
                    })}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-ink group-hover:text-brand">
                          {tool.title}
                        </div>
                        <div className="truncate font-mono text-[11px] text-stone">
                          {tool.badge}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </section>
        </PageContainer>
      )}
    </div>
  );
}
