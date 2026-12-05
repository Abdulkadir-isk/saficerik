"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import BlacklistManager from "@/components/BlacklistManager";
import SymbolIcon from "@/components/SymbolIcon";
import { getStoredShelf, saveStoredShelf, subscribeShelf } from "@/lib/storage";
import type { PaoMonths, Product, ShelfProductEntry } from "@/lib/types";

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

type ShelfStatus = "fresh" | "expiring_soon" | "expired";

interface ComputedShelfStatus {
  status: ShelfStatus;
  daysRemaining: number;
  elapsedPercent: number;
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
  const totalDays = Number.isFinite(rawTotalDays) && rawTotalDays > 0 ? rawTotalDays : 30;
  const rawRemaining = Math.round((expiry.getTime() - now.getTime()) / msPerDay);
  const daysRemaining = Number.isFinite(rawRemaining) ? rawRemaining : 0;
  const daysElapsed = totalDays - daysRemaining;
  const rawPct = Math.round((daysElapsed / totalDays) * 100);
  const elapsedPercent = Math.max(
    0,
    Math.min(100, Number.isFinite(rawPct) ? rawPct : 0)
  );

  let status: ShelfStatus = "fresh";
  if (daysRemaining < 0) {
    status = "expired";
  } else if (daysRemaining <= 30) {
    status = "expiring_soon";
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
    elapsedPercent,
    countdownLabel,
    expiryFormatted,
  };
}

function getStatusUiMeta(status: ShelfStatus) {
  if (status === "expired") {
    return {
      badgeLabel: "Süresi Doldu",
      badgeClass: "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]",
      barClass: "bg-[#9B2242]",
      cardBorderClass: "border-[#C94A6A]/70",
      Icon: ShieldAlert,
    };
  }
  if (status === "expiring_soon") {
    return {
      badgeLabel: "Son 30 Gün",
      badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
      barClass: "bg-amber-500",
      cardBorderClass: "border-amber-300",
      Icon: AlertTriangle,
    };
  }
  return {
    badgeLabel: "Taze",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    barClass: "bg-[#2E7D5B]",
    cardBorderClass: "border-[#E8C5C8]",
    Icon: CheckCircle2,
  };
}

interface ShelfTrackerClientProps {
  catalogProducts: Product[];
}

export default function ShelfTrackerClient({
  catalogProducts,
}: ShelfTrackerClientProps) {
  const [shelfItems, setShelfItems] = useState<ShelfProductEntry[]>([]);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Ekleme Formu Durumları
  const [selectedCatalogSlug, setSelectedCatalogSlug] = useState<string>("");
  const [productName, setProductName] = useState<string>("");
  const [brandName, setBrandName] = useState<string>("");
  const [category, setCategory] = useState<string>("Nemlendirici");
  const [openedAt, setOpenedAt] = useState<string>("");
  const [paoMonths, setPaoMonths] = useState<PaoMonths>(12);

  useEffect(() => {
    setOpenedAt(toLocalDateInputValue(new Date()));
    const sync = () => {
      setShelfItems(getStoredShelf());
    };
    sync();
    setHydrated(true);
    return subscribeShelf(sync);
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

    setSelectedCatalogSlug("");
    setProductName("");
    setBrandName("");
  };

  const handleDeleteItem = (id: string) => {
    const next = shelfItems.filter((item) => item.id !== id);
    setShelfItems(next);
    saveStoredShelf(next);
  };

  const handleAddSampleProducts = () => {
    const samples: ShelfProductEntry[] = [
      {
        id: `sample-spf-${Date.now()}`,
        brand: "La Roche-Posay",
        name: "Anthelios UVMune 400 Invisible Fluid SPF 50+",
        category: "Güneş Kremi",
        productSlug: "la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50",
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
    setShelfItems(next);
    saveStoredShelf(next);
  };

  const sortedItems = useMemo(() => {
    return shelfItems
      .map((entry) => ({
        entry,
        computed: computeShelfStatus(entry),
      }))
      .sort((a, b) => a.computed.daysRemaining - b.computed.daysRemaining);
  }, [shelfItems]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Üst Sıcak Editöryal Slogan */}
      <header className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3.5 py-1 text-xs font-semibold text-[#C94A6A]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>PAO &amp; Açılış Tarihi Takipçisi</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3D1E2E] sm:text-5xl">
          Bugün hangi yeni ürünü aldın?
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#6E495A] sm:text-base">
          Ürünü açtığın tarihi ve arkasındaki 6M / 12M işaretini kaydet; son
          kullanma tarihi yaklaşan kremleri tek bakışta gör.
        </p>
      </header>

      {/* Ürün Ekleme Formu */}
      <section
        aria-label="Rafa yeni ürün ekleme formu"
        className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-7"
      >
        <h2 className="font-serif text-xl font-bold text-[#3D1E2E]">
          Rafıma Yeni Ürün Ekle
        </h2>
        <p className="mt-0.5 text-xs text-[#6E495A]">
          Katalogdan hazır seçebilir veya elinizdeki herhangi bir ürünün adını
          yazabilirsiniz. Kayıtlar yalnızca kendi tarayıcınızda saklanır.
        </p>

        <form onSubmit={handleAddProduct} className="mt-5 space-y-4">
          {/* Katalogdan Hızlı Seçim */}
          <div>
            <label
              htmlFor="shelf-catalog-select"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
            >
              Katalogdan Hızlı Doldur (İsteğe Bağlı)
            </label>
            <select
              id="shelf-catalog-select"
              value={selectedCatalogSlug}
              onChange={(e) => handleCatalogQuickSelect(e.target.value)}
              className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2.5 text-xs font-medium text-[#3D1E2E] focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20 sm:text-sm"
            >
              <option value="">— Özel ürün adı yazacağım —</option>
              {cosmeticCatalog.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.brand} — {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Marka, Ürün Adı & Kategori */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-3">
              <label
                htmlFor="shelf-brand-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
              >
                Marka
              </label>
              <input
                id="shelf-brand-input"
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Örn: CeraVe"
                className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2.5 text-sm text-[#3D1E2E] placeholder-[#6E495A]/60 focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
              />
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="shelf-name-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
              >
                Ürün Adı *
              </label>
              <input
                id="shelf-name-input"
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Örn: C Vitamini Aydınlatıcı Serum"
                className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2.5 text-sm text-[#3D1E2E] placeholder-[#6E495A]/60 focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="shelf-category-select"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
              >
                Kategori
              </label>
              <select
                id="shelf-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2.5 text-sm font-medium text-[#3D1E2E] focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
              >
                {SHELF_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Açılış Tarihi & PAO Süresi (3M, 6M, 12M, 18M, 24M) */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#E8C5C8]/70 pt-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <label
                htmlFor="shelf-opened-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6E495A]"
              >
                <CalendarDays className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
                <span>Açılış Tarihi</span>
              </label>
              <input
                id="shelf-opened-date"
                type="date"
                required
                value={openedAt}
                onChange={(e) => setOpenedAt(e.target.value)}
                className="w-full rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 px-3.5 py-2 text-sm font-medium text-[#3D1E2E] focus:border-[#C94A6A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/20"
              />
            </div>

            <div className="md:col-span-5">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
                PAO Süresi (Açık Kavanoz İşareti)
              </span>
              <div
                role="radiogroup"
                aria-label="PAO süresi seçimi"
                className="flex flex-wrap gap-1.5"
              >
                {PAO_OPTIONS.map((m) => {
                  const selected = paoMonths === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPaoMonths(m)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                        selected
                          ? "border-[#C94A6A] bg-[#C94A6A] text-[#FFFFFF] shadow-sm"
                          : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E] hover:border-[#C94A6A]/60 hover:bg-[#FDF0F2]"
                      }`}
                    >
                      <SymbolIcon id={`pao-${m}m`} className="h-4 w-4" />
                      <span>{m}M</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={!productName.trim()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Rafa Kaydet</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Kayıtlı Ürün Rafı Listesi */}
      <section aria-label="Kayıtlı ürünlerim" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-serif text-2xl font-bold text-[#3D1E2E]">
            Açık Ürün Rafım ({sortedItems.length})
          </h2>
          {sortedItems.length === 0 && hydrated && (
            <button
              type="button"
              onClick={handleAddSampleProducts}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C94A6A]/50 bg-[#FDF0F2] px-3.5 py-1.5 text-xs font-semibold text-[#C94A6A] transition-colors hover:bg-[#C94A6A] hover:text-[#FFFFFF]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Örnek Ürün Ekle</span>
            </button>
          )}
        </div>

        {sortedItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E8C5C8] bg-[#FFFFFF] p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8C5C8] bg-[#FDF0F2] text-[#C94A6A]">
              <SymbolIcon id="pao-12m" className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-[#3D1E2E]">
              Rafında henüz kayıtlı bir ürün yok
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6E495A]">
              Yukarıdaki formdan yeni açtığın bir kremi ekleyebilir veya nasıl
              göründüğünü hemen denemek için tek tıkla örnek ürünleri
              yükleyebilirsin.
            </p>
            <button
              type="button"
              onClick={handleAddSampleProducts}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C94A6A] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#9B2242] sm:text-sm"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Örnek Ürün Ekle (3 Demo Kayıt)</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {sortedItems.map(({ entry, computed }) => {
              const ui = getStatusUiMeta(computed.status);
              const StatusIcon = ui.Icon;
              const openedFormatted = new Date(
                `${entry.openedAt}T12:00:00`
              ).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });

              return (
                <article
                  key={entry.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-[#FFFFFF] p-5 shadow-sm transition-all ${ui.cardBorderClass}`}
                >
                  <div>
                    {/* Üst Satır: Kategori, Durum Rozeti & Silme Butonu */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E]">
                          {entry.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ui.badgeClass}`}
                        >
                          <StatusIcon className="h-3 w-3" aria-hidden="true" />
                          {ui.badgeLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(entry.id)}
                        aria-label={`${entry.name} ürününü raftan sil`}
                        title="Raftan sil"
                        className="rounded-lg border border-transparent p-1.5 text-[#6E495A] transition-colors hover:border-[#E8C5C8] hover:bg-[#FDF0F2] hover:text-[#9B2242]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {/* PAO Kavanoz İkonu + Ürün Başlığı */}
                    <div className="mt-3 flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E8C5C8] bg-[#FAF5F2] text-[#C94A6A]">
                        <SymbolIcon
                          id={`pao-${entry.paoMonths}m`}
                          className="h-8 w-8"
                        />
                      </div>

                      <div className="min-w-0">
                        {entry.brand && (
                          <span className="block text-xs font-bold uppercase tracking-wider text-[#C94A6A]">
                            {entry.brand}
                          </span>
                        )}
                        <h3 className="font-serif text-lg font-bold leading-snug text-[#3D1E2E]">
                          {entry.name}
                        </h3>
                      </div>
                    </div>

                    {/* Kalan Gün / Ay Sayacı + İlerleme Çubuğu */}
                    <div className="mt-4 rounded-xl border border-[#E8C5C8]/70 bg-[#FAF5F2] p-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#3D1E2E]">
                          {computed.countdownLabel}
                        </span>
                        <span className="font-mono text-[11px] text-[#6E495A]">
                          %{computed.elapsedPercent} doldu
                        </span>
                      </div>

                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F4E7E6]">
                        <div
                          className={`h-full rounded-full transition-all ${ui.barClass}`}
                          style={{ width: `${computed.elapsedPercent}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[#6E495A]">
                        <span>Açılış: {openedFormatted}</span>
                        <span>Bitiş: {computed.expiryFormatted}</span>
                      </div>
                    </div>
                  </div>

                  {entry.productSlug && (
                    <div className="mt-4 flex items-center justify-end border-t border-[#E8C5C8]/60 pt-3">
                      <Link
                        href={`/?product=${entry.productSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C94A6A] transition-colors hover:text-[#9B2242]"
                      >
                        <span>İçerik Raporunu Gör</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Kişisel Kara Listem Paneli (/rafim içinde de yer alır) */}
      <BlacklistManager />
    </div>
  );
}
