import Link from "next/link";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  SKIN_PROFILE_LABELS,
  type ScoredIngredientItem,
  type ScoreResult,
} from "@/lib/types";

interface ReportCardProps {
  result: ScoreResult;
  sourceTitle?: string | null;
}

function getScoreBadgeConfig(score: number) {
  if (score >= 85) {
    return {
      ringColor: "#2E7D5B",
      badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
      scoreTextClass: "text-emerald-800",
      Icon: ShieldCheck,
    };
  }
  if (score >= 75) {
    return {
      ringColor: "#4C8C64",
      badgeClass: "border-emerald-200/80 bg-emerald-50/70 text-emerald-800",
      scoreTextClass: "text-[#3D1E2E]",
      Icon: CheckCircle2,
    };
  }
  if (score >= 55) {
    return {
      ringColor: "#C97A2B",
      badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
      scoreTextClass: "text-amber-800",
      Icon: AlertTriangle,
    };
  }
  return {
    ringColor: "#9B2242",
    badgeClass: "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]",
    scoreTextClass: "text-[#9B2242]",
    Icon: ShieldAlert,
  };
}

function getItemRiskBadge(item: ScoredIngredientItem) {
  if (!item.matched || !item.ingredient) {
    return {
      label: "Veritabanı Dışı",
      className: "border-[#E8C5C8] bg-[#FAF5F2] text-[#6E495A]",
    };
  }

  if (item.effectiveRisk === "high") {
    return {
      label: "Yüksek Dikkat",
      className: "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]",
    };
  }

  if (item.effectiveRisk === "med" || item.group === "caution") {
    return {
      label: "Orta Dikkat",
      className: "border-amber-300 bg-amber-50 text-amber-900",
    };
  }

  if (item.group === "beneficial") {
    return {
      label: "Faydalı • Düşük Risk",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }

  return {
    label: "Temel • Güvenli",
    className: "border-[#E8C5C8] bg-[#F4E7E6] text-[#3D1E2E]",
  };
}

function formatFallbackTitle(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((word) =>
      word.length > 1
        ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        : word
    )
    .join(" ");
}

export default function ReportCard({ result, sourceTitle }: ReportCardProps) {
  const { score, verdict, profile, fragranceFree, counts, warnings, items } =
    result;

  if (counts.total === 0 || items.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-[#E8C5C8] bg-[#FFFFFF] p-8 text-center shadow-sm">
        <p className="font-serif text-lg font-semibold text-[#3D1E2E]">
          Ayrıştırılabilir bir içerik maddesi bulunamadı
        </p>
        <p className="mt-1 text-sm text-[#6E495A]">
          Lütfen virgül veya satır sonuyla ayrılmış geçerli bir INCI listesi girip tekrar deneyin.
        </p>
      </section>
    );
  }

  const badgeConfig = getScoreBadgeConfig(score);
  const VerdictIcon = badgeConfig.Icon;

  // SVG Halka (Donut) Grafiği Hesaplamaları
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(counts.total, 1);

  const beneficialLen = (counts.beneficial / safeTotal) * circumference;
  const baseLen = (counts.base / safeTotal) * circumference;
  const cautionLen = (counts.caution / safeTotal) * circumference;

  const beneficialPct = Math.round((counts.beneficial / safeTotal) * 100);
  const basePct = Math.round((counts.base / safeTotal) * 100);
  const cautionPct = Math.round((counts.caution / safeTotal) * 100);

  return (
    <section
      aria-label="İçerik Analiz Raporu"
      className="space-y-5"
    >
      {/* Üst Özet Kartı: 0-100 Skor + SVG Dağılım Halkası */}
      <div className="rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] p-5 shadow-sm sm:p-7">
        {sourceTitle && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E8C5C8]/70 pb-4">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#6E495A]">
              <Sparkles className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
              <span>Analiz Edilen İçerik:</span>
              <strong className="font-semibold text-[#3D1E2E]">
                {sourceTitle}
              </strong>
            </div>
            <span className="font-mono text-xs text-[#6E495A]">
              {counts.matched}/{counts.total} madde eşleşti
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
          {/* Sol: 0-100 Cilt Uyum Skoru */}
          <div className="flex flex-col justify-between gap-4 md:col-span-6 md:border-r md:border-[#E8C5C8]/70 md:pr-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6E495A]">
                Cilt Uyum Skoru
              </span>

              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <div className="flex items-baseline">
                  <span
                    className={`font-mono text-5xl font-bold tracking-tight sm:text-6xl ${badgeConfig.scoreTextClass}`}
                  >
                    {score}
                  </span>
                  <span className="ml-1 font-mono text-lg text-[#6E495A]">
                    /100
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badgeConfig.badgeClass}`}
                >
                  <VerdictIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {verdict}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-3 py-1 text-xs font-medium text-[#3D1E2E]">
                Profil: {SKIN_PROFILE_LABELS[profile]}
              </span>
              {fragranceFree && (
                <span className="rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-3 py-1 text-xs font-medium text-[#C94A6A]">
                  Parfümsüz Filtre Açık
                </span>
              )}
              <span className="rounded-full border border-[#E8C5C8] bg-[#FAF5F2] px-3 py-1 font-mono text-xs text-[#6E495A]">
                İlk {counts.core} ANA bileşen ağırlıklı
              </span>
            </div>
          </div>

          {/* Sağ: Sade SVG Halka / Dağılım Grafiği */}
          <div className="flex flex-col items-center gap-5 sm:flex-row md:col-span-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg
                viewBox="0 0 120 120"
                className="h-full w-full"
                role="img"
                aria-label={`Madde dağılımı: ${counts.beneficial} faydalı, ${counts.base} temel, ${counts.caution} dikkat`}
              >
                {/* Arka plan halkası */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#F4E7E6"
                  strokeWidth="14"
                />

                <g transform="rotate(-90 60 60)">
                  {/* Faydalı Segment */}
                  {counts.beneficial > 0 && (
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="none"
                      stroke="#2E7D5B"
                      strokeWidth="14"
                      strokeDasharray={`${beneficialLen} ${circumference}`}
                      strokeDashoffset={0}
                    />
                  )}

                  {/* Temel Segment */}
                  {counts.base > 0 && (
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="none"
                      stroke="#9E7B8B"
                      strokeWidth="14"
                      strokeDasharray={`${baseLen} ${circumference}`}
                      strokeDashoffset={-beneficialLen}
                    />
                  )}

                  {/* Dikkat Segment */}
                  {counts.caution > 0 && (
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="none"
                      stroke="#C94A6A"
                      strokeWidth="14"
                      strokeDasharray={`${cautionLen} ${circumference}`}
                      strokeDashoffset={-(beneficialLen + baseLen)}
                    />
                  )}
                </g>
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-xl font-bold text-[#3D1E2E]">
                  {counts.total}
                </span>
                <span className="text-[11px] font-medium text-[#6E495A]">
                  Bileşen
                </span>
              </div>
            </div>

            {/* Dağılım Göstergeleri */}
            <div className="w-full flex-1 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-[#E8C5C8]/60 bg-[#FAF5F2] px-3 py-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#2E7D5B]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#3D1E2E]">
                    Faydalı Aktif & Onarıcı
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#3D1E2E]">
                  {counts.beneficial} ({beneficialPct}%)
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E8C5C8]/60 bg-[#FAF5F2] px-3 py-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#9E7B8B]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#3D1E2E]">
                    Temel / Taşıyıcı Baz
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#3D1E2E]">
                  {counts.base} ({basePct}%)
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E8C5C8]/60 bg-[#FDF0F2]/80 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#C94A6A]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#3D1E2E]">
                    Dikkat Gerektiren
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#9B2242]">
                  {counts.caution} ({cautionPct}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Öne Çıkan Uyarılar */}
        <div className="mt-7 border-t border-[#E8C5C8]/80 pt-6">
          <h2 className="font-serif text-lg font-semibold text-[#3D1E2E]">
            Öne Çıkan Uyarılar & Profil Notları
          </h2>

          {warnings.length === 0 ? (
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <p>
                <strong>{SKIN_PROFILE_LABELS[profile]}</strong> profiliniz
                {fragranceFree ? " ve parfümsüz tercihiniz" : ""} için öne çıkan
                bir risk veya uyumsuzluk tespit edilmedi.
              </p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {warnings.map((warn, index) => {
                const isBlacklist = Boolean(warn.isBlacklist);
                const isHigh = warn.severity === "high";
                return (
                  <li
                    key={`${warn.ingredientSlug ?? "warn"}-${index}`}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${
                      isBlacklist
                        ? "border-red-300 bg-red-50 text-red-950"
                        : isHigh
                          ? "border-[#E8C5C8] bg-[#FDF0F2] text-[#3D1E2E]"
                          : "border-[#E8C5C8] bg-[#F4E7E6]/75 text-[#3D1E2E]"
                    }`}
                  >
                    {isBlacklist ? (
                      <Ban
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isHigh ? "text-[#9B2242]" : "text-[#C94A6A]"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-semibold ${
                            isBlacklist
                              ? "text-red-800"
                              : isHigh
                                ? "text-[#9B2242]"
                                : "text-[#3D1E2E]"
                          }`}
                        >
                          {warn.title}
                        </span>
                        {isBlacklist && (
                          <span className="rounded-full border border-red-300 bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-bold text-red-700">
                            -20 PUAN
                          </span>
                        )}
                        {warn.isCore && (
                          <span className="rounded-full border border-[#E8C5C8] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#C94A6A]">
                            ANA BİLEŞEN
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          isBlacklist ? "text-red-900/85" : "text-[#6E495A]"
                        }`}
                      >
                        {warn.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Çift Katmanlı Madde Tablosu */}
      <div className="overflow-hidden rounded-2xl border border-[#E8C5C8] bg-[#FFFFFF] shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E8C5C8] bg-[#FAF5F2]/60 px-6 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#3D1E2E]">
              Çift Katmanlı Bileşen Çözümlemesi
            </h2>
            <p className="mt-0.5 text-xs text-[#6E495A]">
              İlk 5 sıradaki <strong className="text-[#C94A6A]">ANA</strong>{" "}
              maddeler formülün en yoğun kısmını oluşturur. Üstte Türkçe karşılığı,
              altta teknik INCI kodu yer alır.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#E8C5C8] bg-[#FFFFFF] px-3 py-1 font-mono text-xs text-[#6E495A] sm:self-auto">
            <Info className="h-3.5 w-3.5 text-[#C94A6A]" aria-hidden="true" />
            Komedojenik: 0 (Tıkamaz) – 5 (Yüksek)
          </span>
        </div>

        {/* Masaüstü Başlık Satırı */}
        <div className="hidden grid-cols-12 gap-4 border-b border-[#E8C5C8]/80 bg-[#F4E7E6]/50 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#6E495A] md:grid">
          <div className="col-span-1">Sıra</div>
          <div className="col-span-4">Türkçe Ad & INCI</div>
          <div className="col-span-3">İşlev</div>
          <div className="col-span-1 text-center">Komedo</div>
          <div className="col-span-3">Risk & Açıklama</div>
        </div>

        <div className="divide-y divide-[#E8C5C8]/70">
          {items.map((item) => {
            const ing = item.ingredient;
            const riskBadge = getItemRiskBadge(item);
            const comedogenic = ing?.comedogenic;
            const highComedogenic =
              typeof comedogenic === "number" && comedogenic >= 3;

            return (
              <div
                key={`${item.position}-${item.raw}`}
                className={`grid grid-cols-1 gap-3 px-5 py-4 transition-colors hover:bg-[#FAF5F2]/70 sm:px-6 md:grid-cols-12 md:items-start md:gap-4 ${
                  item.blacklisted
                    ? "bg-red-50/55"
                    : item.isCore
                      ? "bg-[#FDF0F2]/25"
                      : ""
                }`}
              >
                {/* 1. Sıra + ANA Rozeti */}
                <div className="flex items-center gap-2 md:col-span-1 md:flex-col md:items-start md:gap-1.5">
                  <span className="font-mono text-xs font-semibold text-[#6E495A]">
                    #{item.position}
                  </span>
                  {item.isCore && (
                    <span
                      title="İlk 5 sırada yer alan yüksek oranlı ana bileşen"
                      className="rounded-md border border-[#E8C5C8] bg-[#FDF0F2] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-[#C94A6A]"
                    >
                      ANA
                    </span>
                  )}
                </div>

                {/* 2. Türkçe Ad Üstte Kalın + Altta Küçük Monospace INCI */}
                <div className="min-w-0 md:col-span-4">
                  <div className="break-words font-semibold text-[#3D1E2E]">
                    {ing ? (
                      <Link
                        href={`/icerik/${ing.slug}`}
                        className="transition-colors hover:text-[#C94A6A] hover:underline"
                      >
                        {ing.trName}
                      </Link>
                    ) : (
                      formatFallbackTitle(item.raw)
                    )}
                  </div>
                  <div className="mt-0.5 break-words font-mono text-xs text-[#6E495A]">
                    INCI: {ing ? ing.inci : item.raw}
                  </div>
                  {ing &&
                    item.matchedBy === "alias" &&
                    ing.inci.toLowerCase() !== item.raw.toLowerCase() && (
                      <div className="mt-0.5 break-words font-mono text-[11px] text-[#6E495A]/80">
                        Etiketteki ad: {item.raw}
                      </div>
                    )}
                </div>

                {/* 3. İşlev */}
                <div className="md:col-span-3">
                  {ing ? (
                    <>
                      <span className="inline-block rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#3D1E2E]">
                        {ing.category}
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-[#6E495A]">
                        {ing.role}
                      </p>
                    </>
                  ) : (
                    <span className="text-xs text-[#6E495A]">
                      Yardımcı formül bileşeni (60 temel INCI sözlüğü dışında)
                    </span>
                  )}
                </div>

                {/* 4. Komedojenik 0/5 */}
                <div className="flex items-center gap-2 md:col-span-1 md:justify-center">
                  <span className="text-xs text-[#6E495A] md:hidden">
                    Komedojenik:
                  </span>
                  {typeof comedogenic === "number" ? (
                    <span
                      className={`inline-flex items-center justify-center rounded-lg border px-2 py-0.5 font-mono text-xs font-semibold ${
                        comedogenic >= 4
                          ? "border-[#E8C5C8] bg-[#FDF0F2] text-[#9B2242]"
                          : highComedogenic
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : "border-[#E8C5C8] bg-[#FAF5F2] text-[#3D1E2E]"
                      }`}
                    >
                      {comedogenic}/5
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-[#6E495A]">
                      —/5
                    </span>
                  )}
                </div>

                {/* 5. Risk & Not Etiketi */}
                <div className="space-y-1.5 md:col-span-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.blacklisted && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-[#FFFFFF]">
                        <Ban className="h-3 w-3" aria-hidden="true" />
                        Kara Listende
                      </span>
                    )}

                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${riskBadge.className}`}
                    >
                      {riskBadge.label}
                    </span>

                    {ing?.fragrance && (
                      <span className="rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-2 py-0.5 text-[10px] font-medium text-[#9B2242]">
                        Parfüm
                      </span>
                    )}
                    {ing?.dryingAlcohol && (
                      <span className="rounded-full border border-[#E8C5C8] bg-[#FDF0F2] px-2 py-0.5 text-[10px] font-medium text-[#9B2242]">
                        Kurutucu Alkol
                      </span>
                    )}
                    {ing && !ing.pregnancySafe && (
                      <span className="rounded-full border border-[#E8C5C8] bg-[#F4E7E6] px-2 py-0.5 text-[10px] font-medium text-[#9B2242]">
                        Hamilelikte Dikkat
                      </span>
                    )}
                  </div>

                  {item.reasons.length > 0 && (
                    <p className="text-xs font-medium text-[#9B2242]">
                      {item.reasons.join(" • ")}
                    </p>
                  )}

                  {ing?.note && (
                    <p className="text-xs leading-relaxed text-[#6E495A]">
                      {ing.note}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
