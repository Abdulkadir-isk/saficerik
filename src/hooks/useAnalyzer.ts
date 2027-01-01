"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useOcr } from "@/hooks/useOcr";
import {
  useBlacklist,
  useUserPreferences,
} from "@/hooks/useStoredCollection";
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
import type { BlacklistIngredientOption } from "@/lib/projections";
import { scoreIngredients } from "@/lib/scorer";
import type { Ingredient, PackagingSymbolId, Product } from "@/lib/types";

export const ALL_INGREDIENTS = getAllIngredients();
export const BLACKLIST_INGREDIENT_OPTIONS: BlacklistIngredientOption[] =
  ALL_INGREDIENTS.map((ing) => ({
    slug: ing.slug,
    trName: ing.trName,
    inci: ing.inci,
  }));
export const ALL_PRODUCTS = getAllProducts();
export const INGREDIENT_COUNT = ALL_INGREDIENTS.length;
export const PRODUCT_COUNT = ALL_PRODUCTS.length;
export const BRAND_COUNT = getAllBrands().length;
export const CLASH_COUNT = getClashRules().length;
export const SYMBOL_COUNT = getAllSymbols().length;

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

export interface PastePreset {
  id: string;
  label: string;
  title: string;
  categorySlug: string;
  categoryLabel: string;
  inci: string;
}

export const PASTE_PRESETS: PastePreset[] = [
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

export type HeroInputTab = "search" | "ocr" | "paste";

function resolveTabParam(tabParam: string | null): HeroInputTab {
  const normalized = tabParam?.trim().toLowerCase();
  if (normalized === "ocr") return "ocr";
  if (normalized === "paste") return "paste";
  return "search";
}

export interface ActiveSourceMeta {
  title: string;
  exampleId?: string;
  productSlug?: string;
  brandName?: string;
  brandSlug?: string;
  categorySlug?: string;
  categoryLabel?: string;
  symbols?: PackagingSymbolId[];
  sizes?: string[];
  sourceUrl?: string;
  sourceLabel?: string;
  verifiedAt?: string;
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
        brandName: found.brand,
        brandSlug: found.brandSlug,
        categorySlug: found.categorySlug,
        categoryLabel: found.category,
        symbols: found.symbols,
        sizes: found.sizes,
        sourceUrl: found.sourceUrl,
        sourceLabel: found.sourceLabel,
        verifiedAt: found.verifiedAt,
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

export interface AnalyzerUrlParams {
  productParam?: string | null;
  tabParam?: string | null;
}

export function useAnalyzer(urlParams?: AnalyzerUrlParams) {
  const router = useRouter();
  const productParam = urlParams?.productParam ?? null;
  const tabParam = urlParams?.tabParam ?? null;

  const { profile, fragranceFree } = useUserPreferences();
  const { blacklist, ready: blacklistReady } = useBlacklist();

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

  const initialTab = resolveTabParam(tabParam);
  const [activeInputTab, setActiveInputTab] =
    useState<HeroInputTab>(initialTab);
  const [pasteOpen, setPasteOpen] = useState<boolean>(initialTab === "paste");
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
  const [inciInfoOpen, setInciInfoOpen] = useState<boolean>(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [pendingOcrFileName, setPendingOcrFileName] = useState<string | null>(
    null
  );
  const [mobileEditorOpen, setMobileEditorOpen] = useState<boolean>(false);

  const lastSyncedProductParamRef = useRef<string | null>(productParam);
  const lastSyncedTabParamRef = useRef<string | null>(tabParam);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pasteSectionRef = useRef<HTMLDivElement | null>(null);
  const reportAnchorRef = useRef<HTMLDivElement | null>(null);
  const pageTopRef = useRef<HTMLDivElement | null>(null);

  const syncTabToUrl = useCallback(
    (nextTab: HeroInputTab) => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      const nextTabParamValue = nextTab === "search" ? null : nextTab;
      if (nextTabParamValue) {
        params.set("tab", nextTabParamValue);
      } else {
        params.delete("tab");
      }

      const nextQuery = params.toString();
      const nextUrl = nextQuery ? `/?${nextQuery}` : "/";
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      lastSyncedTabParamRef.current = nextTabParamValue;

      if (nextUrl !== currentUrl) {
        router.replace(nextUrl, { scroll: false });
      }
    },
    [router]
  );

  const handleSelectInputTab = useCallback(
    (nextTab: HeroInputTab) => {
      setActiveInputTab(nextTab);
      if (nextTab === "paste") {
        setPasteOpen(true);
      }
      syncTabToUrl(nextTab);
    },
    [syncTabToUrl]
  );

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
      handleSelectInputTab("ocr");
      setInputError(null);
      setSearchError(null);
    },
    onExtracted: (cleanedText, fileName) => {
      // Fotoğraf sonrası metin onayı akışı: okunan INCI metnini düzenlenebilir alana yerleştir
      setInciInput(cleanedText);
      setPendingOcrFileName(fileName);
      handleSelectInputTab("paste");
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

  // URL ?tab=search|ocr|paste değiştiğinde giriş sekmesini senkronize et
  useEffect(() => {
    if (tabParam === lastSyncedTabParamRef.current) return;
    lastSyncedTabParamRef.current = tabParam;

    const resolvedTab = resolveTabParam(tabParam);
    setActiveInputTab(resolvedTab);
    if (resolvedTab === "paste") {
      setPasteOpen(true);
    }
  }, [tabParam]);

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

  const handleLoadProduct = useCallback(
    (product: Product, shouldScroll = true) => {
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
        brandName: product.brand,
        brandSlug: product.brandSlug,
        categorySlug: product.categorySlug,
        categoryLabel: product.category,
        symbols: product.symbols,
        sizes: product.sizes,
        sourceUrl: product.sourceUrl,
        sourceLabel: product.sourceLabel,
        verifiedAt: product.verifiedAt,
      });

      if (shouldScroll) {
        scrollToRef(pageTopRef, false);
      }
    },
    [clearOcrError, scrollToRef]
  );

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
    const parsedPreview = parseInci(trimmed);
    if (
      parsedPreview.length > 0 &&
      (trimmed.includes(",") || parsedPreview.some((item) => item.matched))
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

    if (parseInci(trimmed, []).length === 0) {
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
    setActiveInputTab("search");
    setPasteOpen(false);

    if (productParam || tabParam) {
      lastSyncedProductParamRef.current = null;
      lastSyncedTabParamRef.current = null;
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
        handleSelectInputTab("paste");
        requestAnimationFrame(() => {
          textareaRef.current?.focus();
        });
      }
      return next;
    });
  };

  const handleFocusDesktopEditor = () => {
    handleSelectInputTab("paste");
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleOpenPastePanel = () => {
    handleSelectInputTab("paste");
    setSearchError(null);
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
  };

  const handleTogglePasteOpen = () => {
    setPasteOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          textareaRef.current?.focus();
        });
      }
      return next;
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

  return {
    profile,
    blacklist,
    blacklistReady,
    quickSearchProducts,
    popularIngredients,
    popularProducts,
    activeInputTab,
    setActiveInputTab: handleSelectInputTab,
    pasteOpen,
    productQuery,
    setProductQuery,
    inciInput,
    analyzedInci,
    activeSource,
    notFoundSlug,
    inciInfoOpen,
    setInciInfoOpen,
    inputError,
    searchError,
    setSearchError,
    pendingOcrFileName,
    mobileEditorOpen,
    liveSearchMatches,
    parsedAnalysis,
    analysisResult,
    hasResult,
    hasUnsavedEdit,
    ocrRunning,
    ocrProgress,
    ocrStatusText,
    ocrError,
    cameraInputRef,
    galleryInputRef,
    searchInputRef,
    textareaRef,
    pasteSectionRef,
    reportAnchorRef,
    pageTopRef,
    handlePhotoSelect,
    handleLoadProduct,
    handleSearchSubmit,
    handleAnalyzeSubmit,
    handleClearText,
    handleNewAnalysis,
    handleToggleMobileEditor,
    handleFocusDesktopEditor,
    handleOpenPastePanel,
    handleTogglePasteOpen,
    handleSelectPastePreset,
    handleTextareaChange,
  };
}
