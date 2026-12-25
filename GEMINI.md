# Safİçerik — Proje Özeti ve Oturum Devir Rehberi (`GEMINI.md`)

> **Not:** Güncel tasarım dili için `DESIGN.md`, ürün ilkeleri için `PRODUCT.md` ve geliştirme durumu için `PROJE_DURUMU.md` dosyaları esas alınır.

---

## 1. Projenin Amacı ve Genel Çerçevesi

* **Proje:** **Safİçerik** (`saficerik.com` / `saficerik.com.tr`) — Kozmetik ve dermokozmetik ürünlerinin arkasındaki teknik **INCI** (*Ingredients / İçindekiler*) listelerini sade Türkçeye çeviren, reklamsız ve şeffaf içerik analiz platformu.
* **Temel Değer Önerisi:**
  * Karmaşık kimyasal adları kullanıcı dostu biçimde (**Türkçe ad üstte kalın**, teknik `INCI:` kodu altında küçük monospace) açıklamak.
  * 4 cilt profiline (`Yağlı / Akneye Eğilimli`, `Kuru / Hassas`, `Karma`, `Hamilelik / Emzirme`), `Parfümsüz` tercihine ve kullanıcının **Kişisel Kara Listesine** göre `0–100` cilt uyum skoru üretmek.
* **Kapsam & Kategori Kurgusu:** Mağaza bazlı değil, **Marka + Ana Grup / Alt Kategori** eksenli yapı (`products.json` içinde mağaza alanı yer almaz; 3 ana grup, 6 alt kategori, 50 kozmetik/dermokozmetik ürün).
* **Gelir & Büyüme Modeli:**
  * Güvenilir skoru `< 75` çıkan ürünlerin altında otomatik açılan **Parfümsüz & Temiz Alternatifler** üzerinden kozmetik affiliate (Trendyol / Hepsiburada) gelir modeli.
  * `/icerik/[slug]`, `/marka/[slug]` ve `/kategori/[slug]` sayfalarıyla uzun kuyruklu Google aramalarından programatik SEO trafiği.

---

## 2. Tasarım Sistemi — Premium Kozmetik Estetiği + Modern SaaS + Laboratuvar Görsel Dili

Safİçerik arayüzü; dermokozmetik laboratuvar hassasiyetini modern, derinlikli ve görsel olarak zengin bir SaaS ürün deneyimiyle birleştirir (**Transformative Teal & Alabaster**, tekil kaynak `src/lib/theme.ts`):

* **Renk Paleti (`src/lib/theme.ts`, `tailwind.config.ts` & `globals.css`):**
  * **Yüzey & Katmanlar:** Alabaster zemin (`canvas`: `#F4F7F6`), İkincil bantlar (`linen`: `#E6F0EE`), Saf Beyaz yükseltilmiş kart yüzeyi (`surface`: `#FFFFFF`), Dekoratif kenarlık & ayraç (`hairline`: `#CFE0DD`), Form alanı sınırı (`field`: `#768C8E`).
  * **Metin & Marka Vurgusu:** Ana Metin (`ink`: `#0E2426`), İkincil Metin (`stone`: `#475F62`), Transformative Teal ana vurgu (`brand`: `#0F6B70`, koyu `#0B5357`, yumuşak yıkama `#DCF2F1`), Terracotta ikincil/ANA bileşen vurgusu (`terracotta`: `#C85A32`, WCAG AA metin `terracotta-ink`: `#B04F2C`, yumuşak zemin `#FBECE6`).
  * **Anlamsal Skor & Risk Renkleri (Marka renginden bağımsız):** Güvenli / Yüksek Uyum (`safe`: `#1E6B4B` / `#E7F4EE`), Dikkat / Orta Risk (`caution`: `#9A5B13` / `#FEF3E2`), Yüksek Risk / Çakışma (`risk`: `#B42318` / `#FDECEB`).
* **Tipografi (`next/font/google` — `latin-ext` Türkçe destekli):**
  * **Karakterli Başlıklar (`font-display` / `font-serif`):** `Bricolage Grotesque` (`500`, `600`, `700`)
  * **Arayüz & Okuma Gövdesi (`font-sans`):** `Manrope` (`400`, `500`, `600`, `700`)
  * **Teknik INCI, 0–100 Skor & İstatistik Katmanı (`font-mono`):** `JetBrains Mono`
* **Temel Görsel İlkeler:**
  1. **Belirgin Kartlar, İnce Kenarlıklar & Yumuşak Gölgeler:** Beyaz (`bg-surface`) etkileşimli analiz kartları, bileşen/ürün vitrin kartları ve araç kartları `border border-hairline` ince kenarlıklar ve derin mürekkep (`#0E2426`) tonlu yumuşak gölgelerle derinlik kazanır.
  2. **Katmanlı Arka Plan Tonları & Dengeli Yerleşim (`1280px`):** `canvas`, `linen`, `brand-wash` ve `surface` katmanları arasında net bölüm geçişleri kurulur; tüm sayfalar ortak `1280px` (`max-w-[1280px]`, `PageContainer`) hizalama rayı üzerinde iki kolonlu hero ve çok sütunlu keşif ızgaralarıyla dengeli bir ürün vitrini sunar.
  3. **İkonografi & Laboratuvar Görselleri:** `lucide-react` ikon rozetleri, özel çizim ambalaj sembolleri (`SymbolIcon`), dairesel formül halkası (`FormulaRingChart`) ve etkileşimli 3D ambalaj sahnesi (`LabHeroIllustration` / `Packaging3DStage`, `prefers-reduced-motion` ve düşük veri modunda statik SVG yedekli) bilimsel kimliği güçlendirir.
  4. **Erişilebilirlik & Güven Koruması:** Marka rengi ile klinik skor rengi ayrılır, tüm kontrollerde `2px #0F6B70` `:focus-visible` odak halkası, WCAG AA kontrast, `roving.ts` klavye gezintisi, `@media print` yazdırma çıktısı ve mobilde en az `44px` dokunma hedefleri korunur.
* **4+1 Üst Menü (`Header.tsx`):**
  * Sol/Orta 4 ana öğe: `Etiket Analizi` (`/`), `Katalog` (`/katalog`), `Araçlar ▾` (`/kiyasla`, `/muadil`, `/rutin` WAI-ARIA açılır menüsü), `Rehber ▾` (`/sozluk`, `/semboller` WAI-ARIA açılır menüsü) + Sağda kişisel aksiyon olarak `Rafım` (`/rafim`). `Footer.tsx` tüm 8 temel rotayı doğrudan SEO bağlantısı olarak sunar.

---

## 3. Kullanılan Teknolojiler ve Klasör Yapısı

* **Teknoloji Yığını:**
  * **Çatı:** Next.js `15.5` (App Router, `Promise<{ slug }>` async params standardı, SSG statik üretim) + React `19` + TypeScript (`strict`).
  * **Stil & Görsel Bileşenler:** Tailwind CSS `3.4` (kesinlikle v3.4 sözdizimi korunur; v4 kullanılmaz), `lucide-react` ikonları, `three` (prosedürel 3D ambalaj sahnesi `Packaging3DStage`, dinamik yüklenir), özel çizim `SymbolIcon` ve `LabHeroIllustration` SVG bileşenleri.
  * **İstemci Özellikleri:** `tesseract.js` (dinamik `import()` ile tarayıcı içi OCR etiket okuma), `StorageAdapter` soyutlamalı senkron depolama (`src/lib/storage.ts`, web'de `localStorage`: `saficerik_blacklist`, `saficerik_preferences`, `saficerik_shelf` — üyeliksiz, hydration-güvenli ve mobil MMKV adaptörüne hazır).
  * **Doğrulama Komutları:** `npm run typecheck`, `npm run lint` (`eslint src`), `npm test` (`vitest run`), `npm run validate:data` (`tsx scripts/validate-data.ts`), `npm run build` ve tümünü sırayla çalıştıran `npm run verify`.
  * **Derleme & Doğrulama Durumu:** Bu dokümandaki sayıların (`257` INCI, `50` ürün, `16` marka, `6` alt kategori / `3` ana grup, `28` çakışma çifti, `293` statik SSG sayfa) kaynağı `npm run validate:data` ve `npm run build` çıktısıdır.

* **Mevcut Klasör Yapısı:**
  ```text
  saficerik/
  ├── README.md                       # Proje özeti, kurulum, komutlar ve mimari kurallar
  ├── GEMINI.md                       # Güncel proje özeti ve devir notları
  ├── DESIGN.md                       # Transformative Teal & Alabaster tasarım sistemi
  ├── PRODUCT.md                      # Ürün ilkeleri, kullanıcı profili ve kapsam sınırları
  ├── PROJE_DURUMU.md                 # Güncel faz durumu ve yol haritası
  ├── tailwind.config.ts              # Renk ve font tokenları (Tailwind 3.4, src/lib/theme.ts)
  ├── scripts/
  │   └── validate-data.ts            # Veri bütünlüğü doğrulayıcısı (npm run validate:data)
  └── src/
      ├── app/
      │   ├── globals.css             # Temel tipografi, odak halkaları, @media print ve seçim stilleri
      │   ├── layout.tsx              # Kök şablon, viewport, Bricolage Grotesque/Manrope/JetBrains fontları
      │   ├── not-found.tsx           # Özel 404 hata sayfası
      │   ├── error.tsx               # İstemci hata sınırı (error boundary)
      │   ├── page.tsx                # Ana sayfa: 2 Kolonlu Hero, Keşif Bölümleri & Canlı Analiz (<Suspense>)
      │   ├── icon.svg                # Transformative Teal Sİ monogram uygulama ikonu
      │   ├── katalog/page.tsx        # Ana/Alt Kategori & Marka Kataloğu
      │   ├── kiyasla/page.tsx        # İki Ürünü Yan Yana Kıyaslama
      │   ├── muadil/page.tsx         # Ağırlıklı INCI Muadil (Dupe) Bulucu
      │   ├── rutin/page.tsx          # Aktif Madde Rutin Çakışma Kontrolü
      │   ├── sozluk/page.tsx         # Etki filtreli Türkçe İçerik Sözlüğü (kademeli 24'lü render)
      │   ├── semboller/page.tsx      # Kozmetik Ambalaj İşaretleri Rehberi
      │   ├── rafim/page.tsx          # Açılış Tarihi, PAO Raf Sayacı & Gömülü Kara Liste (noindex)
      │   ├── icerik/[slug]/page.tsx  # 257 etken madde monograf SSG SEO sayfası
      │   ├── marka/[slug]/page.tsx   # 16 marka SSG SEO sayfası
      │   ├── kategori/[slug]/page.tsx# 6 kategori SSG SEO sayfası
      │   ├── sitemap.ts              # Dinamik site haritası (DATA_LAST_UPDATED)
      │   └── robots.ts               # Arama motoru izinleri
      ├── components/                 # Arayüz, modüler alt bileşenler (analyzer/, catalog/, compare/, shelf/)
      │   ├── BlacklistManager.tsx    # Kişisel kara liste yönetim arayüzü
      │   ├── FormulaRingChart.tsx    # Formül dağılım halka grafiği
      │   ├── GroupBreakdownBar.tsx   # Ortak 3 segmentli dağılım çubuğu
      │   ├── ProductCard.tsx         # Ortak SEO ürün kartı (marka/kategori/içerik sayfaları)
      │   ├── Packaging3DStage.tsx    # three.js tabanlı temsili 3D ambalaj sahnesi
      │   └── packaging3d/            # Prosedürel 3D ambalaj geometrisi ve tema eşlemeleri
      ├── hooks/
      │   ├── useAnalyzer.ts          # Ana sayfa analiz durum ve eylem hook'u
      │   ├── useOcr.ts               # Tarayıcı içi OCR durum ve dosya akışı hook'u
      │   └── useStoredCollection.ts  # Kalıcı tercih, kara liste ve raf senkronizasyon hook'ları
      ├── data/
      │   ├── inci-db.json            # 257 tekil INCI maddesi (%100 katalog eşleşmeli)
      │   ├── products.json           # 50 kozmetik/dermokozmetik ürün (16 marka, 6 alt kategori)
      │   ├── clashes.json            # 8 aktif madde arası 28 çakışma kuralı
      │   ├── symbols.json            # 9 ambalaj sembolü (pao-6m, pao-12m, uva-circle vb.)
      │   ├── routine-plans.json      # İkili aktif sabah/akşam kullanım önerileri
      │   └── dictionary-benefit-slugs.json # Sözlük etki grubu slug eşlemeleri
      └── lib/
          ├── types.ts                # Tüm TypeScript arayüzleri (opsiyonel sources[] & lastReviewed dahil)
          ├── theme.ts                # Tekil renk ve gölge token kaynağı
          ├── siteStats.ts            # Sıfır veri sızıntılı statik sayaçlar
          ├── projections.ts          # İstemci RSC payload inceltme projeksiyonları
          ├── data.ts                 # TEKİL VERİ KATMANI (JSON -> Supabase geçiş noktası)
          ├── catalog.ts              # Ürün-madde ters indeksi, parse önbelleği ve temiz alternatifler
          ├── parser.ts / parserCore.ts # Türkçe İ/I/ı/i duyarlı INCI, alias ve trName ayrıştırıcı
          ├── scorer.ts / scorerCore.ts # Saf 0-100 cilt uyum skoru, F1 güvenilirlik ve kara liste motoru
          ├── dupes.ts                # Baz çözücüler hariç ağırlıklı Jaccard benzerlik motoru
          ├── storage.ts              # Senkron StorageAdapter soyutlamalı depolama ve event katmanı
          └── roving.ts               # WAI-ARIA roving-tabindex klavye gezintisi yardımcısı
  ```

---

## 4. Çekirdek İş Mantığı ve Mimari Kurallar

* **Tekil Veri Erişimi:** Hiçbir sayfa veya bileşen `src/data/*.json` dosyalarını doğrudan okumaz; tüm okuma işlemleri `src/lib/data.ts` üzerinden geçer (`src/lib/` çekirdek motoru korunur).
* **Konsantrasyon, Güvenilirlik & Puanlama Mantığı:**
  * Etiketteki **ilk 5 madde (`isCore: true` / `ANA`)** formülün ana gövdesini oluşturduğu için hem fayda hem de risk hesabında daha yüksek ağırlığa sahiptir ve raporda terracotta `ANA` etiketiyle işaretlenir.
  * **Skor Güvenilirlik Eşiği (F1):** Sözlük eşleşme oranı `%50`'nin altındaysa veya ilk 5 `ANA` bileşenden herhangi biri eşleşmediyse sayısal skor gizlenir; nötr *"Güvenilir skor üretilemedi"* uyarısı gösterilir ve eşleşmeyen maddeler adıyla listelenir.
  * **Kişisel Kara Liste Kuralı:** Aynı kara liste kuralı (ör. `"Parfüm"`) formülde birden fazla maddeyle (`Parfum`, `Linalool`, `Limonene`) eşleşse bile skordan yalnızca **1 kez `-20` puan** düşülür. Kullanıcı hem `Parfümsüz` anahtarını açmış hem de kara listeye `Parfüm` eklemişse çift ceza uygulanmaz.
  * **Hamilelik Hassasiyeti:** Retinol, Salisilik Asit, Benzoil Peroksit, Alfa Arbutin, Paraben, MI ve tüm **kimyasal/organik UV filtreleri** `pregnancySafe: false` olarak işaretlenmiştir; mineral `Zinc Oxide` / `Titanium Dioxide` ve bitkisel `Bakuchiol` güvenli kabul edilir.
* **SSR & Hydration Güvenliği:** `scorer.ts` saf (pure) tutulur; `localStorage` verileri yalnızca istemcide `useEffect` sonrasında okunarak Next.js hydration uyuşmazlıkları sıfırlanmıştır.

---

## 5. Tamamlanan Fazlar ve Gelecek Yol Haritası (Backlog)

### Tamamlanan Aşamalar
* **Adım 1–5 (Hardening, 257 Tekil INCI Normalizasyonu, Mobil Akış, WCAG AA Erişilebilirlik & Cila):** Güvenilirlik eşiği (`isReliable`), kalıcı tercihler (`saficerik_preferences`), kara liste entegrasyonu, `257` tekil INCI monografı (`293` SSG sayfa), sabit mobil skor çubuğu, `44px` dokunma hedefleri ve `roving.ts` klavye gezintisi tamamlandı.
* **Ana Sayfa Premium Kozmetik SaaS & Laboratuvar Yeniden Tasarımı:** Dengeli (`1280px`) iki kolonlu hero (sol: 3 adımlı analiz kartı, sağ: etkileşimli 3D ambalaj vitrini + düşük veri SVG yedeği, 4 adımlı *"Nasıl Çalışır?"* yol haritası ve gerçek verili canlı istatistik kartları) ve katmanlı arka planlı keşif bölümleri (*Popüler Bileşenler*, *Popüler Ürünleri Tek Tıkla İncele*, 7 araçlı *Keşfetmeye Başlayın*) eklendi.
* **Performans, Modülerlik & Mobil Hazırlık:** İstemci RSC payload projeksiyonları (`projections.ts`), kara liste genel-terim koruması ve tekil yinelenen satır cezası, kademeli `/sozluk` render'ı, `@media print` rapor çıktısı, modüler bileşen mimarisi (`analyzer/`, `catalog/`, `compare/`, `shelf/`) ve senkron `StorageAdapter` soyutlaması tamamlandı.

### Henüz Koda Dökülmemiş Fikirler (Backlog)
1. **Ürün Detay Sayfaları (`/urun/[slug]`) & Affiliate Bağlantıları:** Ürünlerin kalıcı SEO sayfalarına ve temiz alternatif affiliate linklerine kavuşması.
2. **Open Beauty Facts API Yedeği (`src/lib/openBeautyFacts.ts`):** Yerel katalogda bulunmayan ürünlerin barkod veya ürün adıyla ücretsiz dış API'den sorgulanması.
3. **Yapay Zekâ Destekli Kamera Okuma (Gemini Vision API):** Kavisli şişeler, düşük ışık ve çok küçük puntolu etiket fotoğrafları için yüksek doğruluklu INCI çıkarımı.
4. **Supabase (PostgreSQL + Auth) Geçişi:** 500+ ürün ölçeğinde `src/lib/data.ts` katmanını Supabase'e bağlamak; isteğe bağlı üyelikle kara liste, kişisel rutin ve PAO ürün rafını cihazlar arası eşitlemek.
5. **Çok Adımlı Tam Rutin Oluşturucu:** İkili aktif çakışma kontrolünün sabah/akşam çoklu ürün sıralama ve çakışma asistanına dönüştürülmesi.
