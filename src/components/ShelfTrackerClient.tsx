"use client";

import { useMemo, useState } from "react";
import ShelfAddForm from "@/components/shelf/ShelfAddForm";
import ShelfItemCard from "@/components/shelf/ShelfItemCard";
import {
  computeShelfStatus,
  shiftDaysFromToday,
} from "@/components/shelf/shelfUtils";
import SymbolIcon from "@/components/SymbolIcon";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import {
  useBlacklist,
  useShelfItems,
  useUserPreferences,
} from "@/hooks/useStoredCollection";
import { CTA } from "@/lib/cta";
import { normalizeInciKey } from "@/lib/normalize";
import {
  unpackShelfPayload,
  type ShelfCatalogProduct,
  type ShelfProjectionPayload,
} from "@/lib/projections";
import { scoreParsedIngredients } from "@/lib/scorerCore";
import { saveStoredShelf } from "@/lib/storage";
import type { ScoreResult, ShelfProductEntry } from "@/lib/types";

interface ShelfTrackerClientProps {
  payload: ShelfProjectionPayload;
}

export default function ShelfTrackerClient({
  payload,
}: ShelfTrackerClientProps) {
  const { blacklistOptions, catalogProducts, parsedBySlug } = useMemo(
    () => unpackShelfPayload(payload),
    [payload]
  );

  const { shelfItems, ready: shelfReady } = useShelfItems();
  const { profile, fragranceFree, ready: prefsReady } = useUserPreferences();
  const { blacklist } = useBlacklist();
  const hydrated = shelfReady && prefsReady;

  const [removedBackup, setRemovedBackup] = useState<ShelfProductEntry | null>(
    null
  );

  const handleAddEntry = (newEntry: ShelfProductEntry) => {
    const next = [newEntry, ...shelfItems];
    saveStoredShelf(next);
    setRemovedBackup(null);
  };

  const handleDeleteItem = (id: string) => {
    const target = shelfItems.find((item) => item.id === id) ?? null;
    const next = shelfItems.filter((item) => item.id !== id);
    setRemovedBackup(target);
    saveStoredShelf(next);
  };

  const handleUndoDelete = () => {
    if (!removedBackup) return;
    if (shelfItems.some((item) => item.id === removedBackup.id)) {
      setRemovedBackup(null);
      return;
    }
    const next = [removedBackup, ...shelfItems];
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
    saveStoredShelf(next);
  };

  const catalogBySlug = useMemo(() => {
    const map = new Map<string, ShelfCatalogProduct>();
    for (const product of catalogProducts) {
      map.set(product.slug, product);
    }
    return map;
  }, [catalogProducts]);

  const sortedItems = useMemo(() => {
    return shelfItems
      .map((entry) => {
        const matchedProduct =
          (entry.productSlug
            ? catalogBySlug.get(entry.productSlug)
            : undefined) ??
          catalogProducts.find(
            (p) =>
              normalizeInciKey(p.name) === normalizeInciKey(entry.name) &&
              (!entry.brand ||
                normalizeInciKey(p.brand) === normalizeInciKey(entry.brand))
          );

        let scoreResult: ScoreResult | null = null;
        if (matchedProduct) {
          const parsed = parsedBySlug.get(matchedProduct.slug);
          if (parsed) {
            scoreResult = scoreParsedIngredients(parsed, {
              profile,
              fragranceFree,
              blacklist,
            });
          }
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
    parsedBySlug,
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

      {/* 2. İki Sütunlu Raf Sahnesi */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:items-start lg:gap-10">
        <ShelfAddForm
          catalogProducts={catalogProducts}
          blacklistOptions={blacklistOptions}
          onAddEntry={handleAddEntry}
        />

        <section
          aria-label="Kayıtlı ürünlerim"
          className="min-w-0 lg:col-span-7"
        >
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
                {CTA.undo}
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
                için 3 örnek ürünü rafınıza ekleyebilirsiniz.
              </p>
              {hydrated && (
                <button
                  type="button"
                  onClick={handleAddSampleProducts}
                  aria-label="3 örnek ürünü rafıma yükle"
                  className="mt-5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep sm:text-sm"
                >
                  {CTA.loadSamples}
                </button>
              )}
            </Card>
          ) : (
            <div className="space-y-4">
              {sortedItems.map(({ entry, computed, scoreResult }) => (
                <ShelfItemCard
                  key={entry.id}
                  entry={entry}
                  computed={computed}
                  scoreResult={scoreResult}
                  profile={profile}
                  hydrated={hydrated}
                  onDelete={handleDeleteItem}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
