"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  FlaskConical,
  LayoutGrid,
  ScanLine,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { cardClassName } from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import {
  BRAND_COUNT,
  CLASH_COUNT,
  INGREDIENT_COUNT,
  PRODUCT_COUNT,
  SYMBOL_COUNT,
} from "@/hooks/useAnalyzer";
import { formatInciPreview } from "@/lib/inciPreview";
import type { Ingredient, Product } from "@/lib/types";

export interface DiscoveryToolItem {
  href: string;
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  spanClass: string;
}

export const DISCOVERY_TOOLS: DiscoveryToolItem[] = [
  {
    href: "/katalog",
    title: "Katalog & Markalar",
    description:
      "Türkiye pazarındaki popüler kozmetik ve dermokozmetik ürünlerini marka, kategori veya etken maddeye göre filtreleyin.",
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

interface DiscoverySectionsProps {
  popularIngredients: { ingredient: Ingredient; productCount: number }[];
  popularProducts: Product[];
  onLoadProduct: (product: Product, shouldScroll?: boolean) => void;
}

export default function DiscoverySections({
  popularIngredients,
  popularProducts,
  onLoadProduct,
}: DiscoverySectionsProps) {
  return (
    <>
      {/* 2A. KEŞİF BANTI 1: POPÜLER BİLEŞENLER (Ham Keten Katmanı) */}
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
                Cilt bakım etiketlerinde en sık karşılaşılan etken maddeleri sade
                Türkçe işlevi, komedojenik derecesi ve güvenlik notlarıyla
                inceleyin.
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

      {/* 2B. KEŞİF BANTI 2: POPÜLER ÜRÜNLERİ TEK TIKLA İNCELE */}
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
              const { preview, remaining } = formatInciPreview(product.inci, 4);
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onLoadProduct(product, true)}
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

      {/* 2C. KEŞİF BANTI 3: KEŞFETMEYE BAŞLAYIN (7 Araç & Rehber) */}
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
              Etiket çözümlemenin ötesinde; ürünleri kıyaslayın, aktif rutin
              çakışmalarını test edin, muadil arayın ve banyo rafınızdaki PAO
              sürelerini takip edin.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {DISCOVERY_TOOLS.map((tool) => {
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
  );
}
