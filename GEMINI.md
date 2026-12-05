# Safİçerik — Proje Özeti ve Oturum Devir Rehberi (`GEMINI.md`)

> **Not:** Kök dizindeki `proje_plani.md` ilk kurulum planı referansı olarak korunmaktadır. Yeni bir oturumda çalışmaya başlarken bu dosyayı okuyarak kaldığımız yerden doğrudan devam edebilirsin.

---

## 1. Projenin Amacı ve Genel Çerçevesi

* **Proje:** **Safİçerik** (`saficerik.com` / `saficerik.com.tr`) — Kozmetik, dermokozmetik, kişisel hijyen ve temizlik ürünlerinin arkasındaki teknik **INCI** (*Ingredients / İçindekiler*) listelerini sade Türkçeye çeviren, reklamsız ve şeffaf içerik analiz platformu.
* **Temel Değer Önerisi:**
  * Karmaşık kimyasal adları kullanıcı dostu biçimde (**Türkçe ad üstte kalın**, teknik `INCI:` kodu altında küçük monospace) açıklamak.
  * 4 cilt profiline (`Yağlı / Akneli`, `Kuru / Hassas`, `Karma Cilt`, `Hamilelik / Emzirme`), `Parfümsüz` tercihine ve kullanıcının **Kişisel Kara Listesine** göre `0–100` cilt uyum skoru üretmek.
* **Kapsam & Faz Kurgusu:** Mağaza bazlı değil, **Marka + Kategori** eksenli yapı; ürünler tek şemada `scope: "kozmetik" | "hijyen" | "temizlik"` alanıyla tutulur.
* **Gelir & Büyüme Modeli:**
  * Skor `< 75` çıkan ürünlerin altında otomatik açılan **Parfümsüz & Temiz Alternatifler** üzerinden kozmetik affiliate (Trendyol / Hepsiburada) gelir modeli.
  * `/icerik/[slug]`, `/marka/[slug]` ve `/kategori/[slug]` sayfalarıyla uzun kuyruklu Google aramalarından programatik SEO trafiği.

---

## 2. Kullanılan Teknolojiler ve Klasör Yapısı

* **Teknoloji Yığını:**
  * **Çatı:** Next.js `15.5` (App Router, `Promise<{ slug }>` async params standardı, SSG statik üretim) + React `19` + TypeScript (`strict`).
  * **Stil & Tipografi:** Tailwind CSS `3.4`, `lucide-react` ikonları + özel çizim SVG ambalaj sembolleri, `next/font/google` (`Newsreader`, `Inter`, `JetBrains Mono` — `latin-ext` Türkçe destekli).
  * **İstemci Özellikleri:** `tesseract.js` (dinamik `import()` ile tarayıcı içi OCR etiket okuma), `localStorage` (`saficerik_blacklist` ve `saficerik_shelf` — üyeliksiz veri saklama).
  * **Derleme Durumu:** `npm run build` sıfır hatayla çalışıyor (`96/96` statik sayfa üretiliyor).

* **Mevcut Klasör Yapısı:**
  ```text
  saficerik/
  ├── proje_plani.md                  # İlk faz kurulum planı (korunuyor)
  ├── GEMINI.md                       # Güncel proje özeti ve devir notları
  └── src/
      ├── app/
      │   ├── layout.tsx              # Kök şablon, fontlar, Header & Footer
      │   ├── page.tsx                # Ana sayfa: Etiket Analizi (<Suspense>)
      │   ├── katalog/page.tsx        # Marka & Kategori Kataloğu
      │   ├── kiyasla/page.tsx        # İki Ürünü Yan Yana Kıyaslama
      │   ├── muadil/page.tsx         # Ağırlıklı INCI Muadil (Dupe) Bulucu
      │   ├── rutin/page.tsx          # Aktif Madde Rutin Çakışma Kontrolü
      │   ├── sozluk/page.tsx         # SkinSort tarzı Türkçe İçerik Sözlüğü
      │   ├── semboller/page.tsx      # Kozmetik Ambalaj İşaretleri Rehberi
      │   ├── rafim/page.tsx          # Açılış Tarihi & PAO (6M/12M) Raf Sayacı
      │   ├── icerik/[slug]/page.tsx  # 65 etken madde SSG SEO sayfası
      │   ├── marka/[slug]/page.tsx   # 10 marka SSG SEO sayfası
      │   ├── kategori/[slug]/page.tsx# 8 kategori SSG SEO sayfası
      │   ├── sitemap.ts              # https://saficerik.com.tr dinamik site haritası
      │   └── robots.ts               # Arama motoru izinleri
      ├── components/                 # İstemci ve arayüz bileşenleri (14 bileşen)
      ├── data/
      │   ├── inci-db.json            # 65 temel INCI maddesi
      │   ├── products.json           # 23 ürün (20 kozmetik, 2 hijyen, 1 temizlik)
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

## 3. Alınan Tasarım / İşlev Kararları ve Aklımızdaki Fikirler

### Uygulanan Kararlar
* **Tekil Veri Erişimi:** Hiçbir sayfa veya bileşen `src/data/*.json` dosyalarını doğrudan okumaz; tüm okuma işlemleri `src/lib/data.ts` üzerinden geçer.
* **Konsantrasyon & Puanlama Mantığı:**
  * Etiketteki **ilk 5 madde (`isCore: true` / `ANA`)** formülün ana gövdesini oluşturduğu için hem fayda hem de risk hesabında daha yüksek ağırlığa sahiptir.
  * **Kişisel Kara Liste Kuralı:** Aynı kara liste kuralı (ör. `"Parfüm"`) formülde birden fazla maddeyle (`Parfum`, `Linalool`, `Limonene`) eşleşse bile skordan yalnızca **1 kez `-20` puan** düşülür ve tek bir kırmızı uyarı kartında birleştirilir. Kullanıcı hem `Parfümsüz` anahtarını açmış hem de kara listeye `Parfüm` eklemişse çift ceza uygulanmaz.
  * **Hamilelik Hassasiyeti:** Retinol, Salisilik Asit, Benzoil Peroksit, Alfa Arbutin, Paraben, MI ve tüm **kimyasal/organik UV filtreleri** (`Octocrylene`, `Tinosorb S`, `Uvinul T 150`) `pregnancySafe: false` olarak işaretlenmiştir; mineral `Zinc Oxide` güvenli kabul edilir.
* **SSR & Hydration Güvenliği:** `scorer.ts` saf (pure) tutulur; `localStorage` verileri yalnızca istemcide `useEffect` sonrasında okunarak Next.js hydration uyuşmazlıkları sıfırlanmıştır.
* **Geniş Ekran Yerleşimi:** Mevcut prototipte `max-w-7xl` geniş ekran düzeni, ana sayfada koyu mürdüm vitrin + `5/7` iki sütunlu canlı analiz stüdyosu ve diğer listelerde 3 sütunlu kart ızgarası uygulanmıştır.

### Henüz Koda Dökülmemiş Fikirler (Backlog)
* **Open Beauty Facts API Yedeği (`src/lib/openBeautyFacts.ts`):** Yerel katalogda bulunmayan ürünlerin barkod veya ürün adıyla ücretsiz dış API'den sorgulanması.
* **Yapay Zekâ Destekli Kamera Okuma (Gemini Vision API):** Tarayıcı içi `tesseract.js` OCR'a ek veya alternatif olarak; kavisli şişeler, düşük ışık ve çok küçük puntolu etiket fotoğraflarından yüksek doğruluklu INCI çıkarımı.
* **Supabase (PostgreSQL + Auth) Geçişi:** 500+ ürün ölçeğinde `src/lib/data.ts` katmanını Supabase'e bağlamak; isteğe bağlı üyelikle kara liste, kişisel rutin ve PAO ürün rafını cihazlar arası eşitlemek.
* **Ürün Detay Sayfaları (`/urun/[slug]`) & Affiliate Bağlantıları:** Ürünlerin yalnızca ana sayfa analizcisine (`/?product=<slug>`) taşınması yerine kendine ait kalıcı SEO sayfalarına ve temiz alternatif affiliate linklerine kavuşması.
* **Çok Adımlı Tam Rutin Oluşturucu:** İkili aktif çakışma kontrolünün (`Ürün 1 + Ürün 2`) sabah/akşam çoklu ürün sıralama ve çakışma asistanına dönüştürülmesi.

---

## 4. Mevcut Prototipte Neler Kalacak, Neler Değişecek? (~%90 Yenilenme Notu)

> **Kritik Not:** Şu anki uygulama tüm modülleri çalışan uçtan uca bir prototiptir; ancak hedeflediğimiz nihai ürün vizyonu doğrultusunda **mevcut arayüzün, sayfa kurgusunun ve görsel sunumun yaklaşık %90'ı yenilenecektir.**

* **Kalacak Çekirdek (~%10):**
  * Next.js 15 + TypeScript + Tailwind temel kurulumu ve hatasız SSG/SEO altyapısı (`sitemap.ts`, `robots.ts`).
  * `src/lib/data.ts` soyutlama mimarisi ile `parser.ts`, `scorer.ts`, `dupes.ts` ve `storage.ts` içindeki doğrulanmış hesaplama/eşleştirme mantığı (Türkçe `İ/I/ı/i` normalizasyonu, ilk 5 `ANA` bileşen kuralı, tekil kara liste cezası vb.).
  * Temizlenmiş çekirdek veri şemaları (`inci-db.json`, `clashes.json`, `symbols.json` yapıları) ve çift dilli sade Türkçe anlatım ilkesi.

* **Değişecek / Yenilenecek Kısımlar (~%90):**
  * Görsel kimlik, renk paleti, tipografik hiyerarşi, boşluk/kart dili ve navigasyon mimarisi (8 sekmeli yoğun üst menü yerine daha rafine ve odaklı bilgi mimarisi).
  * Ana sayfa stüdyosu, rapor kartı (`ReportCard`), katalog, kıyaslama, muadil bulucu, sözlük ve PAO raf sayfalarının tüm UI/UX bileşenleri (`src/components/` ve `src/app/` görünümleri).
  * Ürün veri kapsamı, ürün sayfası akışı ve kamera/barkod okuma deneyimi.

---

## 5. Sıradaki Adımlar

1. **Yeni Tasarım Yönünü Netleştirme:** Yeni oturumda ilk olarak yenilenecek `%90`'lık görsel dil, renk/font sistemi, menü sadeleştirmesi ve sayfa öncelikleri üzerinde hizalan.
2. **Yeni Tasarım Sistemini Kurma (`globals.css`, `tailwind.config.ts`, `layout.tsx`):** Kararlaştırılan yeni estetiği ve şablon iskeletini oluştur.
3. **Çekirdek Motoru Koruyarak Arayüzü Yeniden İnşa Etme:** `src/lib/` altındaki çalışan analiz, muadil ve veri katmanını koruyup geliştirerek yeni nesil sayfa ve bileşenleri sıfırdan temizce kodla.
4. **Veri & Entegrasyon Genişletmesi:** Ürün/madde veritabanını büyüt, gerekli dış servisleri (`openBeautyFacts` / Vision OCR / Supabase hazırlığı) bağla ve yayına al.
