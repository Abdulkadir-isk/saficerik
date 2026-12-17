import { ArrowUpRight } from "lucide-react";
import { getCleanAlternatives } from "@/lib/data";
import { scoreIngredients } from "@/lib/scorer";
import {
  SKIN_PROFILE_LABELS,
  type BlacklistEntry,
  type Product,
  type SkinProfile,
} from "@/lib/types";

interface CleanAlternativesProps {
  currentScore: number;
  isScoreReliable?: boolean;
  profile: SkinProfile;
  categorySlug?: string;
  excludeSlug?: string;
  blacklist?: BlacklistEntry[];
  onSelectProduct: (product: Product) => void;
}

function getAlternativeBadgeTone(score: number) {
  if (score >= 75) {
    return {
      pillClass: "bg-safe-wash text-safe",
      dotClass: "bg-safe",
    };
  }
  if (score >= 55) {
    return {
      pillClass: "bg-caution-wash text-caution",
      dotClass: "bg-caution",
    };
  }
  return {
    pillClass: "bg-risk-wash text-risk",
    dotClass: "bg-risk",
  };
}

export default function CleanAlternatives({
  currentScore,
  isScoreReliable = true,
  profile,
  categorySlug,
  excludeSlug,
  blacklist,
  onSelectProduct,
}: CleanAlternativesProps) {
  if (!isScoreReliable || currentScore >= 75) {
    return null;
  }

  const alternatives = getCleanAlternatives({
    categorySlug,
    excludeSlug,
    profile,
    blacklist,
    limit: 3,
  });

  if (alternatives.length === 0) {
    return null;
  }

  const gridColsClass =
    alternatives.length === 1
      ? "md:grid-cols-1"
      : alternatives.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-3";

  return (
    <section
      aria-label="Parfümsüz ve Temiz Alternatif Önerileri"
      className="mt-12 rounded-2xl bg-linen p-6 sm:p-8"
    >
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-safe">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-safe"
          />
          <span>Skor 75 Altı İçin Temiz Seçkiler</span>
        </div>
        <h2 className="mt-2 font-serif text-2xl font-medium tracking-tight text-ink sm:text-[26px]">
          Parfümsüz &amp; Bariyer Dostu Alternatifler
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-stone">
          <strong className="font-semibold text-ink">
            {SKIN_PROFILE_LABELS[profile]}
          </strong>{" "}
          profilinizle uyumlu, parfüm ve kurutucu alkol içermeyen
          {blacklist && blacklist.length > 0
            ? ", kişisel kara listenizle çakışmayan"
            : ""}{" "}
          {alternatives.length} alternatif. İncelemek istediğiniz formüle
          tıklayın; içeriği anında analiz masasına yüklensin.
        </p>
      </div>

      {/* İç kutu olmadan ince çizgilerle ayrılan 3 sütunlu keten bant */}
      <div
        className={`mt-7 grid grid-cols-1 divide-y divide-hairline border-t border-hairline pt-6 ${gridColsClass} md:divide-x md:divide-y-0`}
      >
        {alternatives.map((product, idx) => {
          const altScore = scoreIngredients(product.inci, {
            profile,
            fragranceFree: true,
            blacklist,
          }).score;
          const badgeTone = getAlternativeBadgeTone(altScore);
          const isFirst = idx === 0;
          const isLast = idx === alternatives.length - 1;

          const colSpacing =
            isFirst && isLast
              ? ""
              : isFirst
                ? "pb-5 md:pb-0 md:pr-6"
                : isLast
                  ? "pt-5 md:pt-0 md:pl-6"
                  : "py-5 md:py-0 md:px-6";

          return (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              className={`group flex min-h-[44px] min-w-0 flex-col justify-between text-left transition-colors ${colSpacing}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-stone">
                    {product.category}
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${badgeTone.pillClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${badgeTone.dotClass}`}
                    />
                    <span>{altScore}/100</span>
                  </span>
                </div>

                <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-botanical">
                  {product.brand}
                </div>
                <h3 className="mt-1 font-serif text-lg font-medium leading-snug text-ink transition-colors group-hover:text-botanical">
                  {product.name}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-stone">
                  {product.badge}
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-botanical">
                <span className="underline-offset-4 group-hover:underline">
                  Bu Formülü İncele
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
