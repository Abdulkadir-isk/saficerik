"use client";

import { handleRovingKeyDown } from "@/lib/roving";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import BlacklistManager from "@/components/BlacklistManager";
import SymbolIcon from "@/components/SymbolIcon";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import { normalizeInciKey, parseInci } from "@/lib/parser";
import { getScoreTone } from "@/lib/scoreTone";
import { scoreIngredients } from "@/lib/scorer";
import {
  DEFAULT_USER_PREFERENCES,
  getStoredBlacklist,
  getStoredPreferences,
  getStoredShelf,
  saveStoredShelf,
  subscribeBlacklist,
  subscribePreferences,
  subscribeShelf,
} from "@/lib/storage";
import {
  SKIN_PROFILE_LABELS,
  type BlacklistEntry,
  type Ingredient,
  type PaoMonths,
  type Product,
  type ScoreResult,
  type ShelfProductEntry,
  type SkinProfile,
} from "@/lib/types";

const PAO_OPTIONS: PaoMonths[] = [3, 6, 12, 18, 24];

const SHELF_CATEGORIES = [
  "Nemlendirici",
  "Serum",
  "Güneş Kremi",
  "Yüz Temizleme",
  "Tonik",
  "Göz Bakımı",
  "Makyaj",
  "Şampuan & Hijyen",
];

function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addMonths(baseDate: Date, months: number): Date {
  const next = new Date(baseDate.getTime());
  next.setMonth(next.getMonth() + months);
  return next;
}

function shiftDaysFromToday(daysOffset: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  return toLocalDateInputValue(d);
}

type ShelfStatus = "fresh" | "warning" | "critical" | "expired";

interface ComputedShelfStatus {
  status: ShelfStatus;
  daysRemaining: number;
  remainingPercent: number;
  countdownLabel: string;
  expiryFormatted: string;
}

function computeShelfStatus(entry: ShelfProductEntry): ComputedShelfStatus {
  const safePao = Math.max(1, Number(entry.paoMonths) || 12);
  const opened = new Date(`${entry.openedAt}T12:00:00`);
  const safeOpened = Number.isNaN(opened.getTime()) ? new Date() : opened;
  const expiry = addMonths(safeOpened, safePao);

  const now = new Date();
  now.setHours(12, 0, 0, 0);

  const msPerDay = 1000 * 60 * 60 * 24;
  const rawTotalDays = Math.round(
    (expiry.getTime() - safeOpened.getTime()) / msPerDay
  );
  const totalDays =
    Number.isFinite(rawTotalDays) && rawTotalDays > 0 ? rawTotalDays : 30;
  const rawRemaining = Math.round(
    (expiry.getTime() - now.getTime()) / msPerDay
  );
  const daysRemaining = Number.isFinite(rawRemaining) ? rawRemaining : 0;

  const rawRemainingPct =
    daysRemaining <= 0 ? 0 : (daysRemaining / totalDays) * 100;
  const remainingPercent =
    daysRemaining <= 0
      ? 0
      : Math.max(1, Math.min(100, Math.round(rawRemainingPct)));

  let status: ShelfStatus = "fresh";
  if (daysRemaining < 0) {
    status = "expired";
  } else if (daysRemaining === 0 || rawRemainingPct < 15) {
    status = "critical";
  } else if (rawRemainingPct <= 40) {
    status = "warning";
  }

  let countdownLabel = "";
  if (daysRemaining < 0) {
    countdownLabel = `Süresi ${Math.abs(daysRemaining)} gün önce doldu`;
  } else if (daysRemaining === 0) {
    countdownLabel = "Kullanım süresi bugün doluyor";
  } else if (daysRemaining < 30) {
    countdownLabel = `${daysRemaining} gün kaldı`;
  } else {
    const months = Math.floor(daysRemaining / 30);
    const remDays = daysRemaining % 30;
    countdownLabel =
      remDays > 0
        ? `${months} ay ${remDays} gün kaldı (${daysRemaining} gün)`
        : `${months} ay kaldı (${daysRemaining} gün)`;
  }

  const expiryFormatted = expiry.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return {
    status,
    daysRemaining,
    remainingPercent,
    countdownLabel,
    expiryFormatted,
  };
}

function getStatusUiMeta(status: ShelfStatus, daysRemaining: number) {
  if (status === "expired") {
    return {
      badgeLabel: "Süresi Doldu",
      pillClass: "bg-risk-wash text-risk",
      dotClass: "bg-risk",
      trackClass: "bg-risk-wash ring-1 ring-inset ring-risk/20",
      barClass: "bg-risk",
      countdownClass: "text-risk",
    };
  }
  if (status === "critical") {
    return {
      badgeLabel: daysRemaining === 0 ? "Bugün Doluyor" : "Kritik",
      pillClass: "bg-risk-wash text-risk",
      dotClass: "bg-risk",
      trackClass: "bg-risk-wash",
      barClass: "bg-risk",
      countdownClass: "text-risk",
    };
  }
  if (status === "warning") {
    return {
      badgeLabel: "Yaklaşıyor",
      pillClass: "bg-caution-wash text-caution",
      dotClass: "bg-caution",
      trackClass: "bg-linen",
      barClass: "bg-caution",
      countdownClass: "text-caution",
    };
  }
  return {
    badgeLabel: "Güvenli",
    pillClass: "bg-safe-wash text-safe",
    dotClass: "bg-safe",
    trackClass: "bg-linen",
    barClass: "bg-safe",
    countdownClass: "text-safe",
  };
}

interface ShelfTrackerClientProps {
  catalogProducts: Product[];
  ingredients: Ingredient[];
}

export default function ShelfTrackerClient({
  catalogProducts,
  ingredients,
}: ShelfTrackerClientProps) {
  const [shelfItems, setShelfItems] = useState<ShelfProductEntry[]>([]);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [profile, setProfile] = useState<SkinProfile>(
    DEFAULT_USER_PREFERENCES.profile
  );
  const [fragranceFree, setFragranceFree] = useState<boolean>(
    DEFAULT_USER_PREFERENCES.fragranceFree
  );
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);

  const [selectedCatalogSlug, setSelectedCatalogSlug] = useState<string>("");
  const [productName, setProductName] = useState<string>("");
  const [brandName, setBrandName] = useState<string>("");
  const [category, setCategory] = useState<string>("Nemlendirici");
  const [openedAt, setOpenedAt] = useState<string>("");
  const [todayValue, setTodayValue] = useState<string>("");
  const [paoMonths, setPaoMonths] = useState<PaoMonths>(12);
  const [removedBackup, setRemovedBackup] = useState<ShelfProductEntry | null>(
    null
  );

  useEffect(() => {
    const today = toLocalDateInputValue(new Date());
    setTodayValue(today);
    setOpenedAt(today);
    const syncShelf = () => {
      setShelfItems(getStoredShelf());
    };
    const syncPrefs = () => {
      const prefs = getStoredPreferences();
      setProfile(prefs.profile);
      setFragranceFree(prefs.fragranceFree);
    };
    const syncBlacklist = () => {
      setBlacklist(getStoredBlacklist());
    };

    syncShelf();
    syncPrefs();
    syncBlacklist();
    setHydrated(true);

    const unsubShelf = subscribeShelf(syncShelf);
    const unsubPrefs = subscribePreferences(syncPrefs);
    const unsubBlacklist = subscribeBlacklist(syncBlacklist);

    return () => {
      unsubShelf();
      unsubPrefs();
      unsubBlacklist();
    };
  }, []);

  const cosmeticCatalog = useMemo(
    () => catalogProducts.filter((p) => p.scope !== "temizlik"),
    [catalogProducts]
  );

  const handleCatalogQuickSelect = (slug: string) => {
    setSelectedCatalogSlug(slug);
    if (!slug) return;

    const found = cosmeticCatalog.find((p) => p.slug === slug);
    if (!found) return;

    setProductName(found.name);
    setBrandName(found.brand);
    setCategory(found.category);

    if (found.symbols?.includes("pao-6m")) {
      setPaoMonths(6);
    } else if (found.symbols?.includes("pao-12m")) {
      setPaoMonths(12);
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = productName.trim();
    if (!cleanName || !openedAt) return;

    const newEntry: ShelfProductEntry = {
      id: `shelf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      brand: brandName.trim() || undefined,
      category,
      productSlug: selectedCatalogSlug || undefined,
      openedAt,
      paoMonths,
      createdAt: Date.now(),
    };

    const next = [newEntry, ...shelfItems];
    setShelfItems(next);
    saveStoredShelf(next);
    setRemovedBackup(null);

    setSelectedCatalogSlug("");
    setProductName("");
    setBrandName("");
  };

  const handleDeleteItem = (id: string) => {
    const target = shelfItems.find((item) => item.id === id) ?? null;
    const next = shelfItems.filter((item) => item.id !== id);
    setRemovedBackup(target);
    setShelfItems(next);
    saveStoredShelf(next);
  };

  const handleUndoDelete = () => {
    if (!removedBackup) return;
    if (shelfItems.some((item) => item.id === removedBackup.id)) {
      setRemovedBackup(null);
      return;
    }
    const next = [removedBackup, ...shelfItems];
    setShelfItems(next);
    saveStoredShelf(next);
    setRemovedBackup(null);
  };

  const handleAddSampleProducts = () => {
    const samples: ShelfProductEntry[] = [
      {
        id: `sample-spf-${Date.now()}`,
        brand: "La Roche-Posay",
        name: "Anthelios UVMune 400 Invisible Fluid SPF 50+",
        category: "Güneş Kremi",
        productSlug:
          "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50",
        openedAt: shiftDaysFromToday(-35),
        paoMonths: 12,
        createdAt: Date.now() - 3000,
      },
      {
        id: `sample-vitc-${Date.now() + 1}`,
        brand: "Garnier",
        name: "C Vitamini Parlaklık Verici Süper Serum",
        category: "Serum",
        productSlug: "garnier-c-vitamini-parlaklik-verici-serum",
        openedAt: shiftDaysFromToday(-164),
        paoMonths: 6,
        createdAt: Date.now() - 2000,
      },
      {
        id: `sample-baume-${Date.now() + 2}`,
        brand: "La Roche-Posay",
        name: "Cicaplast Baume B5+ Onarıcı Bakım Kremi",
        category: "Nemlendirici",
        productSlug: "la-roche-posay-cicaplast-baume-b5-plus",
        openedAt: shiftDaysFromToday(-200),
        paoMonths: 6,
        createdAt: Date.now() - 1000,
      },
    ];

    const next = [...samples, ...shelfItems];
    setRemovedBackup(null);
    setShelfItems(next);
    saveStoredShelf(next);
  };

  const catalogBySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of catalogProducts) {
      map.set(product.slug, product);
    }
    return map;
  }, [catalogProducts]);

  const sortedItems = useMemo(() => {
    return shelfItems
      .map((entry) => {
        const matchedProduct =
          (entry.productSlug ? catalogBySlug.get(entry.productSlug) : undefined) ??
          catalogProducts.find(
            (p) =>
              normalizeInciKey(p.name) === normalizeInciKey(entry.name) &&
              (!entry.brand ||
                normalizeInciKey(p.brand) === normalizeInciKey(entry.brand))
          );

        let scoreResult: ScoreResult | null = null;
        if (matchedProduct) {
          const parsed = parseInci(matchedProduct.inci, ingredients);
          scoreResult = scoreIngredients(parsed, {
            profile,
            fragranceFree,
            blacklist,
          });
        }

        return {
          entry,
          computed: computeShelfStatus(entry),
          scoreResult,
        };
      })
      .sort((a, b) => a.computed.daysRemaining - b.computed.daysRemaining);
  }, [
    shelfItems,
    catalogBySlug,
    catalogProducts,
    ingredients,
    profile,
    fragranceFree,
    blacklist,
  ]);

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      {/* 1. Editöryal Başlık Şeridi */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          PAO &amp; Açılış Tarihi Takipçisi
        </span>

        <div className="mt-2.5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Ürün Rafım &amp; PAO Sayacı
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
              Kapağını açtığınız ürünlerin ilk açılış tarihini ve ambalajdaki
              açık kavanoz (6M / 12M) süresini kaydedin; kullanım ömrü yaklaşan
              formülleri tek bakışta takip edin.
            </p>
          </div>

          <span className="font-mono text-xs text-stone">
            Veriler üyeliksiz olarak yalnızca bu tarayıcıda saklanır
          </span>
        </div>
      </header>

      {/* 2. İki Sütunlu Raf Sahnesi: Sol 5 Sütun Ekleme Masası + Gömülü Kara Liste / Sağ 7 Sütun İnce Çizgili Raf Listesi */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* SOL 5 SÜTUN: PAO Ürün Ekleme Formu & Gömülü BlacklistManager */}
        <aside className="min-w-0 lg:col-span-5 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
          <Card className="p-5 sm:p-6">
            <h2 className="font-serif text-xl font-medium text-ink">
              Rafıma Yeni Ürün Ekle
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-stone">
              Katalogdan tek tıkla doldurabilir veya elinizdeki herhangi bir
              ürünü manuel ekleyebilirsiniz.
            </p>

            <form onSubmit={handleAddProduct} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="shelf-catalog-select"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                >
                  Katalogdan Hızlı Doldur (İsteğe Bağlı)
                </label>
                <select
                  id="shelf-catalog-select"
                  value={selectedCatalogSlug}
                  onChange={(e) => handleCatalogQuickSelect(e.target.value)}
                  className="min-h-[44px] w-full truncate rounded-xl bg-surface px-3.5 py-2.5 text-xs font-medium text-ink ring-1 ring-inset ring-field transition-shadow focus:ring-brand sm:text-sm lg:min-h-0"
                >
                  <option value="">— Özel ürün adı yazacağım —</option>
                  {cosmeticCatalog.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.brand} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="shelf-brand-input"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                  >
                    Marka (İsteğe Bağlı)
                  </label>
                  <input
                    id="shelf-brand-input"
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Örn: CeraVe"
                    className="min-h-[44px] w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
                  />
                </div>

                <div>
                  <label
                    htmlFor="shelf-category-select"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                  >
                    Kategori
                  </label>
                  <select
                    id="shelf-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm font-medium text-ink ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
                  >
                    {SHELF_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="shelf-name-input"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                >
                  Ürün Adı
                </label>
                <input
                  id="shelf-name-input"
                  type="text"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Örn: C Vitamini Aydınlatıcı Serum"
                  className="min-h-[44px] w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
                />
              </div>

              <div className="border-t border-hairline pt-4">
                <label
                  htmlFor="shelf-opened-date"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
                >
                  İlk Açılış Tarihi
                </label>
                <input
                  id="shelf-opened-date"
                  type="date"
                  required
                  max={todayValue || undefined}
                  value={openedAt}
                  onChange={(e) => setOpenedAt(e.target.value)}
                  className="block min-h-[44px] w-full min-w-0 max-w-full rounded-xl bg-surface px-3.5 py-2 text-sm font-medium text-ink ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
                />
              </div>

              <div>
                <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                  PAO Süresi (Açık Kavanoz İşareti)
                </span>
                <div
                  role="radiogroup"
                  onKeyDown={(e) => handleRovingKeyDown(e, '[role="radio"]')}
                  aria-label="PAO süresi seçimi"
                  className="grid grid-cols-5 gap-1.5"
                >
                  {PAO_OPTIONS.map((m) => {
                    const selected = paoMonths === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        aria-label={`${m} ay (${m}M)`}
                        onClick={() => setPaoMonths(m)}
                        className={`flex min-h-[48px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-xl py-2 font-mono text-xs font-semibold transition-colors ${
                          selected
                            ? "bg-brand text-surface"
                            : "bg-linen text-ink hover:bg-brand-wash hover:text-brand"
                        }`}
                      >
                        <SymbolIcon id={`pao-${m}m`} className="h-4 w-4" />
                        <span>{m}M</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={!productName.trim()}
                className="inline-flex min-h-[44px] min-w-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Rafa Kaydet</span>
              </button>
            </form>

            {/* Gömülü Kişisel Kara Listem */}
            <div className="mt-5">
              <BlacklistManager embedded surface="white" />
            </div>
          </Card>
        </aside>

        {/* SAĞ 7 SÜTUN: İnce Çizgili Raf Listesi */}
        <section aria-label="Kayıtlı ürünlerim" className="min-w-0 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
            <h2 className="font-serif text-2xl font-medium text-ink">
              Açık Ürün Rafım ({sortedItems.length})
            </h2>

            {sortedItems.length > 0 && hydrated && (
              <span className="font-mono text-xs text-stone">
                Kalan süreye göre en acil olan üstte sıralanır
              </span>
            )}
          </div>

          {removedBackup && (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 border-l-2 border-brand py-1 pl-4 text-xs text-stone"
            >
              <span>
                <strong className="font-semibold text-ink">
                  {removedBackup.name}
                </strong>{" "}
                raftan kaldırıldı.
              </span>
              <button
                type="button"
                onClick={handleUndoDelete}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-1 font-semibold text-brand underline-offset-4 hover:underline lg:min-h-0 lg:min-w-0 lg:px-0"
              >
                Geri Al
              </button>
            </div>
          )}

          {sortedItems.length === 0 ? (
            <Card className="p-6 sm:p-8">
              <SymbolIcon id="pao-12m" className="h-9 w-9 text-brand" />
              <h3 className="mt-3 font-serif text-2xl font-medium text-ink">
                Rafınızda henüz kayıtlı bir ürün yok
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-stone">
                Ekleme formundan kapağını açtığınız bir krem, serum veya güneş
                koruyucuyu kaydedebilir ya da sayacın nasıl çalıştığını görmek
                için örnek ürünleri yükleyebilirsiniz.
              </p>
              {hydrated && (
                <button
                  type="button"
                  onClick={handleAddSampleProducts}
                  className="mt-5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep sm:text-sm"
                >
                  3 Örnek Ürün Yükle
                </button>
              )}
            </Card>
          ) : (
            <div className="space-y-4">
              {sortedItems.map(({ entry, computed, scoreResult }) => {
                const ui = getStatusUiMeta(
                  computed.status,
                  computed.daysRemaining
                );
                const scoreTone = scoreResult
                  ? getScoreTone(scoreResult.score, scoreResult.isReliable)
                  : null;
                const openedFormatted = new Date(
                  `${entry.openedAt}T12:00:00`
                ).toLocaleDateString("tr-TR", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                });

                return (
                  <Card as="article" key={entry.id} className="p-5 sm:p-6">
                    {/* Üst Satır: SymbolIcon + Ürün Başlığı + Durum & Canlı Profil Skoru & Silme */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <SymbolIcon
                          id={`pao-${entry.paoMonths}m`}
                          className="mt-0.5 h-9 w-9 shrink-0 text-brand"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {entry.brand && (
                              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                                {entry.brand}
                              </span>
                            )}
                            <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-stone">
                              {entry.category}
                            </span>
                          </div>

                          <h3 className="mt-1 break-words font-serif text-xl font-medium leading-snug text-ink">
                            {entry.name}
                          </h3>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
                        {scoreResult && scoreTone && (
                          <span
                            data-testid="shelf-score-badge"
                            aria-label={
                              scoreResult.isReliable
                                ? `${SKIN_PROFILE_LABELS[profile]} profili uyum skoru 100 üzerinden ${scoreResult.score}`
                                : `${SKIN_PROFILE_LABELS[profile]} profili için güvenilir skor üretilemedi`
                            }
                            title={
                              scoreResult.isReliable
                                ? `${SKIN_PROFILE_LABELS[profile]}: ${scoreResult.verdict}`
                                : "Güvenilir skor üretilemedi"
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${scoreTone.pill}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${scoreTone.dot}`}
                            />
                            <span>
                              {scoreResult.isReliable
                                ? `${scoreResult.score}/100`
                                : "—/100"}
                            </span>
                          </span>
                        )}

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${ui.pillClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${ui.dotClass}`}
                          />
                          <span>{ui.badgeLabel}</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => handleDeleteItem(entry.id)}
                          aria-label={`${entry.name} ürününü raftan kaldır`}
                          title="Raftan kaldır"
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone transition-colors hover:bg-risk-wash hover:text-risk lg:h-9 lg:w-9"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Alt Satır: Renkli PAO Kalan Ömür Geri Sayım Çubuğu & Tarihler */}
                    <div className="mt-4 sm:pl-[50px]">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                        <span className={`font-semibold ${ui.countdownClass}`}>
                          {computed.countdownLabel}
                        </span>
                        <span className={`font-mono text-xs font-medium tabular-nums ${ui.countdownClass}`}>
                          {computed.status === "expired" ||
                          computed.daysRemaining === 0
                            ? "Kalan ömür: %0"
                            : `%${computed.remainingPercent} ömür kaldı`}
                        </span>
                      </div>

                      <div
                        role="progressbar"
                        aria-valuenow={computed.remainingPercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${entry.name} kalan kullanım ömrü yüzde ${computed.remainingPercent}`}
                        className={`mt-2 h-2.5 w-full overflow-hidden rounded-full ${ui.trackClass}`}
                      >
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ease-out ${ui.barClass}`}
                          style={{ width: `${computed.remainingPercent}%` }}
                        />
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-stone">
                          <span>Açılış: {openedFormatted}</span>
                          <span>Bitiş: {computed.expiryFormatted}</span>
                        </div>

                        {entry.productSlug && (
                          <Link
                            href={`/?product=${entry.productSlug}`}
                            aria-label={`${entry.name} etiketini çözümle`}
                            className="group inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
                          >
                            <span>Etiketi Çözümle</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
