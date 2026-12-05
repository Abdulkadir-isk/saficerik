import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Baby,
  CheckCircle2,
  Droplets,
  FlaskConical,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import ProductSymbolRow from "@/components/ProductSymbolRow";
import {
  getAllIngredients,
  getIngredientBySlug,
  getProductsByIngredient,
} from "@/lib/data";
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
      absolute: `${ingredient.trName} (${ingredient.inci}) Nedir? Cilde Zararlı mı? | Safİçerik`,
    },
    description: `${ingredient.trName} (${ingredient.inci}) ne işe yarar, gözenek tıkar mı (${ingredient.comedogenic}/5) ve hamilelikte güvenli mi? ${ingredient.note}`,
    alternates: {
      canonical: `/icerik/${ingredient.slug}`,
    },
  };
}

function getRiskCardMeta(risk: RiskLevel) {
  if (risk === "high") {
    return {
      label: "Yüksek Dikkat",
      detail: "Kullanım sıklığı ve cilt toleransı gözetilmeli",
      boxClass: "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]",
      Icon: ShieldAlert,
    };
  }
  if (risk === "med") {
    return {
      label: "Orta Dikkat",
      detail: "Hassas cilt profillerinde kontrollü kullanılmalı",
      boxClass: "border-amber-300 bg-amber-50 text-amber-900",
      Icon: AlertTriangle,
    };
  }
  return {
    label: "Düşük Risk • Güvenli",
    detail: "Genel kullanımda cilt bariyeriyle uyumlu",
    boxClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    Icon: ShieldCheck,
  };
}

function getComedogenicNote(score: number): string {
  if (score === 0) return "Gözenek tıkamaz (0/5)";
  if (score <= 2) return "Düşük gözenek tıkama olasılığı";
  if (score === 3) return "Orta düzey komedojenik potansiyel";
  return "Yağlı/akneli ciltte gözenek tıkayabilir";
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
  const riskMeta = getRiskCardMeta(ingredient.risk);
  const RiskIcon = riskMeta.Icon;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Üst Dönüş Bağlantısı */}
      <div>
        <Link
          href="/sozluk"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#6E495A] transition-colors hover:border-[#C94A6A] hover:text-[#C94A6A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>İçerik Sözlüğüne Dön</span>
        </Link>
      </div>

      {/* Üst Kimlik Kartı */}
      <article className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-3 py-1 text-xs font-semibold text-[#3D1E2E]">
            <FlaskConical
              className="h-3.5 w-3.5 text-[#C94A6A]"
              aria-hidden="true"
            />
            {ingredient.category}
          </span>

          {ingredient.fragrance && (
            <span className="rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3 py-1 text-xs font-semibold text-[#9B2242]">
              Parfüm / Koku Bileşeni
            </span>
          )}

          {ingredient.dryingAlcohol && (
            <span className="rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3 py-1 text-xs font-semibold text-[#9B2242]">
              Kurutucu Uçucu Alkol
            </span>
          )}
        </div>

        {/* Üstte Kalın Türkçe Ad + Altında Monospace INCI */}
        <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[#3D1E2E] sm:text-4xl">
          {ingredient.trName}
        </h1>

        <p className="mt-1.5 break-words font-mono text-sm font-medium text-[#6E495A]">
          INCI: {ingredient.inci}
        </p>

        {ingredient.aliases.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-[#6E495A]">
              Etiketlerdeki diğer adları:
            </span>
            {ingredient.aliases.map((alias) => (
              <span
                key={alias}
                className="rounded-md border border-[#E8C5C8]/80 bg-[#FAF5F2] px-2 py-0.5 font-mono text-[11px] text-[#3D1E2E]"
              >
                {alias}
              </span>
            ))}
          </div>
        )}

        {/* Risk / Komedojenik / Hamilelik Rozet Kartları */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* 1. Risk Kartı */}
          <div className={`rounded-xl border p-4 ${riskMeta.boxClass}`}>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-85">
              <RiskIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Güvenlik &amp; Risk</span>
            </div>
            <div className="mt-2 font-serif text-lg font-bold">
              {riskMeta.label}
            </div>
            <p className="mt-1 text-xs opacity-85">{riskMeta.detail}</p>
          </div>

          {/* 2. Komedojenik Skor Kartı */}
          <div
            className={`rounded-xl border p-4 ${
              ingredient.comedogenic >= 4
                ? "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]"
                : ingredient.comedogenic === 3
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E]"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
              <Droplets
                className="h-4 w-4 shrink-0 text-[#C94A6A]"
                aria-hidden="true"
              />
              <span>Komedojenik Puan</span>
            </div>
            <div className="mt-2 font-mono text-2xl font-bold">
              {ingredient.comedogenic}/5
            </div>
            <p className="mt-1 text-xs text-[#6E495A]">
              {getComedogenicNote(ingredient.comedogenic)}
            </p>
          </div>

          {/* 3. Hamilelik Uyumu Kartı */}
          <div
            className={`rounded-xl border p-4 ${
              ingredient.pregnancySafe
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-85">
              <Baby className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hamilelik &amp; Emzirme</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 font-serif text-lg font-bold">
              {ingredient.pregnancySafe ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Hamile Dostu</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Dikkat / Danışılmalı</span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs opacity-85">
              {ingredient.pregnancySafe
                ? "Genel kozmetik oranlarında güvenli kabul edilir"
                : "Hamilelik veya emzirme döneminde hekime danışılmalıdır"}
            </p>
          </div>
        </div>

        {/* Detaylı İşlev ve Kullanım Notu */}
        <div className="mt-7 space-y-4 border-t border-[#E8C5C8]/80 pt-6">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#3D1E2E]">
              Formüldeki Rolü Nedir?
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#C94A6A] sm:text-base">
              {ingredient.role}
            </p>
          </div>

          <div className="rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/80 p-5">
            <h2 className="font-serif text-lg font-semibold text-[#3D1E2E]">
              Cilde Etkisi ve Detaylı Kullanım Notu
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3D1E2E] sm:text-base">
              {ingredient.note}
            </p>
          </div>
        </div>
      </article>

      {/* Bu Maddeyi İçeren Katalog Ürünleri */}
      <section
        aria-label={`${ingredient.trName} içeren ürünler`}
        className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#3D1E2E]">
              Bu Maddeyi İçeren Katalog Ürünleri
            </h2>
            <p className="mt-1 text-xs text-[#6E495A] sm:text-sm">
              Katalogda <strong>{ingredient.trName}</strong> ({ingredient.inci})
              bulunduran ürünleri tek tıkla analiz kutusuna aktarabilirsiniz.
            </p>
          </div>
          <span className="self-start rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-3 py-1 font-mono text-xs font-semibold text-[#3D1E2E] sm:self-auto">
            {relatedProducts.length} Ürün
          </span>
        </div>

        {relatedProducts.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-[#E8C5C8] bg-[#FAF5F2]/70 p-6 text-center">
            <p className="text-sm text-[#6E495A]">
              Başlangıç kataloğumuzdaki örnek ürünlerde bu bileşen yer almıyor;
              ancak elinizdeki herhangi bir ürünün etiketini yapıştırarak anında
              test edebilirsiniz.
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#C94A6A] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9B2242]"
            >
              <span>Etiket Analizcisine Git</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-xl border border-[#E8C5C8] bg-[#FAF5F2]/55 p-4 transition-colors hover:border-[#C94A6A]/80 hover:bg-[#FFFFFF]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/marka/${product.brandSlug}`}
                      className="text-xs font-bold uppercase tracking-wider text-[#C94A6A] hover:text-[#9B2242] hover:underline"
                    >
                      {product.brand}
                    </Link>
                    <Link
                      href={`/kategori/${product.categorySlug}`}
                      className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E] transition-colors hover:border-[#C94A6A]"
                    >
                      {product.category}
                    </Link>
                  </div>

                  <h3 className="mt-2 font-serif text-base font-semibold text-[#3D1E2E]">
                    {product.name}
                  </h3>

                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#6E495A]">
                    <Sparkles
                      className="h-3 w-3 shrink-0 text-[#C94A6A]"
                      aria-hidden="true"
                    />
                    {product.badge}
                  </p>

                  <ProductSymbolRow symbols={product.symbols} />
                </div>

                <div className="mt-4 flex items-center justify-end border-t border-[#E8C5C8]/60 pt-3">
                  <Link
                    href={`/?product=${product.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C94A6A] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9B2242]"
                  >
                    <span>Etiketi Çözümle</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Alt Sözlük Dönüş Bağlantısı */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E8C5C8] bg-[#FDF0F2]/60 px-6 py-4">
        <span className="text-xs font-medium text-[#6E495A] sm:text-sm">
          Diğer kozmetik bileşenlerini de Türkçe olarak incelemek ister misiniz?
        </span>
        <Link
          href="/sozluk"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#C94A6A] hover:text-[#9B2242] sm:text-sm"
        >
          <span>Tüm Sözlük</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
