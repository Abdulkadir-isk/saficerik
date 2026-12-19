# Safİçerik — Proje Özeti ve Oturum Devir Rehberi (`GEMINI.md`)

> **Not:** Kök dizindeki `proje_plani.md` ilk kurulum planı referansı olarak korunmaktadır. Güncel tasarım dili için `DESIGN.md`, ürün ilkeleri için `PRODUCT.md` ve geliştirme durumu için `PROJE_DURUMU.md` dosyaları esas alınır.

---

## 1. Projenin Amacı ve Genel Çerçevesi

* **Proje:** **Safİçerik** (`saficerik.com` / `saficerik.com.tr`) — Kozmetik, dermokozmetik, kişisel hijyen ve temizlik ürünlerinin arkasındaki teknik **INCI** (*Ingredients / İçindekiler*) listelerini sade Türkçeye çeviren, reklamsız ve şeffaf içerik analiz platformu.
* **Temel Değer Önerisi:**
  * Karmaşık kimyasal adları kullanıcı dostu biçimde (**Türkçe ad üstte kalın**, teknik `INCI:` kodu altında küçük monospace) açıklamak.
  * 4 cilt profiline (`Yağlı / Akneye Eğilimli`, `Kuru / Hassas`, `Karma`, `Hamilelik / Emzirme`), `Parfümsüz` tercihine ve kullanıcının **Kişisel Kara Listesine** göre `0–100` cilt uyum skoru üretmek.
* **Kapsam & Faz Kurgusu:** Mağaza bazlı değil, **Marka + Kategori** eksenli yapı; ürünler tek şemada `scope: "kozmetik" | "hijyen" | "temizlik"` alanıyla tutulur (`products.json` içinde mağaza alanı yer almaz).
* **Gelir & Büyüme Modeli:**
  * Güvenilir skoru `< 75` çıkan ürünlerin altında otomatik açılan **Parfümsüz & Temiz Alternatifler** üzerinden kozmetik affiliate (Trendyol / Hepsiburada) gelir modeli.
  * `/icerik/[slug]`, `/marka/[slug]` ve `/kategori/[slug]` sayfalarıyla uzun kuyruklu Google aramalarından programatik SEO trafiği.

---

## 2. Tasarım Sistemi — Premium Kozmetik Estetiği + Modern SaaS + Laboratuvar Görsel Dili

Safİçerik arayüzü; dermokozmetik laboratuvar hassasiyetini modern, derinlikli ve görsel olarak zengin bir SaaS ürün deneyimiyle birleştirir:

* **Renk Paleti (`tailwind.config.ts` & `globals.css`):**
  * **Yüzey & Katmanlar:** Sıcak Kırık Beyaz zemin (`canvas`: `#FAF9F6`), Ham Keten ikincil bantlar (`linen`: `#F2EFE9`), Saf Beyaz yükseltilmiş kart yüzeyi (`surface`: `#FFFFFF`), İnce Kenarlık & Ayraç (`hairline`: `#E6E2D8`).
  * **Metin & Marka Vurgusu:** Ana Metin (`ink`: `#181816`), İkincil Metin (`stone`: `#5C5952`), Botanik Adaçayı ana vurgu (`botanical`: `#26463B`, koyu `#1C352C`, yumuşak yıkama `#E8F0EC`), Terracotta ikincil/ANA bileşen vurgusu (`terracotta`: `#B55A3F`, WCAG AA metin `terracotta-ink`: `#9E4A31`, yumuşak zemin `#F7ECE8`).
  * **Anlamsal Skor & Risk Renkleri (Marka renginden bağımsız):** Güvenli / Yüksek Uyum (`safe`: `#1E6B4B` / `#E7F4EE`), Dikkat / Orta Risk (`caution`: `#9A5B13` / `#FEF3E2`), Yüksek Risk / Çakışma (`risk`: `#B42318` / `#FDECEB`).
* **Tipografi (`next/font/google` — `latin-ext` Türkçe destekli):**
  * **Karakterli Başlıklar (`font-display` / `font-serif`):** `Bricolage Grotesque` (`500`, `600`, `700`)
  * **Arayüz & Okuma Gövdesi (`font-sans`):** `Manrope` (`400`, `500`, `600`, `700`)
  * **Teknik INCI, 0–100 Skor & İstatistik Katmanı (`font-mono`):** `JetBrains Mono`
* **Temel Görsel İlkeler:**
  1. **Belirgin Kartlar, İnce Kenarlıklar & Yumuşak Gölgeler:** Beyaz (`bg-surface`) etkileşimli analiz kartları, bileşen/ürün vitrin kartları ve araç kartları `border border-hairline` ince kenarlıklar ve sıcak mürekkep tonlu yumuşak gölgelerle derinlik kazanır.
  2. **Katmanlı Arka Plan Tonları & Geniş Yerleşim (`1400–1440px`):** `canvas`, `linen`, `botanical-wash` ve `surface` katmanları arasında net bölüm geçişleri kurulur; geniş masaüstü ekranlarda (`1440px` / `1920px`) iki kolonlu zengin hero ve çok sütunlu keşif ızgaralarıyla dolu, dengeli bir ürün vitrini sunulur.
  3. **İkonografi & Özgün Laboratuvar İllüstrasyonları:** `lucide-react` ikon rozetleri, özel çizim ambalaj sembolleri (`SymbolIcon`) ve botanik/kozmetik laboratuvar SVG illüstrasyonları (`LabHeroIllustration`) bilimsel kimliği güçlendirmek için aktif biçimde kullanılır.
  4. **Erişilebilirlik & Güven Koruması:** Marka rengi ile klinik skor rengi ayrılır, tüm kontrollerde `2px #26463B` `:focus-visible` odak halkası, WCAG AA kontrast, `roving.ts` klavye gezintisi ve mobilde en az `44px` dokunma hedefleri korunur.
* **4+1 Üst Menü (`Header.tsx`):**
  * Sol/Orta 4 ana öğe: `Etiket Analizi` (`/`), `Katalog` (`/katalog`), `Araçlar ▾` (`/kiyasla`, `/muadil`, `/rutin` WAI-ARIA açılır menüsü), `Rehber ▾` (`/sozluk`, `/semboller` WAI-ARIA açılır menüsü) + Sağda kişisel aksiyon olarak `Rafım` (`/rafim`). `Footer.tsx` tüm 8 temel rotayı doğrudan SEO bağlantısı olarak sunar.

---

## 3. Kullanılan Teknolojiler ve Klasör Yapısı

* **Teknoloji Yığını:**
  * **Çatı:** Next.js `15.5` (App Router, `Promise<{ slug }>` async params standardı, SSG statik üretim) + React `19` + TypeScript (`strict`).
  * **Stil & Görsel Bileşenler:** Tailwind CSS `3.4` (kesinlikle v3.4 sözdizimi korunur; v4 kullanılmaz), `lucide-react` ikonları, `three` (prosedürel 3D ambalaj sahnesi `Packaging3DStage`, dinamik yüklenir), özel çizim `SymbolIcon` ve `LabHeroIllustration` SVG bileşenleri.
  * **İstemci Özellikleri:** `tesseract.js` (dinamik `import()` ile tarayıcı içi OCR etiket okuma), `localStorage` (`saficerik_blacklist`, `saficerik_preferences` ve `saficerik_shelf` — üyeliksiz, hydration-güvenli veri saklama).
  * **Doğrulama Komutları:** `npm run typecheck`, `npm run lint` (`eslint src`), `npm test` (`vitest run`), `npm run validate:data` (`tsx scripts/validate-data.ts`), `npm run build` ve tümünü sırayla çalıştıran `npm run verify`.
  * **Derleme & Doğrulama Durumu:** Bu dokümandaki sayıların (`257` INCI, `55` ürün, `18` marka, `28` çakışma çifti, `298` sayfa; `icon.svg` ile güncel build çıktısı `299/299`) kaynağı `npm run validate:data` ve `npm run build` çıktısıdır.

* **Mevcut Klasör Yapısı:**
  ```text
  saficerik/
  ├── proje_plani.md                  # İlk faz kurulum planı (korunuyor)
  ├── GEMINI.md                       # Güncel proje özeti ve devir notları
  ├── DESIGN.md                       # Premium Kozmetik + Modern SaaS + Laboratuvar tasarım sistemi
  ├── PRODUCT.md                      # Ürün ilkeleri, kullanıcı profili ve kapsam sınırları
  ├── PROJE_DURUMU.md                 # Güncel faz durumu ve yol haritası
  ├── tailwind.config.ts              # Renk ve font tokenları (Tailwind 3.4)
  ├── scripts/
  │   └── validate-data.ts            # Veri bütünlüğü doğrulayıcısı (npm run validate:data)
  └── src/
      ├── app/
      │   ├── globals.css             # Temel tipografi, odak halkaları ve seçim stilleri
      │   ├── layout.tsx              # Kök şablon, Bricolage Grotesque/Manrope/JetBrains fontları, Header & Footer
      │   ├── page.tsx                # Ana sayfa: 2 Kolonlu Zengin Hero, Keşif Bölümleri & Canlı Analiz (<Suspense>)
      │   ├── icon.svg                # Botanik Sİ monogram uygulama ikonu
      │   ├── katalog/page.tsx        # Faz sekmeli Marka & Kategori Kataloğu
      │   ├── kiyasla/page.tsx        # İki Ürünü Yan Yana Kıyaslama
      │   ├── muadil/page.tsx         # Ağırlıklı INCI Muadil (Dupe) Bulucu
      │   ├── rutin/page.tsx          # Aktif Madde Rutin Çakışma Kontrolü
      │   ├── sozluk/page.tsx         # Etki filtreli Türkçe İçerik Sözlüğü
      │   ├── semboller/page.tsx      # Kozmetik Ambalaj İşaretleri Rehberi
      │   ├── rafim/page.tsx          # Açılış Tarihi, PAO Raf Sayacı & Gömülü Kara Liste
      │   ├── icerik/[slug]/page.tsx  # 257 etken madde monograf SSG SEO sayfası
      │   ├── marka/[slug]/page.tsx   # 18 marka SSG SEO sayfası
      │   ├── kategori/[slug]/page.tsx# 10 kategori SSG SEO sayfası
      │   ├── sitemap.ts              # Dinamik site haritası (DATA_LAST_UPDATED)
      │   └── robots.ts               # Arama motoru izinleri
      ├── components/                 # Arayüz, laboratuvar görselleri ve istemci bileşenleri
      │   ├── BlacklistManager.tsx    # Kişisel kara liste yönetim arayüzü
      │   ├── FormulaRingChart.tsx    # Formül dağılım halka grafiği
      │   ├── formulaRingUtils.ts     # Halka grafik hesaplama yardımcıları
      │   ├── Packaging3DStage.tsx    # three.js tabanlı temsili 3D ambalaj sahnesi
      │   └── packaging3d/
      │       ├── buildPackagingMesh.ts # Prosedürel 3D ambalaj geometrisi ve materyalleri
      │       └── packagingConfig.ts    # Ambalaj form temaları ve kategori eşlemeleri
      ├── data/
      │   ├── inci-db.json            # 257 tekil INCI maddesi (%100 katalog eşleşmeli)
      │   ├── products.json           # 55 ürün (50 kozmetik, 3 hijyen, 2 temizlik)
      │   ├── clashes.json            # 8 aktif madde arası 28 çakışma kuralı
      │   └── symbols.json            # 9 ambalaj sembolü (pao-6m, pao-12m, uva-circle vb.)
      └── lib/
          ├── types.ts                # Tüm TypeScript arayüzleri
          ├── constants.ts            # Çekirdek sabitler (CORE_COUNT = 5)
          ├── site.ts                 # SITE_URL ve DATA_LAST_UPDATED sabitleri
          ├── blacklistPresets.ts     # Hazır kara liste preset tanımları
          ├── data.ts                 # TEKİL VERİ KATMANI (JSON -> Supabase geçiş noktası)
          ├── catalog.ts              # Ürün-madde ters indeksi, parse önbelleği ve temiz alternatifler
          ├── parser.ts               # Türkçe İ/I/ı/i duyarlı INCI, alias ve trName ayrıştırıcı
          ├── ocr.ts                  # OCR metin temizleme ve görsel dosya doğrulama
          ├── scorer.ts               # Saf (pure) 0-100 cilt uyum skoru, F1 güvenilirlik ve kara liste motoru
          ├── dupes.ts                # Baz çözücüler hariç ağırlıklı Jaccard benzerlik motoru
          ├── storage.ts              # try/catch korumalı localStorage deposu ve event senkronizasyonu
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
* **Adım 1–5 (Hardening, 257 Tekil INCI Normalizasyonu, Mobil Akış, WCAG AA Erişilebilirlik & Cila):** Güvenilirlik eşiği (`isReliable`), kalıcı tercihler (`saficerik_preferences`), kara liste entegrasyonu, `257` tekil INCI monografı (`298/298` SSG sayfa), sabit mobil skor çubuğu, `44px` dokunma hedefleri ve `roving.ts` klavye gezintisi tamamlandı.
* **Ana Sayfa Premium Kozmetik SaaS & Laboratuvar Yeniden Tasarımı:** Geniş (`1440px`) iki kolonlu hero (sol: 3 adımlı analiz kartı, sağ: özel botanik-laboratuvar SVG illüstrasyonu, 4 adımlı *"Nasıl Çalışır?"* yol haritası ve gerçek verili canlı istatistik kartları) ve katmanlı arka planlı keşif bölümleri (*Popüler Bileşenler*, *Popüler Ürünleri Tek Tıkla İncele*, 7 araçlı *Keşfetmeye Başlayın*) eklendi.

### Henüz Koda Dökülmemiş Fikirler (Backlog)
1. **Ürün Detay Sayfaları (`/urun/[slug]`) & Affiliate Bağlantıları:** Ürünlerin kalıcı SEO sayfalarına ve temiz alternatif affiliate linklerine kavuşması.
2. **Open Beauty Facts API Yedeği (`src/lib/openBeautyFacts.ts`):** Yerel katalogda bulunmayan ürünlerin barkod veya ürün adıyla ücretsiz dış API'den sorgulanması.
3. **Yapay Zekâ Destekli Kamera Okuma (Gemini Vision API):** Kavisli şişeler, düşük ışık ve çok küçük puntolu etiket fotoğrafları için yüksek doğruluklu INCI çıkarımı.
4. **Supabase (PostgreSQL + Auth) Geçişi:** 500+ ürün ölçeğinde `src/lib/data.ts` katmanını Supabase'e bağlamak; isteğe bağlı üyelikle kara liste, kişisel rutin ve PAO ürün rafını cihazlar arası eşitlemek.
5. **Çok Adımlı Tam Rutin Oluşturucu:** İkili aktif çakışma kontrolünün sabah/akşam çoklu ürün sıralama ve çakışma asistanına dönüştürülmesi.
