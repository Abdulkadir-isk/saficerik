import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Calculator,
  CalendarClock,
  Droplets,
  ExternalLink,
  FlaskConical,
  Lock,
  Sparkles,
  Wind,
} from "lucide-react";
import Card from "@/components/ui/Card";
import Disclosure from "@/components/ui/Disclosure";
import PageContainer from "@/components/ui/PageContainer";
import SectionHeader from "@/components/ui/SectionHeader";
import { CTA, ctaWithCount } from "@/lib/cta";
import { DATA_LAST_UPDATED } from "@/lib/site";
import { SITE_STATS } from "@/lib/siteStats";

export const metadata: Metadata = {
  title: "Bilimsel Kaynaklar ve Referans Çerçevesi",
  description:
    "Safİçerik Türkçe INCI sözlüğünün dayandığı uluslararası kozmetik güvenlilik otoriteleri (CosIng, SCCS, CIR, PubChem, ECHA) ve sınıflandırma ilkeleri.",
  alternates: {
    canonical: "/kaynaklar",
  },
};

const AUTHORITIES = [
  {
    shortName: "CosIng",
    name: "Avrupa Komisyonu CosIng (Cosmetic Ingredient Database)",
    url: "https://ec.europa.eu/growth/tools-databases/cosing/",
    domain: "ec.europa.eu",
    description:
      "Avrupa Birliği kozmetik mevzuatı (EC 1223/2009 Ek II–VI), AB (EU) 2023/1545 (80+ beyan zorunlu koku alerjeni) ve AB (EU) 2024/996 (retinol sınırları) kapsamındaki resmi INCI adları, işlevler ve kısıtlama ekleri için ana terminoloji referansı.",
  },
  {
    shortName: "SCCS",
    name: "SCCS (Scientific Committee on Consumer Safety)",
    url: "https://health.ec.europa.eu/scientific-committees/scientific-committee-consumer-safety-sccs_en",
    domain: "health.ec.europa.eu",
    description:
      "Avrupa Komisyonu'na bağlı bağımsız bilimsel kurulun koruyucular, UV filtreleri, retinoidler ve koku alerjenleri üzerine yayımladığı toksikolojik güvenlilik görüşleri.",
  },
  {
    shortName: "CIR",
    name: "CIR (Cosmetic Ingredient Review)",
    url: "https://www.cir-safety.org/",
    domain: "cir-safety.org",
    description:
      "Kozmetik bileşenlerin klinik tolerans, duyarlılık ve güvenli kullanım sınırlarına yönelik bağımsız uzman panel değerlendirmeleri.",
  },
  {
    shortName: "PubChem",
    name: "PubChem (NIH)",
    url: "https://pubchem.ncbi.nlm.nih.gov/",
    domain: "pubchem.ncbi.nlm.nih.gov",
    description:
      "ABD Ulusal Sağlık Enstitüleri (NIH) tarafından sürdürülen açık kimya veritabanı; eş anlamlı adlar (alias), kimyasal sınıf ve yapısal tanımlamaların doğrulanmasında kullanılır.",
  },
  {
    shortName: "ECHA",
    name: "ECHA (European Chemicals Agency)",
    url: "https://echa.europa.eu/",
    domain: "echa.europa.eu",
    description:
      "Avrupa Kimyasallar Ajansı'nın REACH ve CLP sınıflandırma kayıtları; cilt duyarlılaştırıcılar, tahriş profilleri ve düzenleyici kısıtlamalar için referans alınır.",
  },
] as const;

const PRIMARY_AUTHORITIES = AUTHORITIES.slice(0, 4);
const EXTRA_AUTHORITIES = AUTHORITIES.slice(4);

const CLASSIFICATION_PRINCIPLES = [
  {
    title: "Komedojenik 0–5 Ölçeği",
    icon: Droplets,
    accentClass: "bg-brand-wash text-brand",
    body: "Her bileşen literatürdeki gözenek tıkama eğilimine göre 0 (gözenek tıkamayan) ile 5 (yüksek tıkanıklık potansiyeli) arasında puanlanır. Yağlı ve akneye eğilimli profilde 3/5 orta dikkat, 4–5/5 ise yüksek dikkat uyarısı üretir; ilk 5 ANA bileşende ağırlık artar.",
  },
  {
    title: "AB (EU) 2023/1545 — 80+ Beyan Zorunlu Koku Alerjeni",
    icon: Wind,
    accentClass: "bg-caution-wash text-caution",
    body: "Sentetik veya doğal kaynaklı parfümler (Parfum / Fragrance) ile AB 1223/2009 Ek III ve (EU) 2023/1545 kapsamında durulanmayan ürünlerde %0,001, durulanan ürünlerde %0,01 üzerinde etikette beyan edilmesi gereken 80+ koku alerjeni ve uçucu yağ koku bayrağıyla izlenir. Çoklu alerjen beyanlarının skoru yapay sıfırlamaması için orta riskli koku grubunda −13 temel ceza tavanı uygulanırken tüm maddeler şeffaf biçimde listelenir.",
  },
  {
    title: "Kurutucu Alkol vs. Faydalı Yağ Alkolü Ayrımı",
    icon: Sparkles,
    accentClass: "bg-safe-wash text-safe",
    body: "Bariyerden nem çekebilen uçucu alkoller (Alcohol Denat., SD Alcohol, Isopropyl Alcohol) ile cildi yumuşatan ve emülsiyonu dengeleyen yağ alkolleri (Cetyl Alcohol, Cetearyl Alcohol, Stearyl Alcohol, Behenyl Alcohol) kesin biçimde ayrılır; faydalı yağ alkolleri kurutucu alkol uyarısı tetiklemez.",
  },
  {
    title: "Hamilelik, Emzirme ve AB (EU) 2024/996 Retinoid İhtiyatlılığı",
    icon: Baby,
    accentClass: "bg-terracotta-wash text-terracotta-ink",
    body: "Hamilelik profilindeki işaretlemeler kesin tıbbi yasak değil, ihtiyatlılık temelli bir 'kullanmadan önce hekime danışın' uyarısıdır. Retinol ve Retinal genel ciltte SCCS ve AB (EU) 2024/996 (yüz %0,3 / vücut %0,05 retinol eşdeğeri) çerçevesinde orta dikkat ve hassas cilt uyarısıyla; hamilelik profilinde ise yüksek dikkat (−26) ile ele alınır. Mineral UV filtreleri (Zinc Oxide, Titanium Dioxide) ve Bakuchiol güvenli gruptadır.",
  },
] as const;

export default function KaynaklarPage() {
  const { ingredientCount } = SITE_STATS;

  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      {/* 1. Sayfa Başlığı */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <SectionHeader
          as="h1"
          overline="Bilimsel Referans Çerçevesi"
          title="Bilimsel Kaynaklar ve Referans Çerçevesi"
          subtitle="Safİçerik Türkçe INCI sözlüğü, pazarlama söylemleri yerine uluslararası kozmetik güvenlilik otoritelerinin açık kayıtları ve şeffaf sınıflandırma ilkeleri temel alınarak derlenir."
          href="/sozluk"
          hrefLabel={ctaWithCount(CTA.showAll, ingredientCount)}
          hrefAriaLabel={`${ingredientCount} bileşeni sözlükte incele`}
        />
      </header>

      {/* 2. Uluslararası Otoriteler (İlk 4 açık + kalan kaynaklar Disclosure) */}
      <section aria-labelledby="otoriteler-baslik" className="mt-8 sm:mt-10">
        <SectionHeader
          overline="Birincil Referanslar"
          title="Referans Alınan Uluslararası Otoriteler"
          titleId="otoriteler-baslik"
        />

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PRIMARY_AUTHORITIES.map((authority) => (
            <Card
              as="article"
              key={authority.shortName}
              className="flex h-full flex-col justify-between p-5 sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-brand">
                    {authority.shortName}
                  </span>
                  <span className="font-mono text-[11px] text-stone">
                    {authority.domain}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
                  {authority.name}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-stone">
                  {authority.description}
                </p>
              </div>

              <div className="mt-5 border-t border-hairline/70 pt-3.5">
                <a
                  href={authority.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
                >
                  <span>Resmi Kaynağı Ziyaret Et</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </Card>
          ))}
        </div>

        {EXTRA_AUTHORITIES.length > 0 && (
          <Disclosure
            className="mt-5"
            summary={
              <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
                <span className="font-display text-base font-semibold text-ink sm:text-lg">
                  Diğer {EXTRA_AUTHORITIES.length} kaynak
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {EXTRA_AUTHORITIES.map((authority) => (
                    <span
                      key={authority.shortName}
                      className="rounded-full bg-brand-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-brand"
                    >
                      {authority.shortName}
                    </span>
                  ))}
                </div>
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {EXTRA_AUTHORITIES.map((authority) => (
                <article
                  key={authority.shortName}
                  className="flex h-full flex-col justify-between rounded-xl bg-linen p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-brand-wash px-2.5 py-0.5 font-mono text-xs font-semibold text-brand">
                        {authority.shortName}
                      </span>
                      <span className="font-mono text-[11px] text-stone">
                        {authority.domain}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
                      {authority.name}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-stone">
                      {authority.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-hairline/70 pt-3.5">
                    <a
                      href={authority.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
                    >
                      <span>Resmi Kaynağı Ziyaret Et</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </Disclosure>
        )}
      </section>

      {/* 3. Sınıflandırma İlkeleri (Ayrı Disclosure) */}
      <section aria-labelledby="ilkeler-baslik" className="mt-10 sm:mt-12">
        <Disclosure
          summary={
            <div className="flex flex-wrap items-center justify-between gap-2 pr-2">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Editöryal Standartlar
                </span>
                <h2
                  id="ilkeler-baslik"
                  className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                >
                  Sınıflandırma İlkeleri
                </h2>
              </div>
              <span className="rounded-full bg-linen px-3 py-1 font-mono text-xs font-semibold text-stone">
                {CLASSIFICATION_PRINCIPLES.length} ilke
              </span>
            </div>
          }
        >
          <p className="max-w-3xl text-sm leading-relaxed text-stone sm:text-[15px]">
            Bileşen monografları ve risk etiketleri oluşturulurken sık
            karıştırılan kimyasal gruplar aşağıdaki ölçütlerle ayrıştırılır.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {CLASSIFICATION_PRINCIPLES.map((principle) => {
              const Icon = principle.icon;
              return (
                <article
                  key={principle.title}
                  className="h-full rounded-xl bg-linen p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${principle.accentClass}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-ink">
                        {principle.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-stone">
                        {principle.body}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Disclosure>
      </section>

      {/* 4. Veri Güncelliği */}
      <section aria-labelledby="guncellik-baslik" className="mt-10">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-linen px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                <CalendarClock
                  className="h-3.5 w-3.5 text-brand"
                  aria-hidden="true"
                />
                <span>Veri Güncelliği &amp; İzlenebilirlik</span>
              </div>
              <h2
                id="guncellik-baslik"
                className="mt-3 font-display text-2xl font-semibold text-ink"
              >
                Kademeli Kaynak Bağlama ve Periyodik Gözden Geçirme
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-stone">
                Veritabanındaki{" "}
                <span className="font-mono font-medium text-ink">
                  {ingredientCount}
                </span>{" "}
                tekil bileşen kaydı otomatik bütünlük testlerinden geçirilerek
                yayınlanır. Üretilen skorlar resmi bir devlet onayı değil, resmi
                CosIng, PubChem ve SCCS bileşen verilerine dayalı açık ve
                deterministik bir bileşen risk indeksidir.
              </p>

              <Disclosure
                variant="subtle"
                className="mt-4"
                summary={
                  <span className="text-xs font-semibold text-ink sm:text-sm">
                    Kaynak bağlama süreci hakkında
                  </span>
                }
              >
                <p className="text-sm leading-relaxed text-stone">
                  Her bileşen monografı için bireysel bilimsel kaynak
                  bağlantıları ve son inceleme tarihleri kademeli olarak
                  eklenmektedir.
                </p>
              </Disclosure>
            </div>

            <div className="shrink-0 rounded-xl bg-linen px-5 py-4">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                Son Veri Güncellemesi
              </span>
              <time
                dateTime={DATA_LAST_UPDATED}
                className="mt-1 block font-mono text-2xl font-semibold tabular-nums text-ink"
              >
                {DATA_LAST_UPDATED}
              </time>
              <span className="mt-1 block text-xs text-stone">
                Doğrulanmış statik sürüm
              </span>
            </div>
          </div>
        </Card>
      </section>

      {/* 5. İlgili Sayfalar */}
      <nav
        aria-label="İlgili şeffaflık ve rehber sayfaları"
        className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <Link
          href="/hakkinda"
          className="group rounded-2xl border border-hairline bg-surface p-5 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-card-hover"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-wash text-brand">
              <Calculator className="h-4 w-4" aria-hidden="true" />
            </div>
            <ArrowRight
              className="h-4 w-4 text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          <h3 className="mt-3.5 font-display text-lg font-semibold text-ink group-hover:text-brand">
            Hakkında &amp; Metodoloji
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
            0–100 cilt uyumu algoritmasının tüm kuralları ve skor bantları.
          </p>
        </Link>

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
            Gizlilik Politikası
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
            Hesapsız kullanım, cihaz içi OCR ve yerel veri saklama ilkeleri.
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
            İçerik Sözlüğü
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
            Tüm {ingredientCount} bileşenin Türkçe açıklamalarını arayın.
          </p>
        </Link>
      </nav>
    </PageContainer>
  );
}
