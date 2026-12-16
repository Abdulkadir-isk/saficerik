# Safİçerik — Proje Özeti ve Oturum Devir Rehberi (`GEMINI.md`)

> **Not:** Kök dizindeki `proje_plani.md` ilk kurulum planı referansı olarak korunmaktadır. Yeni bir oturumda çalışmaya başlarken bu dosyayı okuyarak kaldığımız yerden doğrudan devam edebilirsin.

---

## 1. Projenin Amacı ve Genel Çerçevesi

* **Proje:** **Safİçerik** (`saficerik.com` / `saficerik.com.tr`) — Kozmetik, dermokozmetik, kişisel hijyen ve temizlik ürünlerinin arkasındaki teknik **INCI** (*Ingredients / İçindekiler*) listelerini sade Türkçeye çeviren, reklamsız ve şeffaf içerik analiz platformu.
* **Temel Değer Önerisi:**
  * Karmaşık kimyasal adları kullanıcı dostu biçimde (**Türkçe ad üstte kalın**, teknik `INCI:` kodu altında küçük monospace) açıklamak.
  * 4 cilt profiline (`Yağlı / Akneli`, `Kuru / Hassas`, `Karma Cilt`, `Hamilelik / Emzirme`), `Parfümsüz` tercihine ve kullanıcının **Kişisel Kara Listesine** göre `0–100` cilt uyum skoru üretmek.
* **Kapsam & Faz Kurgusu:** Mağaza bazlı değil, **Marka + Kategori** eksenli yapı; ürünler tek şemada `scope: "kozmetik" | "hijyen" | "temizlik"` alanıyla tutulur (`products.json` içinde mağaza alanı yer almaz).
* **Gelir & Büyüme Modeli:**
  * Skor `< 75` çıkan ürünlerin altında otomatik açılan **Parfümsüz & Temiz Alternatifler** üzerinden kozmetik affiliate (Trendyol / Hepsiburada) gelir modeli.
  * `/icerik/[slug]`, `/marka/[slug]` ve `/kategori/[slug]` sayfalarıyla uzun kuyruklu Google aramalarından programatik SEO trafiği.

---

## 2. Botanik Editorial Tasarım Sistemi (Faz 1–4 Tamamlandı)

Arayüzün tamamı (Faz 1–4) göz yoran "kutu içinde kutu" kalıplarından arındırılarak **Botanik Editorial** kimliğine taşınmıştır:

* **Renk Paleti (`tailwind.config.ts` & `globals.css`):**
  * **Yüzeyler:** Sıcak Kırık Beyaz zemin (`canvas`: `#FAF9F6`), Ham Keten ikincil alanlar (`linen`: `#F2EFE9`), Saf Yüzey (`surface`: `#FFFFFF`), İnce Ayraç (`hairline`: `#E6E2D8`).
  * **Metin & Marka Vurgusu:** Ana Metin (`ink`: `#181816`), İkincil Metin (`stone`: `#5C5952`), Botanik Adaçayı ana vurgu (`botanical`: `#26463B`, koyu `#1C352C`, yumuşak zemin `#E8F0EC`), Terracotta ikincil/ANA bileşen vurgusu (`terracotta`: `#B55A3F`, yumuşak zemin `#F7ECE8`).
  * **Anlamsal Skor & Risk Renkleri (Marka renginden bağımsız):** Güvenli / Yüksek Uyum (`safe`: `#1E6B4B` / `#E7F4EE`), Dikkat / Orta Risk (`caution`: `#9A5B13` / `#FEF3E2`), Yüksek Risk / Çakışma (`risk`: `#B42318` / `#FDECEB`).
* **Tipografi (`next/font/google` — `latin-ext` Türkçe destekli):**
  * **Editöryal Başlıklar (`font-serif`):** `Newsreader`
  * **Arayüz & Okuma Gövdesi (`font-sans`):** `Plus Jakarta Sans`
  * **Teknik INCI, 0–100 Skor & Oran Katmanı (`font-mono`):** `JetBrains Mono`
* **3 Katı Çerçevesizlik Kuralı:**
  1. **Dört Kenarlı Kutu İçinde Kutu Yok:** İç içe `border` + `rounded` kartlar kullanılmaz; alan ayrımları `bg-canvas`, `bg-linen`, `bg-surface` ton geçişleriyle kurulur.
  2. **Çerçevesiz Rozetler & Durum Noktaları:** Etiketlerde kenarlık (`border`) bulunmaz; yalnızca yumuşak zemin (`bg-linen`, `bg-safe-wash` vb.) veya `6px` durum noktası (`●`) kullanılır.
  3. **Sol Vurgu Çizgili Uyarılar & İnce Satır Ayraçları:** Uyarılar kapalı kutular yerine `border-l-2` sol şeritli sade satırlarla; bileşen, kıyaslama ve sözlük listeleri yalnızca yatay `divide-y divide-hairline` çizgileriyle ayrılır.
* **4+1 Sadeleştirilmiş Üst Menü (`Header.tsx`):**
  * Sol/Orta 4 ana öğe: `Etiket Analizi` (`/`), `Katalog` (`/katalog`), `Araçlar ▾` (`/kiyasla`, `/muadil`, `/rutin` WAI-ARIA açılır menüsü), `Rehber ▾` (`/sozluk`, `/semboller` WAI-ARIA açılır menüsü) + Sağda kişisel aksiyon olarak `Rafım` (`/rafim`). `Footer.tsx` tüm 8 temel rotayı doğrudan SEO bağlantısı olarak sunar.

---

## 3. Kullanılan Teknolojiler ve Klasör Yapısı

* **Teknoloji Yığını:**
  * **Çatı:** Next.js `15.5` (App Router, `Promise<{ slug }>` async params standardı, SSG statik üretim) + React `19` + TypeScript (`strict`).
  * **Stil:** Tailwind CSS `3.4` (kesinlikle v3.4 sözdizimi korunur; v4 kullanılmaz), `lucide-react` ikonları + özel çizim `SymbolIcon` SVG kozmetik ambalaj sembolleri.
  * **İstemci Özellikleri:** `tesseract.js` (dinamik `import()` ile tarayıcı içi OCR etiket okuma), `localStorage` (`saficerik_blacklist` ve `saficerik_shelf` — üyeliksiz, hydration-güvenli veri saklama).
  * **Derleme & Doğrulama Durumu:** `npm run build` sıfır derleme/hydration hatasıyla çalışmakta ve toplam **`150/150`** statik SSG sayfası üretmektedir.

* **Mevcut Klasör Yapısı:**
  ```text
  saficerik/
  ├── proje_plani.md                  # İlk faz kurulum planı (korunuyor)
  ├── GEMINI.md                       # Güncel proje özeti ve devir notları
  ├── tailwind.config.ts              # Botanik Editorial renk ve font tokenları (Tailwind 3.4)
  └── src/
      ├── app/
      │   ├── globals.css             # Temel tipografi, seçim rengi ve kırık beyaz zemin
      │   ├── layout.tsx              # Kök şablon, Newsreader/Plus Jakarta/JetBrains fontları, Header & Footer
      │   ├── page.tsx                # Ana sayfa: 4/8 Editöryal Analiz Stüdyosu + Araç Vitrini (<Suspense>)
      │   ├── katalog/page.tsx        # Faz sekmeli Marka & Kategori Kataloğu
      │   ├── kiyasla/page.tsx        # İki Ürünü Yan Yana Kıyaslama
      │   ├── muadil/page.tsx         # Ağırlıklı INCI Muadil (Dupe) Bulucu
      │   ├── rutin/page.tsx          # Aktif Madde Rutin Çakışma Kontrolü
      │   ├── sozluk/page.tsx         # Etki filtreli Türkçe İçerik Sözlüğü
      │   ├── semboller/page.tsx      # Dergi mizanpajlı Kozmetik Ambalaj İşaretleri Rehberi
      │   ├── rafim/page.tsx          # Açılış Tarihi, PAO Raf Sayacı & Gömülü Kara Liste
      │   ├── icerik/[slug]/page.tsx  # 109 etken madde monograf SSG SEO sayfası
      │   ├── marka/[slug]/page.tsx   # 18 marka SSG SEO sayfası
      │   ├── kategori/[slug]/page.tsx# 10 kategori SSG SEO sayfası
      │   ├── sitemap.ts              # https://saficerik.com.tr dinamik site haritası
      │   └── robots.ts               # Arama motoru izinleri
      ├── components/                 # Botanik Editorial istemci ve arayüz bileşenleri (14 bileşen)
      ├── data/
      │   ├── inci-db.json            # 109 INCI maddesi (%100 katalog eşleşmeli)
      │   ├── products.json           # 55 ürün (50 kozmetik, 3 hijyen, 2 temizlik)
      │   ├── clashes.json            # 8 aktif madde arası 28 çakışma kuralı
      │   └── symbols.json            # 9 ambalaj sembolü (pao-6m, pao-12m, uva-circle vb.)
      └── lib/
          ├── types.ts                # Tüm TypeScript arayüzleri
          ├── data.ts                 # TEKİL VERİ KATMANI (JSON -> Supabase geçiş noktası)
          ├── parser.ts               # Türkçe İ/I/ı/i duyarlı INCI, alias ve trName ayrıştırıcı
          ├── scorer.ts               # 0-100 cilt uyum skoru ve kara liste motoru
          ├── dupes.ts                # Baz çözücüler hariç ağırlıklı Jaccard benzerlik motoru
          └── storage.ts              # try/catch korumalı localStorage ve event senkronizasyonu
  ```

---

## 4. Çekirdek İş Mantığı ve Mimari Kurallar

* **Tekil Veri Erişimi:** Hiçbir sayfa veya bileşen `src/data/*.json` dosyalarını doğrudan okumaz; tüm okuma işlemleri `src/lib/data.ts` üzerinden geçer (`src/lib/` çekirdek motoru korunur).
* **Konsantrasyon & Puanlama Mantığı:**
  * Etiketteki **ilk 5 madde (`isCore: true` / `ANA`)** formülün ana gövdesini oluşturduğu için hem fayda hem de risk hesabında daha yüksek ağırlığa sahiptir ve raporda terracotta `ANA` vurgu etiketiyle işaretlenir.
  * **Kişisel Kara Liste Kuralı:** Aynı kara liste kuralı (ör. `"Parfüm"`) formülde birden fazla maddeyle (`Parfum`, `Linalool`, `Limonene`) eşleşse bile skordan yalnızca **1 kez `-20` puan** düşülür ve tek bir `border-l-2` uyarı satırında birleştirilir. Kullanıcı hem `Parfümsüz` anahtarını açmış hem de kara listeye `Parfüm` eklemişse çift ceza uygulanmaz.
  * **Hamilelik Hassasiyeti:** Retinol, Salisilik Asit, Benzoil Peroksit, Alfa Arbutin, Paraben, MI ve tüm **kimyasal/organik UV filtreleri** (`Octocrylene`, `Avobenzone`, `Ethylhexyl Salicylate`, `Tinosorb S`, `Tinosorb M`, `Uvinul T 150` vb.) `pregnancySafe: false` olarak işaretlenmiştir; mineral `Zinc Oxide` / `Titanium Dioxide` ve bitkisel `Bakuchiol` güvenli kabul edilir.
* **SSR & Hydration Güvenliği:** `scorer.ts` saf (pure) tutulur; `localStorage` verileri yalnızca istemcide `useEffect` sonrasında okunarak Next.js hydration uyuşmazlıkları sıfırlanmıştır.

---

## 5. Tamamlanan Fazlar ve Gelecek Yol Haritası (Backlog)

### Tamamlanan Aşamalar
* **Faz 1 — Tasarım Sistemi & İskelet:** Tailwind 3.4 Botanik Editorial tokenları, `Newsreader` + `Plus Jakarta Sans` + `JetBrains Mono` tipografisi, 4+1 sade `Header` ve SEO odaklı `Footer`.
* **Faz 2 — Ana Sayfa & Çerçevesiz Analiz Raporu:** 4/8 iki sütunlu canlı analiz stüdyosu, OCR etiket okuma, çerçevesiz monograf `ReportCard`, `Tümü | İlk 5 ANA | Dikkat` filtreleri, `BlacklistManager` ve `< 75` keten `CleanAlternatives` bandı.
* **Faz 3 — Etkileşimli Formül Araçları:** `/kiyasla`, `/muadil`, `/rutin` ve `/rafim` sayfalarının tamamının çerçevesiz Botanik Editorial mimarisine taşınması.
* **Faz 4 — Keşif, Rehber & Programatik SEO:** `/katalog`, `/sozluk`, `/semboller` ile `/icerik/[slug]`, `/marka/[slug]` ve `/kategori/[slug]` dinamik SSG monograf sayfalarının yenilenmesi.
* **Faz 5 — Katalog & INCI Sözlüğü Zenginleştirme:** Katalog `23 → 55` ürüne (`50 kozmetik`, `3 hijyen`, `2 temizlik`; `18` marka, `10` kategori), INCI sözlüğü `65 → 109` maddeye genişletildi; tüm 55 üründe `%100` (`766/766`) `parser.ts` eşleşmesi ve `150/150` statik SSG sayfa üretimi sağlandı.

### Henüz Koda Dökülmemiş Fikirler (Backlog)
1. **Ürün Detay Sayfaları (`/urun/[slug]`) & Affiliate Bağlantıları:** Ürünlerin yalnızca ana sayfa analizcisine (`/?product=<slug>`) taşınması yerine kendine ait kalıcı SEO sayfalarına ve temiz alternatif affiliate linklerine kavuşması.
2. **Open Beauty Facts API Yedeği (`src/lib/openBeautyFacts.ts`):** Yerel katalogda bulunmayan ürünlerin barkod veya ürün adıyla ücretsiz dış API'den sorgulanması.
3. **Yapay Zekâ Destekli Kamera Okuma (Gemini Vision API):** Tarayıcı içi `tesseract.js` OCR'a ek veya alternatif olarak; kavisli şişeler, düşük ışık ve çok küçük puntolu etiket fotoğraflarından yüksek doğruluklu INCI çıkarımı.
4. **Supabase (PostgreSQL + Auth) Geçişi:** 500+ ürün ölçeğinde `src/lib/data.ts` katmanını Supabase'e bağlamak; isteğe bağlı üyelikle kara liste, kişisel rutin ve PAO ürün rafını cihazlar arası eşitlemek.
5. **Çok Adımlı Tam Rutin Oluşturucu:** İkili aktif çakışma kontrolünün sabah/akşam çoklu ürün sıralama ve çakışma asistanına dönüştürülmesi.
