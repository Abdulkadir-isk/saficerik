import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  FlaskConical,
  Layers,
  Lock,
  Scale,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import Card from "@/components/ui/Card";
import Disclosure from "@/components/ui/Disclosure";
import PageContainer from "@/components/ui/PageContainer";
import { CTA } from "@/lib/cta";
import { SITE_STATS } from "@/lib/siteStats";

export const metadata: Metadata = {
  title: "Hakkında ve Skorlama Metodolojisi",
  description:
    "Safİçerik'in reklamsız, üyeliksiz Türkçe INCI okuryazarlık yaklaşımı ve 0–100 cilt uyumu skorlama algoritmasının şeffaf kuralları.",
  alternates: {
    canonical: "/hakkinda",
  },
};

const PROFILE_RULES = [
  {
    name: "Karma Cilt",
    code: "combo",
    penalties: [
      "Komedojenik 4–5/5 bileşenler: ilk 5 ANA bileşende −12, diğerlerinde −8 puan (T bölgesi tıkanıklık riski).",
      "İlk 5 ANA bileşen arasında yer alan kurutucu uçucu alkol: −10 puan.",
    ],
    synergy:
      "Dengeleyici aktifler (Niacinamide, Hyaluronik Asit, Panthenol, Zinc PCA, Squalane, Centella): ilk 5 sırada +3, diğerlerinde +2 ham sinerji katkısı.",
  },
  {
    name: "Yağlı / Akneye Eğilimli",
    code: "oily",
    penalties: [
      "Komedojenik 4–5/5 bileşenler: ilk 5 ANA bileşende −20, diğerlerinde −15 puan.",
      "Komedojenik 3/5 bileşenler: ilk 5 ANA bileşende −10, diğerlerinde −7 puan.",
    ],
    synergy:
      "Gözenek ve sebum dostu aktifler (Niacinamide, Salisilik Asit, Azelaik Asit, Zinc PCA, Centella): ilk 5 sırada +4, diğerlerinde +2.5 ham sinerji katkısı.",
  },
  {
    name: "Kuru / Hassas",
    code: "dry_sensitive",
    penalties: [
      "Kurutucu uçucu alkol: ilk 5 ANA bileşende −20, diğerlerinde −13 puan.",
      "Parfüm ve beyan zorunlu koku alerjenleri: formül genelinde tek sefer −9 puan.",
      "Güçlü aktif ve arındırıcılar (Retinol, Retinal, Glikolik/Salisilik Asit, Benzoil Peroksit, SLS, Çay Ağacı Yağı): bileşen başına −7 puan.",
    ],
    synergy:
      "Bariyer onarıcı ve yatıştırıcılar (Seramidler, Panthenol, Squalane, Centella, Beta-Glucan, Allantoin, Bisabolol, Gliserin, Shea Yağı): ilk 5 sırada +3.5, diğerlerinde +2 ham sinerji katkısı.",
  },
  {
    name: "Hamilelik / Emzirme",
    code: "pregnant",
    penalties: [
      "Hamilelik/emzirmede ihtiyat gerektiren her tekil bileşen: −26 puan; ilk 5 ANA bileşende 1.35× ağırlıkla −35.1 puan.",
    ],
    synergy:
      "Retinoidler, salisilik asit, benzoil peroksit, alfa arbutin, parabenler ve kimyasal/organik UV filtreleri hekime danışma uyarısı üretir; mineral filtreler (Zinc Oxide, Titanium Dioxide) ve Bakuchiol güvenli gruptadır.",
  },
] as const;

const SCORE_BANDS = [
  {
    range: "85–100",
    label: "Yüksek Cilt Uyumu",
    description:
      "Seçili cilt profili ve tercihlerinizle yüksek uyum gösteren, riskli uyarısı minimal formüller.",
    badgeClass: "bg-safe-wash text-safe",
    dotClass: "bg-safe",
  },
  {
    range: "75–84",
    label: "İyi Uyum",
    description:
      "Genel olarak dengeli ve profilinizle uyumlu; yalnızca hafif dikkat notları barındırabilen formüller.",
    badgeClass: "bg-safe-wash text-safe",
    dotClass: "bg-safe",
  },
  {
    range: "55–74",
    label: "Orta Uyum",
    description:
      "Profilinizle çakışabilen bileşenler içerir. Rapor altında otomatik olarak daha temiz alternatifler önerilir.",
    badgeClass: "bg-caution-wash text-caution",
    dotClass: "bg-caution",
  },
  {
    range: "0–54",
    label: "Düşük Uyum",
    description:
      "Yüksek dikkat gerektiren içerik, koku tercihi veya kara liste çakışması bulunur; temiz alternatif önerilir.",
    badgeClass: "bg-risk-wash text-risk",
    dotClass: "bg-risk",
  },
] as const;

export default function HakkindaPage() {
  const { ingredientCount, productCount, brandCount } = SITE_STATS;

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      {/* Kalıcı Blok 1: Sayfa Başlığı & Safİçerik Nedir? */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Şeffaflık &amp; Skorlama Metodolojisi
        </span>

        <div className="mt-2.5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Hakkında ve Skorlama Metodolojisi
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
              Safİçerik, kozmetik ürünlerin arkasındaki teknik INCI listelerini
              sade Türkçeye çeviren, reklamsız ve üyeliksiz bir içerik
              okuryazarlığı platformudur.
            </p>
          </div>

          <Link
            href="/"
            aria-label="Etiket analizine git"
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
          >
            <span>{CTA.analyze}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </header>

      <section aria-labelledby="nedir-baslik" className="mt-8 sm:mt-10">
        <Card className="p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-wash px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Safİçerik Nedir?</span>
              </div>

              <h2
                id="nedir-baslik"
                className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[28px]"
              >
                Reklamsız, Üyeliksiz ve Gizlilik Odaklı Türkçe INCI Platformu
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
                Kozmetik etiketleri uluslararası{" "}
                <strong className="font-semibold text-ink">INCI</strong>{" "}
                (International Nomenclature of Cosmetic Ingredients) adlarıyla
                yazılır.
              </p>

              {/* Disclosure 1 */}
              <Disclosure
                variant="subtle"
                className="mt-4"
                summary={
                  <span className="text-sm font-semibold text-ink">
                    Platform nasıl çalışır ve neden üyeliksizdir?
                  </span>
                }
              >
                <p className="text-sm leading-relaxed text-stone sm:text-[15px]">
                  Safİçerik, bu teknik listeyi her bileşenin sade Türkçe
                  karşılığı, formüldeki görevi, komedojenik potansiyeli ve cilt
                  profilinize göre olası hassasiyet notlarıyla anlaşılır kılar.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
                  Platformda hesap oluşturma zorunluluğu, sponsorlu skor
                  müdahalesi, reklam ağı veya üçüncü parti izleyici yoktur.
                  Etiket analizleri ve kamera taramaları (OCR) tamamen kendi
                  tarayıcınızda çalışır.
                </p>
              </Disclosure>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              <div className="flex items-center justify-between rounded-xl bg-linen px-4 py-3.5">
                <div>
                  <span className="block text-xs font-medium text-stone">
                    Türkçe INCI Sözlüğü
                  </span>
                  <span className="text-[11px] text-stone">
                    Tekil kozmetik bileşen monografı
                  </span>
                </div>
                <span className="font-mono text-2xl font-semibold tabular-nums text-ink">
                  {ingredientCount}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-linen px-4 py-3.5">
                <div>
                  <span className="block text-xs font-medium text-stone">
                    Referans Ürün Kataloğu
                  </span>
                  <span className="text-[11px] text-stone">
                    %100 sözlük eşleşmeli formül
                  </span>
                </div>
                <span className="font-mono text-2xl font-semibold tabular-nums text-ink">
                  {productCount}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-linen px-4 py-3.5">
                <div>
                  <span className="block text-xs font-medium text-stone">
                    Kapsanan Marka
                  </span>
                  <span className="text-[11px] text-stone">
                    Dermokozmetik &amp; günlük bakım
                  </span>
                </div>
                <span className="font-mono text-2xl font-semibold tabular-nums text-ink">
                  {brandCount}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Kalıcı Blok 2: Açık Algoritma Başlığı + Skor Bantları + Metodoloji Ayrıntıları (8 Disclosure) */}
      <section aria-labelledby="metodoloji-baslik" className="mt-10 sm:mt-12">
        <div className="max-w-3xl">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Açık Algoritma
          </span>
          <h2
            id="metodoloji-baslik"
            className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            0–100 Cilt Uyumu Skoru Nasıl Hesaplanır?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone sm:text-[15px]">
            Skorlar resmi bir devlet onayı değil; resmi CosIng, PubChem ve SCCS
            bileşen verilerine dayalı açık ve deterministik bir bileşen risk
            indeksidir. Aynı INCI listesi, aynı cilt profili ve tercihlerle her
            zaman birebir aynı sonucu üretir.
          </p>
        </div>

        {/* Skor Bantları (Kalıcı Görünür) */}
        <Card className="mt-6 p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-safe" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-ink">
              Skor Bantları Ne Anlama Gelir?
            </h3>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SCORE_BANDS.map((band) => (
              <div
                key={band.range}
                className="flex flex-col justify-between rounded-xl bg-linen p-4"
              >
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${band.badgeClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${band.dotClass}`}
                    />
                    {band.range}
                  </span>
                  <h4 className="mt-2.5 font-display text-base font-semibold text-ink">
                    {band.label}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone sm:text-sm">
                    {band.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Metodoloji Ayrıntıları — Varsayılan Kapalı 8 Disclosure */}
        <div className="mt-6 space-y-3">
          {/* Disclosure 2: Taban Puan */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand">
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                    Taban Puan
                  </h3>
                </div>
                <span className="font-mono text-sm font-semibold text-brand sm:text-base">
                  82 / 100
                </span>
              </div>
            }
          >
            <p className="text-sm leading-relaxed text-stone">
              Aşağıda 0–100 cilt uyumu skorunun tam olarak hangi kurallarla
              hesaplandığını açıkça bulabilirsiniz. Puanlama kara kutu değil; AB
              Kozmetik Tüzüğü (EC 1223/2009 Ek II–VI), AB (EU) 2023/1545 (80+
              koku alerjeni) ve AB (EU) 2024/996 (retinol yüz %0,3 / vücut %0,05
              konsantrasyon sınırı) referanslarıyla kurulan açık adımların
              toplamıdır.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-stone">
              Her formül{" "}
              <span className="font-mono font-medium text-ink">82</span> taban
              puanla başlar. Genel risk katsayıları (yüksek dikkat{" "}
              <span className="font-mono text-ink">−14</span>, orta dikkat{" "}
              <span className="font-mono text-ink">−5</span>), profil kuralları
              ve kişisel tercihler bu puan üzerinden düşülür; faydalı ve
              sinerjik bileşenler ise puanı yukarı taşır.
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-stone">
              <strong className="font-semibold text-ink">
                Çoklu koku alerjeni tavanı (AB 2023/1545 uyumu):
              </strong>{" "}
              Tek bir parfüm bileşiminden gelen birden fazla orta riskli koku
              alerjeni formülde ayrı ayrı beyan edildiğinde ilk koku bileşeni{" "}
              <span className="font-mono text-ink">−5</span>, sonraki her
              benzersiz koku alerjeni{" "}
              <span className="font-mono text-ink">−2</span> (ilk 5 ANA sırada{" "}
              <span className="font-mono text-ink">1.35×</span>) uygulanır ve bu
              gruptan gelen temel ceza en fazla{" "}
              <span className="font-mono font-medium text-ink">−13</span> puanla
              sınırlandırılır. Şeffaflık adına her koku alerjeni raporda yine{" "}
              <strong className="font-semibold text-ink">Dikkat</strong>{" "}
              grubunda açıklamasıyla listelenir.
            </p>
          </Disclosure>

          {/* Disclosure 3: İlk 5 ANA Ağırlığı */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-terracotta-wash text-terracotta-ink">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                    İlk 5 ANA Ağırlığı
                  </h3>
                </div>
                <span className="rounded-full bg-terracotta-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-terracotta-ink">
                  1.35×
                </span>
              </div>
            }
          >
            <p className="text-sm leading-relaxed text-stone">
              INCI listeleri konsantrasyona göre azalan sırada yazılır. Bu
              nedenle ilk 5{" "}
              <span className="font-mono text-terracotta-ink">ANA</span>{" "}
              bileşendeki genel risk ve hamilelik cezaları{" "}
              <span className="font-mono font-medium text-ink">1.35×</span>{" "}
              ağırlıkla, profil bazlı cezalar ise daha yüksek sabit katsayılarla
              hesaplanır.
            </p>
          </Disclosure>

          {/* Disclosure 4: Tekil Uygulama */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linen text-ink">
                    <Scale className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                    Tekil Uygulama
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-stone">
                  1× / bileşen
                </span>
              </div>
            }
          >
            <p className="text-sm leading-relaxed text-stone">
              Aynı bileşen bir etikette birden fazla kez geçse bile (örneğin
              farklı yazım veya kopya satırlar) risk cezası, profil cezası veya
              fayda bonusu yalnızca{" "}
              <strong className="font-semibold text-ink">1 kez</strong>{" "}
              uygulanır; çifte puan kırılmaz.
            </p>
          </Disclosure>

          {/* Disclosure 5: Cilt Profili ve Kişisel Tercih Kuralları */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-wash text-brand">
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                    Cilt Profili ve Kişisel Tercih Kuralları
                  </h3>
                </div>
                <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-xs font-semibold text-stone">
                  {PROFILE_RULES.length} profil
                </span>
              </div>
            }
          >
            <p className="max-w-3xl text-sm leading-relaxed text-stone">
              Aynı krem kuru ciltte yatıştırıcı olurken akneye yatkın ciltte
              gözenek tıkayabilir.
            </p>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-stone">
              Bu yüzden skorlama, seçtiğiniz cilt profiline ve kişisel
              filtrelerinize göre özelleşir.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {PROFILE_RULES.map((profile) => (
                <div
                  key={profile.code}
                  className="flex flex-col justify-between rounded-xl bg-linen p-4 sm:p-5"
                >
                  <div>
                    <h4 className="font-display text-base font-semibold text-ink">
                      {profile.name}
                    </h4>
                    <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-ink">
                      {profile.penalties.map((penalty) => (
                        <li key={penalty} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                          />
                          <span>{penalty}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="mt-3 border-t border-hairline pt-2.5 text-xs leading-relaxed text-stone">
                    {profile.synergy}
                  </p>
                </div>
              ))}
            </div>
          </Disclosure>

          {/* Disclosure 6: Parfümsüz Tercihi */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                  Parfümsüz Tercihi
                </h3>
                <span className="rounded-full bg-risk-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-risk">
                  −20 puan (tek sefer)
                </span>
              </div>
            }
          >
            <p className="text-sm leading-relaxed text-stone">
              Parfümsüz filtresi açıkken formülde parfüm veya AB (EU) 2023/1545
              kapsamındaki 80+ beyan zorunlu koku alerjeninden biri tespit
              edilirse temel koku tavanına ek olarak skordan tek sefer{" "}
              <span className="font-mono font-medium text-ink">−20</span> puan
              düşülür. Kara listenizde zaten bir parfüm kuralı varsa çift ceza
              uygulanmaz.
            </p>
          </Disclosure>

          {/* Disclosure 7: Kişisel Kara Liste */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                  Kişisel Kara Liste
                </h3>
                <span className="rounded-full bg-risk-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-risk">
                  −20 puan / kural
                </span>
              </div>
            }
          >
            <p className="text-sm leading-relaxed text-stone">
              Kara listenizdeki bir kural formülde bir veya birden fazla
              maddeyle eşleşse dahi (örneğin{" "}
              <span className="font-mono text-ink">Parfüm</span> kuralının{" "}
              <span className="font-mono text-ink">Parfum</span> ve{" "}
              <span className="font-mono text-ink">Linalool</span> ile
              eşleşmesi) kural başına yalnızca{" "}
              <strong className="font-semibold text-ink">
                1 kez −20 puan
              </strong>{" "}
              düşülür.
            </p>
          </Disclosure>

          {/* Disclosure 8: Faydalı / Sinerji Bonusu */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-safe-wash text-safe">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                    Faydalı / Sinerji Bonusu
                  </h3>
                </div>
                <span className="rounded-full bg-safe-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-safe">
                  maks. +18
                </span>
              </div>
            }
          >
            <p className="text-sm leading-relaxed text-stone">
              Dikkat uyarısı taşımayan faydalı kategorilerdeki bileşenler (Aktif
              Bileşen, Nemlendirici, Bariyer Onarıcı, Yatıştırıcı, Antioksidan,
              Eksfoliyan, UV Filtresi) ilk 5 sırada{" "}
              <span className="font-mono text-ink">+3.5</span>, diğer sıralarda{" "}
              <span className="font-mono text-ink">+1.5</span> ham puan ekler;
              profil sinerjileri buna ilave edilir.
            </p>
            <div className="mt-3 rounded-xl bg-linen px-4 py-3">
              <p className="font-mono text-xs text-ink">
                Bonus = 18 × (1 − e^(−B / 18)) → Toplam skor 0–100 aralığına
                yuvarlanır.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone">
                Azalan getiri eğrisi sayesinde sırf çok uzun bileşen listesi
                yazarak yapay 100 puan alınması önlenir.
              </p>
            </div>
          </Disclosure>

          {/* Disclosure 9: Güvenilirlik Eşiği */}
          <Disclosure
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-caution-wash text-caution">
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                    Güvenilirlik Eşiği
                  </h3>
                </div>
                <span className="rounded-full bg-caution-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-caution">
                  ≥ %50 &amp; İlk 5 tam
                </span>
              </div>
            }
          >
            <p className="text-sm leading-relaxed text-stone">
              Eksik veriye dayanarak yanıltıcı puan üretmemek için iki katı
              güvenilirlik koşulu uygulanır:
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-ink">
              <li className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-caution"
                />
                <span>
                  Toplam sözlük eşleşme oranı{" "}
                  <span className="font-mono font-medium">%50</span> altındaysa,
                  veya
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-caution"
                />
                <span>
                  İlk 5{" "}
                  <span className="font-mono text-terracotta-ink">ANA</span>{" "}
                  bileşenden en az biri sözlükte yer almıyorsa
                </span>
              </li>
            </ul>
            <p className="mt-2.5 text-sm leading-relaxed text-stone">
              sayısal skor gizlenir; bunun yerine{" "}
              <strong className="font-semibold text-ink">
                &ldquo;Güvenilir skor üretilemedi&rdquo;
              </strong>{" "}
              uyarısı gösterilir ve eşleşmeyen maddeler adıyla listelenir.
            </p>
          </Disclosure>
        </div>
      </section>

      {/* Kalıcı Blok 3: Kapsam ve Sorumluluk Reddi (+ Disclosure 10) */}
      <section aria-labelledby="sorumluluk-baslik" className="mt-10">
        <Card className="border-l-4 border-l-terracotta p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-ink"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta-ink">
                Kapsam ve Sorumluluk Reddi
              </span>
              <h2
                id="sorumluluk-baslik"
                className="mt-1 font-display text-xl font-semibold text-ink"
              >
                İçerik Okuryazarlığı Aracıdır; Tıbbi Tanı Yerine Geçmez
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                Safİçerik skorları resmi bir devlet onayı değil, resmi
                CosIng/PubChem/SCCS bileşen verilerine dayalı açık ve
                deterministik bir bileşen risk indeksidir; yalnızca kozmetik
                etiketlerini daha bilinçli okumanıza yardımcı olmak amacıyla
                hazırlanmıştır.
              </p>

              {/* Disclosure 10 */}
              <Disclosure
                variant="subtle"
                className="mt-4"
                summary={
                  <span className="text-xs font-semibold text-ink sm:text-sm">
                    Tıbbi sınırlar ve uzman görüşü notu
                  </span>
                }
              >
                <p className="text-sm leading-relaxed text-stone">
                  Ürün etiketlerinde tam yüzdeler ve pH değerleri yer
                  almadığından, skorlar dermatolojik muayene, alerji yama testi
                  (patch test), tıbbi tanı veya tedavi önerisi yerine geçmez.
                  Egzama, rozasea, şiddetli akne, alerji öyküsü veya
                  hamilelik/emzirme dönemlerinde mutlaka bir dermatoloji veya
                  kadın hastalıkları uzmanına danışın.
                </p>
              </Disclosure>
            </div>
          </div>
        </Card>
      </section>

      {/* Kalıcı Blok 4: İlgili Sayfalara Geçiş */}
      <nav
        aria-label="İlgili şeffaflık ve rehber sayfaları"
        className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <Link
          href="/gizlilik"
          className="group rounded-2xl border border-hairline bg-surface p-5 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-card-hover"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-wash text-brand">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <ArrowRight
              className="h-4 w-4 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          <h3 className="mt-3.5 font-display text-lg font-semibold text-ink group-hover:text-brand">
            Gizlilik ve Veri Politikası
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
            Hesapsız kullanım, cihaz içi OCR ve yerel veri saklama ilkeleri.
          </p>
        </Link>

        <Link
          href="/kaynaklar"
          className="group rounded-2xl border border-hairline bg-surface p-5 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-card-hover"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-wash text-brand">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
            <ArrowRight
              className="h-4 w-4 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          <h3 className="mt-3.5 font-display text-lg font-semibold text-ink group-hover:text-brand">
            Bilimsel Kaynaklar
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
            CosIng, SCCS, CIR, PubChem ve ECHA referans çerçevesi.
          </p>
        </Link>

        <Link
          href="/sozluk"
          className="group rounded-2xl border border-hairline bg-surface p-5 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-card-hover"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-wash text-brand">
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
            </div>
            <ArrowRight
              className="h-4 w-4 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          <h3 className="mt-3.5 font-display text-lg font-semibold text-ink group-hover:text-brand">
            Türkçe İçerik Sözlüğü
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
            {ingredientCount} kozmetik bileşenin sade Türkçe monografını
            inceleyin.
          </p>
        </Link>
      </nav>
    </PageContainer>
  );
}
