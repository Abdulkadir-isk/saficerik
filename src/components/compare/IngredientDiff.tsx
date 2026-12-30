"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Card from "@/components/ui/Card";
import type { ScoredIngredientItem } from "@/lib/types";

interface IngredientDiffProps {
  brandA: string;
  brandB: string;
  shared: ScoredIngredientItem[];
  onlyA: ScoredIngredientItem[];
  onlyB: ScoredIngredientItem[];
}

function MonographRows({
  list,
  emptyText,
}: {
  list: ScoredIngredientItem[];
  emptyText: string;
}) {
  if (list.length === 0) {
    return <p className="py-4 text-xs text-stone">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-hairline border-b border-t border-hairline">
      {list.map((item) => {
        const ing = item.ingredient;
        const dotClass =
          item.group === "beneficial"
            ? "bg-safe"
            : item.group === "caution"
              ? "bg-caution"
              : "bg-stone/45";

        const statusTextClass =
          item.group === "beneficial"
            ? "text-safe"
            : item.group === "caution"
              ? "text-caution"
              : "text-stone";

        const statusLabel =
          item.group === "beneficial"
            ? "Faydalı"
            : item.group === "caution"
              ? "Dikkat"
              : "Baz";

        return (
          <li
            key={`${item.position}-${item.raw}`}
            className="flex flex-wrap items-start justify-between gap-2 py-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {ing ? (
                  <Link
                    href={`/icerik/${ing.slug}`}
                    title={ing.trName}
                    className="group inline-flex items-baseline gap-1 text-sm font-semibold text-ink transition-colors hover:text-brand"
                  >
                    <span className="line-clamp-2 break-words underline-offset-4 group-hover:underline">
                      {ing.trName}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 translate-y-0.5 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0 group-hover:text-brand"
                    />
                  </Link>
                ) : (
                  <span
                    title={item.raw}
                    className="line-clamp-2 break-words text-sm font-semibold text-ink"
                  >
                    {item.raw}
                  </span>
                )}

                {item.isCore && (
                  <span className="rounded-full bg-terracotta-wash px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-terracotta-ink">
                    ANA
                  </span>
                )}
              </div>

              <span
                title={ing ? ing.inci : item.raw}
                className="mt-0.5 line-clamp-2 break-words font-mono text-xs text-stone"
              >
                INCI: {ing ? ing.inci : item.raw}
              </span>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${statusTextClass}`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${dotClass}`}
              />
              <span>{statusLabel}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function IngredientDiff({
  brandA,
  brandB,
  shared,
  onlyA,
  onlyB,
}: IngredientDiffProps) {
  return (
    <>
      {/* 5. Ortak Maddeler Kartı */}
      <Card
        as="section"
        aria-label="Ortak bileşenler"
        className="mt-8 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              Ortak Bileşenler
            </h2>
            <p className="mt-1 text-xs text-stone">
              Her iki formülde aynı anda yer alan etken ve taşıyıcı maddeler
            </p>
          </div>
          <span className="font-mono text-xs font-medium text-stone">
            {shared.length} ortak madde
          </span>
        </div>

        {shared.length === 0 ? (
          <p className="border-t border-hairline py-6 text-sm text-stone">
            Bu iki ürün arasında ortak bir bileşen bulunmadı.
          </p>
        ) : (
          <div className="grid grid-cols-1 border-t border-hairline md:grid-cols-2 md:gap-x-10">
            {shared.map((item) => {
              const ing = item.ingredient;
              const isBeneficial = item.group === "beneficial";
              return (
                <div
                  key={`shared-${item.raw}`}
                  className="flex items-start justify-between gap-3 border-b border-hairline py-3.5"
                >
                  <div className="min-w-0">
                    {ing ? (
                      <Link
                        href={`/icerik/${ing.slug}`}
                        title={ing.trName}
                        className="group inline-flex items-baseline gap-1 text-sm font-semibold text-ink transition-colors hover:text-brand"
                      >
                        <span className="line-clamp-2 break-words underline-offset-4 group-hover:underline">
                          {ing.trName}
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 translate-y-0.5 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0 group-hover:text-brand"
                        />
                      </Link>
                    ) : (
                      <span
                        title={item.raw}
                        className="line-clamp-2 break-words text-sm font-semibold text-ink"
                      >
                        {item.raw}
                      </span>
                    )}
                    <span
                      title={ing ? ing.inci : item.raw}
                      className="mt-0.5 line-clamp-2 break-words font-mono text-xs text-stone"
                    >
                      INCI: {ing ? ing.inci : item.raw}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      isBeneficial
                        ? "bg-safe-wash text-safe"
                        : "bg-linen text-stone"
                    }`}
                  >
                    {ing ? ing.category : "Yardımcı Bileşen"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* 6. Ayrışan Maddeler Kartları (Sadece 1. Ürün vs Sadece 2. Ürün) */}
      <section
        aria-label="Farklı bileşenler karşılaştırması"
        className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        <Card className="flex h-full min-w-0 flex-col p-5 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta-ink">
                Sadece 1. Üründe Olanlar
              </span>
              <h2 className="mt-0.5 font-serif text-xl font-medium text-ink">
                {brandA} Farkı
              </h2>
            </div>
            <span className="font-mono text-xs text-stone">
              {onlyA.length} madde
            </span>
          </div>

          <MonographRows
            list={onlyA}
            emptyText="1. ürüne özgü ayrışan bileşen bulunmuyor."
          />
        </Card>

        <Card className="flex h-full min-w-0 flex-col p-5 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-terracotta-ink">
                Sadece 2. Üründe Olanlar
              </span>
              <h2 className="mt-0.5 font-serif text-xl font-medium text-ink">
                {brandB} Farkı
              </h2>
            </div>
            <span className="font-mono text-xs text-stone">
              {onlyB.length} madde
            </span>
          </div>

          <MonographRows
            list={onlyB}
            emptyText="2. ürüne özgü ayrışan bileşen bulunmuyor."
          />
        </Card>
      </section>
    </>
  );
}
