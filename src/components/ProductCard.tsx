import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import FormulaFlagBadges from "@/components/FormulaFlagBadges";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import type { PackagingTheme } from "@/components/packaging3d/packagingConfig";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { CTA } from "@/lib/cta";
import type { FormulaFlags } from "@/lib/formulaFlags";
import { formatInciPreview } from "@/lib/inciPreview";
import { getScoreTone } from "@/lib/scoreTone";
import {
  SKIN_PROFILE_LABELS,
  type Product,
  type ScoreResult,
  type SkinProfile,
} from "@/lib/types";

export interface ProductCardProps {
  product: Product;
  /** Liste ızgaralarında varsayılan semantik kapsayıcı `li`. */
  as?: "li" | "article";
  showInciPreview?: boolean;
  headingAs?: "h2" | "h3";
  /** Katalog görünümü için ambalaj renk/form teması. */
  packagingTheme?: PackagingTheme;
  /** Katalog görünümü için seçili profil canlı uyum skoru. */
  scoreResult?: ScoreResult;
  prefsReady?: boolean;
  profile?: SkinProfile;
  /** Katalog görünümü için analizden türetilmiş formül bulgu rozetleri. */
  flags?: FormulaFlags;
}

/**
 * Katalog, marka, kategori ve içerik monografi sayfalarının tekil ürün kartı.
 * Etkileşim bütçesi: kart başına en fazla 3 odaklanabilir hedef
 * (1 tam-kart analiz bağlantısı + 1 `/marka/[slug]` iç SEO bağlantısı + 1 ikincil `Kıyasla` çip aksiyonu).
 */
export default function ProductCard({
  product,
  as = "li",
  showInciPreview = true,
  headingAs: Heading = "h2",
  packagingTheme,
  scoreResult,
  prefsReady = true,
  profile,
  flags,
}: ProductCardProps) {
  const inciPreview = showInciPreview
    ? formatInciPreview(product.inci, 6)
    : null;
  const scoreTone = scoreResult
    ? getScoreTone(scoreResult.score, scoreResult.isReliable)
    : null;
  const profileLabel = profile ? SKIN_PROFILE_LABELS[profile] : null;
  const cardAriaLabel = `${product.brand} · ${product.name} · ${product.category}`;

  return (
    <Card
      as={as}
      interactive
      className="group relative flex h-full min-w-0 flex-col justify-between p-5 sm:p-6"
    >
      <div>
        {packagingTheme ? (
          <>
            {/* Katalog Üst Satırı: Sol Ambalaj & Kategori Çipi / Sağ Canlı Profil Skoru */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink"
                style={{ backgroundColor: packagingTheme.wash }}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: packagingTheme.accent }}
                />
                <span className="truncate">
                  {product.category} · {packagingTheme.formLabel}
                </span>
              </span>

              {!prefsReady ? (
                <span
                  aria-hidden="true"
                  className="inline-block h-6 w-16 shrink-0 animate-pulse rounded-full bg-linen motion-reduce:animate-none"
                />
              ) : (
                scoreResult &&
                scoreTone && (
                  <span
                    aria-label={
                      scoreResult.isReliable
                        ? `${profileLabel ?? "Seçili"} profili uyum skoru 100 üzerinden ${scoreResult.score}`
                        : `${profileLabel ?? "Seçili"} profili için güvenilir skor üretilemedi`
                    }
                    title={
                      scoreResult.isReliable
                        ? `${profileLabel ? `${profileLabel}: ` : ""}${scoreResult.verdict}`
                        : "Güvenilir skor üretilemedi"
                    }
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums ${scoreTone.pill}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${scoreTone.dot}`}
                    />
                    <span>
                      {scoreResult.isReliable
                        ? `${scoreResult.score}/100`
                        : "—/100"}
                    </span>
                  </span>
                )
              )}
            </div>

            <div className="mt-2.5">
              <Link
                href={`/marka/${product.brandSlug}`}
                className="relative z-20 inline-flex items-center rounded text-[11px] font-semibold uppercase tracking-[0.12em] text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline"
              >
                {product.brand}
              </Link>
            </div>
          </>
        ) : (
          /* Marka / Kategori / İçerik Üst Satırı: Sol Marka Bağlantısı / Sağ Kategori Çipi */
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={`/marka/${product.brandSlug}`}
              className="relative z-20 inline-flex items-center rounded text-[11px] font-semibold uppercase tracking-[0.12em] text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline"
            >
              {product.brand}
            </Link>
            <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-medium text-ink">
              {product.category}
            </span>
          </div>
        )}

        <Heading
          title={product.name}
          className={`${packagingTheme ? "mt-1.5" : "mt-2"} font-serif text-xl font-medium leading-snug text-ink`}
        >
          <Link
            href={`/?product=${product.slug}`}
            aria-label={cardAriaLabel}
            className="block rounded-lg transition-colors group-hover:text-brand after:absolute after:inset-0 after:z-10 after:rounded-2xl after:content-['']"
          >
            <span className="line-clamp-2">{product.name}</span>
          </Link>
        </Heading>

        {flags ? (
          <FormulaFlagBadges flags={flags} className="mt-3" />
        ) : (
          <div className="mt-2 flex items-start gap-1.5 text-xs font-medium text-stone">
            <span
              aria-hidden="true"
              className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
            />
            <span title={product.badge} className="line-clamp-2">
              {product.badge}
            </span>
          </div>
        )}

        {inciPreview && (
          <div className="mt-3.5 rounded-xl bg-linen px-3.5 py-2.5">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
              INCI Önizlemesi
            </span>
            <p
              title={product.inci}
              className="mt-1 line-clamp-2 break-words font-mono text-xs leading-relaxed text-stone"
            >
              {inciPreview.preview}
              {inciPreview.remaining > 0 && (
                <span className="ml-1.5 font-sans text-[11px] font-medium text-terracotta-ink">
                  +{inciPreview.remaining} bileşen
                </span>
              )}
            </p>
          </div>
        )}

        <ProductSymbolRow
          symbols={product.symbols}
          interactive={false}
          maxVisible={3}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
        <Button
          as="a"
          href={`/kiyasla?a=${product.slug}`}
          variant="chip"
          size="sm"
          className="z-20"
          aria-label={`${product.brand} ${product.name} ürününü kıyasla`}
        >
          {CTA.compare}
        </Button>

        <span
          aria-hidden="true"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand"
        >
          <span>{CTA.analyze}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Card>
  );
}
