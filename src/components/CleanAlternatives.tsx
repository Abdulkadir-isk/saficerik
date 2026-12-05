import { ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";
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
  profile: SkinProfile;
  categorySlug?: string;
  excludeSlug?: string;
  blacklist?: BlacklistEntry[];
  onSelectProduct: (product: Product) => void;
}

export default function CleanAlternatives({
  currentScore,
  profile,
  categorySlug,
  excludeSlug,
  blacklist,
  onSelectProduct,
}: CleanAlternativesProps) {
  if (currentScore >= 75) {
    return null;
  }

  const alternatives = getCleanAlternatives({
    categorySlug,
    excludeSlug,
    profile,
    limit: 3,
  });

  if (alternatives.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Parfümsüz ve Temiz Alternatif Önerileri"
      className="mt-6 rounded-2xl border border-[#E8C5C8] bg-[#FDF0F2]/65 p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#C94A6A]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Skor 75 Altı İçin Temiz Öneriler</span>
          </div>
          <h2 className="mt-2.5 font-serif text-xl font-semibold text-[#3D1E2E] sm:text-2xl">
            Parfümsüz &amp; Bariyer Dostu Alternatifler
          </h2>
          <p className="mt-1 text-sm text-[#6E495A]">
            <strong>{SKIN_PROFILE_LABELS[profile]}</strong> profilinizle yüksek
            uyumlu, parfüm ve kurutucu alkol içermeyen 3 alternatif. İncelemek
            istediğiniz ürüne tıklayın; içeriği anında analiz kutusuna yüklensin.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {alternatives.map((product) => {
          const altScore = scoreIngredients(product.inci, {
            profile,
            fragranceFree: true,
            blacklist,
          }).score;

          return (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              className="group flex flex-col justify-between rounded-xl border border-[#E8C5C8] bg-[#FFFFFF] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#C94A6A] hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-[#C94A6A]/30"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E]">
                    {product.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {altScore}/100
                  </span>
                </div>

                <div className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#C94A6A]">
                  {product.brand}
                </div>
                <h3 className="mt-1 font-serif text-base font-semibold leading-snug text-[#3D1E2E] group-hover:text-[#9B2242]">
                  {product.name}
                </h3>

                <p className="mt-2 text-xs text-[#6E495A]">{product.badge}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E8C5C8]/60 pt-3 text-xs font-semibold text-[#C94A6A] group-hover:text-[#9B2242]">
                <span>Bu İçeriği Analiz Et</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
