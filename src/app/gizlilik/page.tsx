import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  HardDrive,
  ScanText,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import Disclosure from "@/components/ui/Disclosure";
import PageContainer from "@/components/ui/PageContainer";
import { CTA } from "@/lib/cta";

export const metadata: Metadata = {
  title: "Gizlilik ve Veri Politikası",
  description:
    "Safİçerik'in hesap, reklam ve izleyici gerektirmeyen gizlilik yaklaşımı; cihaz içi OCR etiket okuma ve tarayıcı yerel veri saklama ilkeleri.",
  alternates: {
    canonical: "/gizlilik",
  },
};

const ASSURANCE_BADGES = [
  "Hesap & Üyelik Yok",
  "Reklam & İzleyici Yok",
  "Fotoğraflar Cihazınızda Kalır",
] as const;

const STORED_DATA_ITEMS = [
  {
    name: "Cilt Profili ve Tercihler",
    storageKey: "saficerik_preferences",
    description:
      "Seçili cilt profili (Karma, Yağlı/Akneli, Kuru/Hassas, Hamilelik/Emzirme) ve Parfümsüz filtresi durumu.",
    manageNote:
      "Analiz ve araç sayfalarındaki profil çubuğundan anında değiştirilebilir; tarayıcı verileriyle sıfırlanabilir.",
  },
  {
    name: "Kişisel Kara Liste",
    storageKey: "saficerik_blacklist",
    description:
      "Formüllerde kaçınmak istediğiniz bileşen kuralları ve özel terimler.",
    manageNote:
      "/rafim sayfasından düzenlenebilir veya tek tıkla silinebilir.",
  },
  {
    name: "Ürün Rafım & PAO Takibi",
    storageKey: "saficerik_shelf",
    description:
      "Eklediğiniz ürünler, açılış tarihleri ve PAO (6M/12M) raf ömrü süreleri.",
    manageNote: "/rafim sayfasından yönetilebilir veya kaldırılabilir.",
  },
] as const;

export default function GizlilikPage() {
  return (
    <PageContainer className="pb-8 pt-8 sm:pt-12">
      {/* 1. Üst Başlık + 3'lü Güvence Şeridi */}
      <header className="border-b border-hairline pb-7 sm:pb-9">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Gizlilik &amp; Veri İlkeleri
        </span>

        <div className="mt-2.5 max-w-3xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Gizlilik ve Veri Politikası
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">
            Safİçerik, kişisel verilerinizi toplamayan ve tüm etiket
            analizlerini doğrudan kendi tarayıcınızda çalıştıran gizlilik odaklı
            bir platformdur.
          </p>
        </div>

        <ul
          aria-label="Temel gizlilik güvenceleri"
          className="mt-5 flex flex-wrap items-center gap-2.5"
        >
          {ASSURANCE_BADGES.map((badge) => (
            <li
              key={badge}
              className="inline-flex items-center gap-1.5 rounded-full bg-safe-wash px-3.5 py-1.5 text-xs font-semibold text-safe"
            >
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{badge}</span>
            </li>
          ))}
        </ul>

        <p
          data-testid="privacy-core-promise"
          className="mt-5 max-w-3xl border-l-2 border-safe py-0.5 pl-4 text-sm leading-relaxed text-ink"
        >
          <strong className="font-semibold">
            Verileriniz cihazınızdan çıkmaz:
          </strong>{" "}
          hesap yoktur, sunucuya hiçbir fotoğraf veya kayıt gönderilmez; cilt
          profili, kara liste ve ürün rafınız yalnızca bu tarayıcıda saklanır.
        </p>
      </header>

      {/* 2–4. 3 Gizlilik Bloğu (Native Disclosure) */}
      <div className="mt-8 space-y-4 sm:mt-10">
        {/* Blok 1: Verileriniz Nasıl İşlenir? */}
        <section aria-labelledby="nasil-islenir-baslik">
          <Disclosure
            summary={
              <div className="pr-2">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Çalışma Modeli
                </span>
                <h2
                  id="nasil-islenir-baslik"
                  className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                >
                  Verileriniz Nasıl İşlenir?
                </h2>
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <article className="flex flex-col justify-between rounded-xl bg-linen p-5">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-wash text-brand">
                    <ScanText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                    Etiket Fotoğrafları (Cihaz İçi OCR)
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    Kamera veya galeriden seçtiğiniz fotoğraflar hiçbir sunucuya
                    gönderilmez;{" "}
                    <span className="font-mono text-xs font-medium text-ink">
                      tesseract.js
                    </span>{" "}
                    ile tarayıcı belleğinde okunur ve işlem bitince bellekten
                    silinir.
                  </p>
                </div>
                <p className="mt-4 rounded-xl bg-surface p-3.5 text-xs leading-relaxed text-stone">
                  <strong className="font-semibold text-ink">
                    Şeffaflık notu:
                  </strong>{" "}
                  İlk OCR taramasında yalnızca açık kaynak İngilizce dil modeli
                  tarayıcınıza indirilir; fotoğrafınız cihazınızdan çıkmaz.
                </p>
              </article>

              <article className="flex flex-col justify-between rounded-xl bg-linen p-5">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-ink">
                    <HardDrive className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                    Tarayıcı İçi Yerel Kayıtlar
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    Cilt profili, kara liste ve ürün rafı kayıtlarınız yalnızca
                    bu cihazdaki tarayıcı belleğinde (
                    <span className="font-mono text-xs font-medium text-ink">
                      localStorage
                    </span>
                    ) saklanır; sunucuya aktarılmaz ve cihazlar arası senkronize
                    edilmez.
                  </p>
                </div>
                <p className="mt-4 rounded-xl bg-surface p-3.5 text-xs leading-relaxed text-stone">
                  Gizli sekmede oluşturulan kayıtlar, gizli pencere kapatıldığında
                  tarayıcınız tarafından otomatik olarak silinir.
                </p>
              </article>

              <article className="flex flex-col justify-between rounded-xl bg-linen p-5">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-safe-wash text-safe">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                    Çerez ve İzleyici Yok
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    Reklam ağı, analitik scripti, takip çerezi veya üçüncü parti
                    profilleme yoktur. Sayfa ziyaretleriniz veya analiz ettiğiniz
                    ürünler izlenmez ve üçüncü taraflarla paylaşılmaz.
                  </p>
                </div>
                <p className="mt-4 rounded-xl bg-surface p-3.5 text-xs leading-relaxed text-stone">
                  Yazı tipleri derleme anında yerel olarak gömülür; sayfa
                  görüntülenirken harici font takip isteği oluşturulmaz.
                </p>
              </article>
            </div>
          </Disclosure>
        </section>

        {/* Blok 2: Cihazınızda Saklanan 3 Veri Türü */}
        <section aria-labelledby="saklanan-veri-baslik">
          <Disclosure
            summary={
              <div className="pr-2">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Yerel Depolama Dökümü
                </span>
                <h2
                  id="saklanan-veri-baslik"
                  className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                >
                  Cihazınızda Saklanan {STORED_DATA_ITEMS.length} Veri Türü
                </h2>
              </div>
            }
          >
            <div className="divide-y divide-hairline">
              {STORED_DATA_ITEMS.map((item) => (
                <div
                  key={item.storageKey}
                  className="grid grid-cols-1 gap-3 py-4 first:pt-0 last:pb-0 lg:grid-cols-12 lg:items-center lg:gap-6"
                >
                  <div className="lg:col-span-4">
                    <h3 className="font-display text-base font-semibold text-ink">
                      {item.name}
                    </h3>
                    <code className="mt-1.5 inline-block rounded-md bg-linen px-2 py-0.5 font-mono text-[11px] text-brand">
                      {item.storageKey}
                    </code>
                  </div>

                  <p className="text-sm leading-relaxed text-ink lg:col-span-4">
                    {item.description}
                  </p>

                  <p className="text-xs leading-relaxed text-stone lg:col-span-4">
                    {item.manageNote}
                  </p>
                </div>
              ))}
            </div>
          </Disclosure>
        </section>

        {/* Blok 3: Verilerinizi Nasıl Silebilirsiniz? */}
        <section aria-labelledby="silme-baslik">
          <Disclosure
            summary={
              <div className="pr-2">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta-ink">
                  Kontrol Sizde
                </span>
                <h2
                  id="silme-baslik"
                  className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
                >
                  Verilerinizi Nasıl Silebilirsiniz?
                </h2>
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-xl bg-linen p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal
                      className="h-4 w-4 text-brand"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-base font-semibold text-ink">
                      Uygulama İçinden
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    Ürün Rafım sayfasından kayıtlı ürünlerinizi ve kişisel kara
                    liste kurallarınızı dilediğiniz zaman düzenleyebilir veya tek
                    tek kaldırabilirsiniz.
                  </p>
                </div>

                <div className="mt-4">
                  <Link
                    href="/rafim"
                    aria-label="Ürün Rafım sayfasını aç"
                    className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-brand-deep sm:text-sm lg:min-h-0"
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>{CTA.openTool}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl bg-linen p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Trash2
                      className="h-4 w-4 text-terracotta-ink"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-base font-semibold text-ink">
                      Tarayıcıdan Tam Sıfırlama
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-stone">
                    Tarayıcı ayarlarından bu siteye ait{" "}
                    <strong className="font-semibold text-ink">
                      &ldquo;Site Verileri / Yerel Depolama&rdquo;
                    </strong>{" "}
                    alanı temizlendiğinde cilt profili, kara liste ve ürün rafı
                    kayıtlarınızın tamamı anında ve kalıcı olarak silinir.
                  </p>
                </div>

                <p className="mt-4 font-mono text-[11px] text-stone">
                  Sunucuda yedek tutulmadığı için silinen kayıtlar geri
                  getirilemez.
                </p>
              </div>
            </div>
          </Disclosure>
        </section>
      </div>

      {/* 5. Alt Geçiş Kartları (2 Sütun) */}
      <nav
        aria-label="İlgili şeffaflık sayfaları"
        className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2"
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
            Hakkında ve Skorlama Metodolojisi
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone sm:text-sm">
            0–100 cilt uyumu puanının nasıl hesaplandığını inceleyin.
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
            Referans alınan uluslararası kozmetik otoriteleri ve ilkeler.
          </p>
        </Link>
      </nav>
    </PageContainer>
  );
}
