"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Plus } from "lucide-react";
import BlacklistManager from "@/components/BlacklistManager";
import SymbolIcon from "@/components/SymbolIcon";
import Card from "@/components/ui/Card";
import { CTA } from "@/lib/cta";
import type {
  BlacklistIngredientOption,
  ShelfCatalogProduct,
} from "@/lib/projections";
import { handleRovingKeyDown } from "@/lib/roving";
import type { PaoMonths, ShelfProductEntry } from "@/lib/types";
import {
  PAO_OPTIONS,
  SHELF_CATEGORIES,
  toLocalDateInputValue,
} from "./shelfUtils";

interface ShelfAddFormProps {
  catalogProducts: ShelfCatalogProduct[];
  blacklistOptions: BlacklistIngredientOption[];
  onAddEntry: (entry: ShelfProductEntry) => void;
}

const CUSTOM_SIZE_OPTION = "__custom__";

type SizeUnit = "ml" | "g";

function formatCustomSize(amountRaw: string, unit: SizeUnit): string | undefined {
  const normalized = amountRaw.trim().replace(",", ".");
  if (!normalized) return undefined;
  const numeric = Number(normalized);
  if (!Number.isFinite(numeric) || numeric <= 0) return undefined;
  return `${normalized} ${unit}`;
}

export default function ShelfAddForm({
  catalogProducts,
  blacklistOptions,
  onAddEntry,
}: ShelfAddFormProps) {
  const [selectedCatalogSlug, setSelectedCatalogSlug] = useState<string>("");
  const [productName, setProductName] = useState<string>("");
  const [brandName, setBrandName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [selectedSizeOption, setSelectedSizeOption] = useState<string>("");
  const [customSizeAmount, setCustomSizeAmount] = useState<string>("");
  const [customSizeUnit, setCustomSizeUnit] = useState<SizeUnit>("ml");
  const [openedAt, setOpenedAt] = useState<string>("");
  const [todayValue, setTodayValue] = useState<string>("");
  const [paoMonths, setPaoMonths] = useState<PaoMonths>(12);
  const categorySelectRef = useRef<HTMLSelectElement | null>(null);

  const selectedCatalogProduct = selectedCatalogSlug
    ? catalogProducts.find((p) => p.slug === selectedCatalogSlug)
    : undefined;
  const catalogSizes = selectedCatalogProduct?.sizes ?? [];
  const hasCatalogSizes = catalogSizes.length > 0;
  const showCustomSizeInputs =
    !hasCatalogSizes || selectedSizeOption === CUSTOM_SIZE_OPTION;

  useEffect(() => {
    const today = toLocalDateInputValue(new Date());
    setTodayValue(today);
    setOpenedAt(today);
  }, []);

  const handleCatalogQuickSelect = (slug: string) => {
    setSelectedCatalogSlug(slug);
    setCustomSizeAmount("");
    if (!slug) {
      setSelectedSizeOption("");
      return;
    }

    const found = catalogProducts.find((p) => p.slug === slug);
    if (!found) return;

    setProductName(found.name);
    setBrandName(found.brand);
    setCategory(found.category);
    setCategoryError(null);
    setSelectedSizeOption(
      found.sizes && found.sizes.length === 1 ? found.sizes[0] : ""
    );

    if (found.paoMonths) {
      setPaoMonths(found.paoMonths);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = productName.trim();
    if (!cleanName || !openedAt) return;

    if (!category) {
      setCategoryError("Lütfen ürün için bir kategori seçin.");
      categorySelectRef.current?.focus();
      return;
    }

    setCategoryError(null);

    const resolvedSize = showCustomSizeInputs
      ? formatCustomSize(customSizeAmount, customSizeUnit)
      : selectedSizeOption.trim() || undefined;

    const newEntry: ShelfProductEntry = {
      id: `shelf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      brand: brandName.trim() || undefined,
      category,
      productSlug: selectedCatalogSlug || undefined,
      ...(resolvedSize ? { size: resolvedSize } : {}),
      openedAt,
      paoMonths,
      createdAt: Date.now(),
    };

    onAddEntry(newEntry);

    setSelectedCatalogSlug("");
    setProductName("");
    setBrandName("");
    setCategory("");
    setSelectedSizeOption("");
    setCustomSizeAmount("");
    setCustomSizeUnit("ml");
  };

  return (
    <aside className="min-w-0 lg:col-span-5 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
      <Card className="p-5 sm:p-6">
        <h2 className="font-serif text-xl font-medium text-ink">
          Rafıma Yeni Ürün Ekle
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-stone">
          Katalogdan tek tıkla doldurabilir veya elinizdeki herhangi bir ürünü
          manuel ekleyebilirsiniz.
        </p>

        <Link
          href="/?tab=ocr"
          className="group mt-4 flex min-h-[44px] items-center justify-between gap-2.5 rounded-xl border border-brand/20 bg-brand-wash/60 px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-brand/40 hover:bg-brand-wash"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Camera
              className="h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span className="truncate group-hover:text-brand">
              {CTA.scan} · Etiketi kamerayla oku
            </span>
          </span>
          <ArrowRight
            className="h-3.5 w-3.5 shrink-0 text-brand transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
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
              {catalogProducts.map((p) => (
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
                ref={categorySelectRef}
                id="shelf-category-select"
                value={category}
                required
                aria-required="true"
                aria-invalid={Boolean(categoryError)}
                aria-describedby={
                  categoryError ? "shelf-category-error" : undefined
                }
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (e.target.value && categoryError) {
                    setCategoryError(null);
                  }
                }}
                className={`min-h-[44px] w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm font-medium ring-1 ring-inset transition-shadow focus:ring-brand lg:min-h-0 ${
                  categoryError
                    ? "text-ink ring-risk"
                    : category
                      ? "text-ink ring-field"
                      : "text-stone ring-field"
                }`}
              >
                <option value="">Kategori seçin</option>
                {SHELF_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {categoryError && (
                <p
                  id="shelf-category-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-risk"
                >
                  {categoryError}
                </p>
              )}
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

          <div>
            <label
              htmlFor={
                hasCatalogSizes
                  ? "shelf-size-select"
                  : "shelf-custom-size-amount"
              }
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone"
            >
              Boyut (ml / g — İsteğe Bağlı)
            </label>

            {hasCatalogSizes && (
              <select
                id="shelf-size-select"
                value={selectedSizeOption}
                onChange={(e) => setSelectedSizeOption(e.target.value)}
                className="min-h-[44px] w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm font-medium text-ink ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
              >
                <option value="">Belirtilmedi</option>
                {catalogSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
                <option value={CUSTOM_SIZE_OPTION}>Özel boyut gir</option>
              </select>
            )}

            {showCustomSizeInputs && (
              <div
                className={`grid grid-cols-3 gap-2.5 ${
                  hasCatalogSizes ? "mt-2.5" : ""
                }`}
              >
                <input
                  id="shelf-custom-size-amount"
                  type="text"
                  inputMode="decimal"
                  aria-label="Ürün boyut miktarı"
                  value={customSizeAmount}
                  onChange={(e) => setCustomSizeAmount(e.target.value)}
                  placeholder="Örn: 50"
                  className="col-span-2 min-h-[44px] w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
                />
                <select
                  id="shelf-custom-size-unit"
                  aria-label="Ürün boyut birimi"
                  value={customSizeUnit}
                  onChange={(e) =>
                    setCustomSizeUnit(e.target.value as SizeUnit)
                  }
                  className="min-h-[44px] w-full rounded-xl bg-surface px-3 py-2.5 text-sm font-medium text-ink ring-1 ring-inset ring-field transition-shadow focus:ring-brand lg:min-h-0"
                >
                  <option value="ml">ml</option>
                  <option value="g">g</option>
                </select>
              </div>
            )}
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
            <span>{CTA.addToShelf}</span>
          </button>
        </form>

        {/* Gömülü Kişisel Kara Listem */}
        <div className="mt-5">
          <BlacklistManager
            embedded
            surface="white"
            ingredientOptions={blacklistOptions}
          />
        </div>
      </Card>
    </aside>
  );
}
