"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  Clock,
  FileText,
  FlaskConical,
  LayoutGrid,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Card, { cardClassName } from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import {
  BRAND_COUNT,
  CLASH_COUNT,
  INGREDIENT_COUNT,
  PRODUCT_COUNT,
  SYMBOL_COUNT,
} from "@/hooks/useAnalyzer";
import { CTA, ctaWithCount } from "@/lib/cta";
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
    spanClass: "",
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
    title: "Ürün Kıyasla",
    description:
      "Kararsız kaldığınız iki formülün uyum skorunu, ortak etkenlerini ve farklarını yan yana görün.",
    badge: "Yan Yana",
    icon: ArrowLeftRight,
    spanClass: "",
  },
  {
    href: "/kiyasla?mode=dupe",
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
    spanClass: "",
  },
];

const BENTO_INLINE_CHIPS = [
  {
    href: "/sozluk",
    title: "İçerik Sözlüğü",
    badge: `${INGREDIENT_COUNT} Monograf`,
    icon: BookOpen,
  },
  {
    href: "/semboller",
    title: "Ambalaj İşaretleri",
    badge: `${SYMBOL_COUNT} Sembol`,
    icon: ScanLine,
  },
  {
    href: "/rafim",
    title: "Ürün Rafım (PAO)",
    badge: "PAO & Kara Liste",
    icon: Clock,
  },
] as const;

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
          <Reveal>
            <SectionHeader
              overline="İçerik Sözlüğünden Seçkiler"
              title="Popüler Bileşenler"
              subtitle="Cilt bakım etiketlerinde en sık karşılaşılan etken maddeleri sade Türkçe işlevi, komedojenik derecesi ve güvenlik notlarıyla inceleyin."
              href="/sozluk"
              hrefLabel={ctaWithCount(CTA.showAll, INGREDIENT_COUNT)}
              hrefAriaLabel={`${INGREDIENT_COUNT} bileşenin tamamını sözlükte gör`}
            />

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
                      "group flex h-full min-w-0 flex-col justify-between p-5",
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

                    <h3
                      title={ingredient.trName}
                      className="mt-3 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-brand"
                    >
                      {ingredient.trName}
                    </h3>
                    <p className="mt-0.5 truncate font-mono text-xs text-stone">
                      INCI: {ingredient.inci}
                    </p>

                    <p
                      title={ingredient.role}
                      className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-stone"
                    >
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
          </Reveal>
        </PageContainer>
      </section>

      {/* 2B. KEŞİF BANTI 2: POPÜLER ÜRÜNLERİ TEK TIKLA İNCELE */}
      <section
        aria-label="Popüler ürünleri tek tıkla incele"
        className="bg-canvas py-14 sm:py-16"
      >
        <PageContainer>
          <Reveal>
            <SectionHeader
              overline="Katalogdan Anında Çözümle"
              title="Popüler Ürünleri Tek Tıkla İncele"
              subtitle="Bir ürüne tıkladığınızda gerçek INCI listesi seçili cilt profilinize ve kara listenize göre anında analiz edilir."
              href="/katalog"
              hrefLabel={ctaWithCount(CTA.showAll, PRODUCT_COUNT)}
              hrefAriaLabel={`${PRODUCT_COUNT} ürünlük kataloğun tamamını gör`}
            />

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {popularProducts.map((product) => {
              const { preview, remaining } = formatInciPreview(product.inci, 4);
              return (
                <Link
                  key={product.id}
                  href={`/?product=${product.slug}`}
                  onClick={(e) => {
                    if (
                      e.metaKey ||
                      e.ctrlKey ||
                      e.shiftKey ||
                      e.altKey ||
                      e.button !== 0
                    ) {
                      return;
                    }
                    e.preventDefault();
                    onLoadProduct(product, true);
                  }}
                  className={cardClassName({
                    interactive: true,
                    className:
                      "group flex h-full min-h-[44px] min-w-0 flex-col justify-between p-5 text-left sm:p-6",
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

                    <h3
                      title={product.name}
                      className="mt-2 line-clamp-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-brand sm:text-xl"
                    >
                      {product.name}
                    </h3>

                    <div className="mt-2 inline-flex items-start gap-1.5 text-xs font-medium text-stone">
                      <span
                        aria-hidden="true"
                        className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                      />
                      <span title={product.badge} className="line-clamp-2">
                        {product.badge}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl bg-linen px-3.5 py-2.5">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
                        INCI Önizlemesi
                      </span>
                      <p
                        title={product.inci}
                        className="mt-1 line-clamp-2 font-mono text-[11px] leading-relaxed text-stone"
                      >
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
                      {CTA.analyze}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
            </div>
          </Reveal>
        </PageContainer>
      </section>

      {/* 2C. KEŞİF BANTI 3: KEŞFETMEYE BAŞLAYIN (Bento: 1 büyük + 3 orta + 3 küçük satır içi çip) */}
      <section
        aria-label="Safİçerik araçları ve rehberleri"
        className="border-y border-hairline bg-brand-wash/45 py-14 sm:py-16"
      >
        <PageContainer>
          <Reveal>
            <SectionHeader
              overline="Tüm Platform Araçları"
              title="Keşfetmeye Başlayın"
              subtitle="Etiket çözümlemenin ötesinde ürünleri kıyaslayın, aktif rutin çakışmalarını test edin, muadil arayın ve banyo rafınızdaki PAO sürelerini takip edin."
            />

            {/* 3×3 Tam Dolu Bento Izgarası (lg:grid-cols-3, boş kolon yok; mobilde tek kolon) */}
            <div
              data-testid="home-bento-grid"
              className="mt-8 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3"
            >
            {/* 1 Büyük Kart (2×2): Etiket Analizi */}
            <Link
              href="/#hero-analyzer-card"
              className={cardClassName({
                interactive: true,
                className:
                  "group flex h-full min-w-0 flex-col justify-between p-6 sm:p-7 lg:col-span-2 lg:row-span-2",
              })}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand transition-colors group-hover:bg-brand group-hover:text-surface"
                  >
                    <FlaskConical className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-linen px-3 py-1 font-mono text-[11px] font-medium text-stone">
                    0–100 Cilt Uyumu · {INGREDIENT_COUNT} INCI
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink transition-colors group-hover:text-brand sm:text-[28px]">
                  Etiket Analizi
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone sm:text-[15px]">
                  Katalogdan canlı arayın, ürün arkasını tarayıcı içi OCR
                  kamerayla okutun ya da INCI listesini yapıştırıp ilk 5 ANA
                  bileşen ağırlıklı şeffaf raporu saniyeler içinde görün.
                </p>

                <ul
                  aria-label="Etiket analizi giriş yöntemleri"
                  className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                >
                  <li className="flex items-center gap-2.5 rounded-xl bg-linen px-3.5 py-2.5 text-xs font-medium text-ink">
                    <Search
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>Ürün &amp; INCI Ara</span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl bg-linen px-3.5 py-2.5 text-xs font-medium text-ink">
                    <Camera
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>Cihaz İçi OCR</span>
                  </li>
                  <li className="flex items-center gap-2.5 rounded-xl bg-linen px-3.5 py-2.5 text-xs font-medium text-ink">
                    <FileText
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>INCI Yapıştır</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand sm:text-sm">
                <span className="underline-offset-4 group-hover:underline">
                  {CTA.analyze}
                </span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>

            {/* Orta 1: Katalog & Markalar */}
            <Link
              href="/katalog"
              className={cardClassName({
                interactive: true,
                className:
                  "group flex h-full min-w-0 flex-col justify-between p-5 sm:p-6",
              })}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand transition-colors group-hover:bg-brand group-hover:text-surface"
                  >
                    <LayoutGrid className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone">
                    {PRODUCT_COUNT} Ürün · {BRAND_COUNT} Marka
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-semibold text-ink transition-colors group-hover:text-brand">
                  Katalog &amp; Markalar
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone sm:text-sm">
                  Türkiye pazarındaki popüler kozmetik ve dermokozmetik
                  ürünlerini marka, kategori veya etken maddeye göre filtreleyin.
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                <span className="underline-offset-4 group-hover:underline">
                  {CTA.openTool}
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>

            {/* Orta 2: Kıyasla + Muadil */}
            <Card
              interactive
              className="group relative flex h-full min-w-0 flex-col justify-between p-5 sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand transition-colors group-hover:bg-brand group-hover:text-surface"
                  >
                    <ArrowLeftRight className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone">
                    Yan Yana &amp; Benzerlik %
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                  <Link
                    href="/kiyasla"
                    className="block rounded-lg transition-colors group-hover:text-brand after:absolute after:inset-0 after:z-10 after:rounded-2xl after:content-['']"
                  >
                    Kıyasla &amp; Muadil Bul
                  </Link>
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone sm:text-sm">
                  İki formülün uyum skorunu ve farklarını yan yana görün ya da
                  ağırlıklı aktif örtüşmesiyle en yakın muadilleri keşfedin.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <Link
                  href="/kiyasla?mode=dupe"
                  className="relative z-20 inline-flex min-h-[44px] items-center gap-1 rounded-full bg-linen px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-wash hover:text-brand lg:min-h-0"
                >
                  <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  <span>{CTA.dupes}</span>
                </Link>

                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand"
                >
                  <span>{CTA.compare}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Card>

            {/* Orta 3: Rutin Kontrolü */}
            <Link
              href="/rutin"
              className={cardClassName({
                interactive: true,
                className:
                  "group flex h-full min-w-0 flex-col justify-between p-5 sm:p-6",
              })}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand transition-colors group-hover:bg-brand group-hover:text-surface"
                  >
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone">
                    {CLASH_COUNT} Kural
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-semibold text-ink transition-colors group-hover:text-brand">
                  Rutin Kontrolü
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone sm:text-sm">
                  Retinol, AHA/BHA, C vitamini ve peptit gibi güçlü aktiflerin
                  aynı rutinde çakışıp çakışmadığını test edin.
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                <span className="underline-offset-4 group-hover:underline">
                  {CTA.routine}
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>

            {/* 3 Küçük Satır İçi Çip (Row 3, Cols 2–3: lg:col-span-2) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2">
              {BENTO_INLINE_CHIPS.map((chip) => {
                const Icon = chip.icon;
                return (
                  <Link
                    key={chip.href}
                    href={chip.href}
                    className={cardClassName({
                      interactive: true,
                      className:
                        "group flex h-full min-h-[44px] min-w-0 flex-col justify-between p-4 sm:p-5",
                    })}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand transition-colors group-hover:bg-brand group-hover:text-surface"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-stone transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="mt-4">
                      <h3 className="font-display text-base font-semibold text-ink transition-colors group-hover:text-brand">
                        {chip.title}
                      </h3>
                      <span className="mt-1 inline-block rounded-full bg-linen px-2.5 py-0.5 font-mono text-[11px] font-medium text-stone">
                        {chip.badge}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
            </div>
          </Reveal>
        </PageContainer>
      </section>
    </>
  );
}
