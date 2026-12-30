import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageContainer from "@/components/ui/PageContainer";
import {
  getProductsByIngredient,
  paginateList,
  remainingCount,
} from "@/lib/catalog";
import { CTA, ctaWithCount } from "@/lib/cta";
import { getAllIngredients, getIngredientBySlug } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import type { RiskLevel } from "@/lib/types";

interface IngredientPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllIngredients().map((ingredient) => ({
    slug: ingredient.slug,
  }));
}

export async function generateMetadata({
  params,
}: IngredientPageProps): Promise<Metadata> {
  const { slug } = await params;
  const ingredient = getIngredientBySlug(slug);

  if (!ingredient) {
    return {
      title: "İçerik Bulunamadı",
    };
  }

  return {
    title: {
      absolute: `${ingredient.trName} (${ingredient.inci}) Nedir, Ne İşe Yarar? | Safİçerik`,
    },
    description: `${ingredient.trName} (${ingredient.inci}) ne işe yarar, cilde uygun mu (${ingredient.comedogenic}/5 komedojenik) ve hamilelik/emzirmede nasıl değerlendirilir? ${ingredient.note}`,
    alternates: {
      canonical: `/icerik/${ingredient.slug}`,
    },
  };
}

function getRiskSemanticMeta(risk: RiskLevel) {
  if (risk === "high") {
    return {
      label: "Yüksek Dikkat",
      detail: "Kullanım sıklığı ve cilt toleransı gözetilmeli",
      dotClass: "bg-risk",
      textClass: "text-risk",
    };
  }
  if (risk === "med") {
    return {
      label: "Orta Dikkat",
      detail: "Hassas cilt profillerinde kontrollü kullanılmalı",
      dotClass: "bg-caution",
      textClass: "text-caution",
    };
  }
  return {
    label: "Düşük Risk · Güvenli",
    detail: "Genel kozmetik oranlarında cilt bariyeriyle uyumlu",
    dotClass: "bg-safe",
    textClass: "text-safe",
  };
}

function getComedogenicNote(score: number): string {
  if (score === 0) return "Gözenek tıkamaz (0/5)";
  if (score <= 2) return "Düşük gözenek tıkama olasılığı";
  if (score === 3) return "Orta düzey komedojenik potansiyel";
  return "Yağlı ve akneli ciltte gözenek tıkayabilir";
}

export default async function IngredientDetailPage({
  params,
}: IngredientPageProps) {
  const { slug } = await params;
  const ingredient = getIngredientBySlug(slug);

  if (!ingredient) {
    notFound();
  }

  const relatedProducts = getProductsByIngredient(ingredient.slug);
  const visibleRelatedProducts = paginateList(relatedProducts, 1, 12);
  const remainingRelatedCount = remainingCount(
    relatedProducts,
    visibleRelatedProducts.length
  );
  const riskMeta = getRiskSemanticMeta(ingredient.risk);
  const pageUrl = `${SITE_URL}/icerik/${ingredient.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        "@id": `${pageUrl}#term`,
        name: ingredient.trName,
        alternateName: [ingredient.inci, ...ingredient.aliases],
        description: ingredient.note,
        url: pageUrl,
        inDefinedTermSet: {
          "@type": "DefinedTermSet",
          name: "Safİçerik Türkçe INCI Sözlüğü",
          url: `${SITE_URL}/sozluk`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Ana Sayfa",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "İçerik Sözlüğü",
            item: `${SITE_URL}/sozluk`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: ingredient.trName,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      <JsonLd data={jsonLd} />
      {/* Üst Dönüş Bağlantısı */}
      <div>
        <Link
          href="/sozluk"
          aria-label="İçerik sözlüğüne dön"
          className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-stone underline-offset-4 transition-colors hover:text-brand hover:underline lg:min-h-0"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>{CTA.back}</span>
        </Link>
      </div>

      {/* 1. Monograf Kimlik Başlığı */}
      <article className="mt-5">
        <header className="border-b border-hairline pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-linen px-3 py-1 text-xs font-medium text-ink">
              {ingredient.category}
            </span>

            {ingredient.fragrance && (
              <span className="rounded-full bg-caution-wash px-3 py-1 text-xs font-semibold text-caution">
                Parfüm / Koku Bileşeni
              </span>
            )}

            {ingredient.dryingAlcohol && (
              <span className="rounded-full bg-caution-wash px-3 py-1 text-xs font-semibold text-caution">
                Kurutucu Uçucu Alkol
              </span>
            )}
          </div>

          <h1 className="mt-4 break-words font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
            {ingredient.trName}
          </h1>

          <p className="mt-2 break-words [overflow-wrap:anywhere] font-mono text-sm text-stone">
            INCI: {ingredient.inci}
          </p>

          {ingredient.aliases.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-stone">
                Etiketteki diğer adları:
              </span>
              {ingredient.aliases.map((alias) => (
                <span
                  key={alias}
                  className="max-w-full break-words [overflow-wrap:anywhere] rounded-full bg-linen px-2.5 py-0.5 font-mono text-xs text-ink"
                >
                  {alias}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* 2 & 3. Klinik Monograf Göstergeleri + Rol & Not Kartı */}
        <Card className="mt-6 p-5 sm:p-7">
          <div className="grid grid-cols-1 divide-y divide-hairline border-b border-hairline pb-7 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {/* Güvenlik & Risk */}
          <div className="pb-6 sm:pb-0 sm:pr-8">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
              Güvenlik &amp; Risk Düzeyi
            </span>
            <div
              className={`mt-2.5 inline-flex items-center gap-2 font-serif text-xl font-medium ${riskMeta.textClass}`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${riskMeta.dotClass}`}
              />
              <span>{riskMeta.label}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone">
              {riskMeta.detail}
            </p>
          </div>

          {/* Komedojenik Puan */}
          <div className="py-6 sm:px-8 sm:py-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
              Komedojenik Derece
            </span>
            <div className="mt-2 flex items-center gap-3">
              <span
                className={`font-mono text-3xl font-semibold tracking-tight ${
                  ingredient.comedogenic >= 4
                    ? "text-risk"
                    : ingredient.comedogenic === 3
                      ? "text-caution"
                      : "text-ink"
                }`}
              >
                {ingredient.comedogenic}/5
              </span>
              <div
                className="flex items-center gap-1"
                aria-label={`Komedojenik gözenek tıkama derecesi: 5 üzerinden ${ingredient.comedogenic}`}
              >
                {[1, 2, 3, 4, 5].map((step) => {
                  const filled = step <= ingredient.comedogenic;
                  const toneClass =
                    ingredient.comedogenic >= 4
                      ? "bg-risk"
                      : ingredient.comedogenic === 3
                        ? "bg-caution"
                        : "bg-safe";

                  return (
                    <span
                      key={step}
                      className={
                        filled
                          ? `h-2 w-4 rounded-full ${toneClass}`
                          : "h-2 w-2 rounded-full border border-field bg-transparent"
                      }
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone">
              {getComedogenicNote(ingredient.comedogenic)}
            </p>
          </div>

          {/* Hamilelik & Emzirme */}
          <div className="pt-6 sm:pl-8 sm:pt-0">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
              Hamilelik &amp; Emzirme
            </span>
            <div
              className={`mt-2.5 inline-flex items-center gap-2 font-serif text-xl font-medium ${
                ingredient.pregnancySafe ? "text-safe" : "text-risk"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  ingredient.pregnancySafe ? "bg-safe" : "bg-risk"
                }`}
              />
              <span>
                {ingredient.pregnancySafe
                  ? "Hamile Dostu"
                  : "Dikkat / Hekime Danışın"}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone">
              {ingredient.pregnancySafe
                ? "Genel kozmetik kullanım oranlarında güvenli kabul edilir"
                : "Hamilelik/emzirmede dikkat: kullanmadan önce hekime danışın"}
            </p>
          </div>
        </div>

          {/* 3. Formüldeki Rolü & Detaylı Kullanım Notu */}
          <div className="grid grid-cols-1 gap-8 pt-7 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Formüldeki Rolü
              </span>
              <p className="mt-2 font-serif text-2xl font-medium leading-snug text-brand">
                {ingredient.role}
              </p>
            </div>

            <div className="lg:col-span-8">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                Cilde Etkisi &amp; Kullanım Notu
              </span>
              <div className="mt-2.5 rounded-xl bg-linen p-4 sm:p-5">
                <p className="text-sm leading-relaxed text-ink sm:text-base">
                  {ingredient.note}
                </p>
                <p className="mt-3 text-xs text-stone">
                  Bu analiz tıbbi tavsiye yerine geçmez.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* 3b. Bilimsel Kaynaklar ve Doğrulama */}
        {ingredient.sources && ingredient.sources.length > 0 ? (
          <Card
            as="section"
            aria-labelledby="bilimsel-kaynaklar-baslik"
            className="mt-6 p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                    Doğrulanmış Referanslar
                  </span>
                  <h2
                    id="bilimsel-kaynaklar-baslik"
                    className="mt-0.5 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                  >
                    Bilimsel Kaynaklar ve Doğrulama
                  </h2>
                </div>
              </div>

              {ingredient.lastReviewed && (
                <span className="inline-flex items-center rounded-full bg-linen px-3 py-1 font-mono text-xs tabular-nums text-stone">
                  Son inceleme:{" "}
                  <time
                    dateTime={ingredient.lastReviewed}
                    className="ml-1 font-medium text-ink"
                  >
                    {ingredient.lastReviewed}
                  </time>
                </span>
              )}
            </div>

            <ul className="mt-4 space-y-2.5">
              {ingredient.sources.map((source, index) => (
                <li
                  key={`${source.url ?? source.title}-${index}`}
                  className="flex flex-col justify-between gap-2 rounded-xl bg-linen px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  {source.url ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-[44px] items-center gap-2 break-words text-sm font-semibold text-ink underline-offset-4 transition-colors hover:text-brand hover:underline lg:min-h-0"
                    >
                      <span>{source.title}</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-brand transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <span className="break-words text-sm font-semibold text-ink">
                      {source.title}
                    </span>
                  )}

                  {source.accessedAt && (
                    <span className="shrink-0 font-mono text-xs tabular-nums text-stone">
                      Erişim:{" "}
                      <time dateTime={source.accessedAt}>
                        {source.accessedAt}
                      </time>
                    </span>
                  )}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline/70 pt-3.5">
              <p className="text-xs text-stone">
                Kimyasal kimlik ve sınıflandırma kayıtları uluslararası açık
                veritabanlarıyla doğrulanır.
              </p>
              <Link
                href="/kaynaklar"
                className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
              >
                <span>Tüm referans otoritelerini incele</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Card>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs leading-relaxed text-stone">
            <span>
              Bu bileşen için bireysel kaynakça doğrulaması devam ediyor —
            </span>
            <Link
              href="/kaynaklar"
              className="group inline-flex min-h-[44px] items-center gap-1 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
            >
              <span>Referans çerçevesini inceleyin</span>
              <ArrowRight
                className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        )}
      </article>

      {/* 4. Bu Maddeyi İçeren Katalog Ürünleri */}
      <section
        aria-label={`${ingredient.trName} içeren ürünler`}
        className="mt-12"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              Bu Maddeyi İçeren Katalog Ürünleri
            </h2>
            <p className="mt-1 text-xs text-stone sm:text-sm">
              Katalogda <strong className="text-ink">{ingredient.trName}</strong>{" "}
              ({ingredient.inci}) bulunduran ürünleri tek tıkla analiz masasına
              taşıyın.
            </p>
          </div>
          <span className="font-mono text-xs text-stone">
            {relatedProducts.length} kayıtlı ürün
          </span>
        </div>

        {relatedProducts.length === 0 ? (
          <Card className="p-6 sm:p-8">
            <p className="text-sm text-stone">
              Kayıtlı katalog ürünlerinde bu bileşen henüz yer almıyor;
              elinizdeki herhangi bir ürünün içindekiler metnini yapıştırarak
              kendi cilt profilinize göre anında çözümleyebilirsiniz.
            </p>
            <Link
              href="/"
              aria-label="Etiket analizine git"
              className="group mt-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep lg:min-h-0 lg:min-w-0"
            >
              <span>{CTA.analyze}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Card>
        ) : (
          <>
            <ul className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-6">
              {visibleRelatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  as="li"
                  product={product}
                  showInciPreview={false}
                  headingAs="h3"
                />
              ))}
            </ul>

            {remainingRelatedCount > 0 && (
              <div className="mt-7 flex flex-col items-center gap-2">
                <Button
                  as="a"
                  href={`/katalog?icerik=${ingredient.slug}`}
                  variant="secondary"
                  size="lg"
                  aria-label={`${ingredient.trName} içeren tüm ${relatedProducts.length} ürünü katalogda göster`}
                  iconRight={
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  }
                >
                  {ctaWithCount(CTA.showAll, relatedProducts.length)}
                </Button>
                <span className="font-mono text-xs text-stone">
                  {visibleRelatedProducts.length} / {relatedProducts.length} ürün
                  gösterildi
                </span>
              </div>
            )}
          </>
        )}
      </section>

      {/* 5. Sözlük Dönüş Kartı */}
      <Card className="mt-12 flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center">
        <span className="text-xs text-stone sm:text-sm">
          Diğer kozmetik etken maddelerinin Türkçe monografilerini de incelemek
          ister misiniz?
        </span>
        <Link
          href="/sozluk"
          aria-label="Tüm içerik sözlüğünü gör"
          className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:underline sm:text-sm lg:min-h-0"
        >
          <span>{CTA.showAll}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </Card>
    </PageContainer>
  );
}
