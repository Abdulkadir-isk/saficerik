> **ARŞİV — güncel değil; güncel referanslar GEMINI.md, DESIGN.md, PRODUCT.md**

# Safİçerik — Google Antigravity Nihai Proje & Kurulum Planı

**Domain:** `saficerik.com` veya `saficerik.com.tr` *(Natro'da müsait doğrulandı)*

**Teknoloji:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + Vercel (0 TL Başlangıç)

**Veri Stratejisi:** Faz 1 Statik JSON (`src/data/`) + `src/lib/data.ts` soyutlama katmanı → 500+ üründe tek dosya değişikliğiyle **Supabase (PostgreSQL)** geçişine hazır + [Open Beauty Facts](https://world.openbeautyfacts.org/) ücretsiz API yedeği.

**Geliştirme Ortamı:** Google Antigravity

## 1. Ürün Kapsamı ve Büyüme Fazları

* **Faz 1 (İlk Yayın — Sadece Kozmetik & Dermokozmetik):** Yüz Temizleme, Serum, Nemlendirici, Güneş Kremi, Tonik, Makyaj ve Saç Bakımı. Mağaza bazlı değil, **Marka + Kategori** bazlı katalog (`/marka/[slug]`, `/kategori/[slug]`).

* **Faz 2 (Trafik Oturunca):** Kişisel Hijyen (Şampuan, Duş Jeli, Deodorant, Diş Macunu, Bebek Bakımı).

* **Faz 3 (İsteğe Bağlı Genişleme):** Ev Temizlik Ürünleri (Deterjan, Yüzey Temizleyici, Yumuşatıcı).

*Tüm ürünler aynı veri şemasında `scope` (`kozmetik` | `hijyen` | `temizlik`) alanıyla tutulur; yeni faz açarken tasarım veya kod yapısı bozulmaz.*

## 2. Tasarım Sistemi ve Kullanıcı Dili

**Düzen:** Perplexity tarzı merkez odaklı tek sütun (`max-w-3xl` / `max-w-4xl`), bol boşluklu, reklamsız editöryal arayüz.

| Rol | Hex | Kullanım | 
| ----- | ----- | ----- | 
| **Ana Zemin (Warm Porcelain)** | `#FAF5F2` | Sayfa arka planı | 
| **Kart Yüzeyi** | `#FFFFFF` | Analiz kutusu, rapor ve katalog kartları | 
| **Ana Metin (Deep Plum)** | `#3D1E2E` | Başlıklar, güçlü vurgular, koyu butonlar | 
| **İkincil Metin (Muted Plum)** | `#6E495A` | Açıklamalar, alt metinler | 
| **Kenarlık (Dusty Rose)** | `#E8C5C8` | İnce `1px` çerçeveler ve ayraçlar | 
| **Rozet Zemini** | `#F4E7E6` / `#FDF0F2` | Etiket hapları ve uyarı kutuları | 
| **Birincil CTA (Raspberry)** | `#C94A6A` | "İçeriği Analiz Et" butonu, aktif sekmeler | 
| **Koyu Vurgu (Deep Berry)** | `#9B2242` | Hover durumları ve yüksek dikkat uyarıları | 

**Tipografi:** Başlıklarda `Newsreader` (veya `Playfair Display`), arayüzde `Inter`, INCI kodları ve skorlarda `JetBrains Mono`.

**Kullanıcı Dostu Dil Kuralı (INCI Çözümü):**

* Menü adları sade Türkçe olur: **Etiket Analizi**, **Katalog & Markalar**, **Rutin Çakışma**, **İçerik Sözlüğü**.

* Analiz başlığının yanında tıklanabilir **`(INCI nedir?)`** bilgi kutusu bulunur (*"Aqua = Su, Tocopherol = E Vitamini..."*).

* Sonuç tablosu ve sözlük kartlarında **Türkçe ad üstte kalın**, teknik `INCI: ...` kodu hemen altında küçük monospace olarak gösterilir; arama ikisini de eşleştirir.

## 3. Sayfa ve Modül Mimarisi

```
saficerik/
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Porcelain tema, Google Fonts, Üst Menü, Footer
│   │   ├── page.tsx                    # 1. Etiket Analizi (Ana Sayfa)
│   │   ├── katalog/page.tsx            # 2. Marka & Kategori Kataloğu
│   │   ├── marka/[slug]/page.tsx       # Marka SEO sayfaları (/marka/la-roche-posay)
│   │   ├── kategori/[slug]/page.tsx    # Kategori SEO sayfaları (/kategori/gunes-kremi)
│   │   ├── rutin/page.tsx              # 3. Rutin Çakışma Kontrolü
│   │   ├── sozluk/page.tsx             # 4. Türkçe İçerik Sözlüğü
│   │   ├── icerik/[slug]/page.tsx      # Etken madde SEO sayfaları (/icerik/niacinamide)
│   │   └── sitemap.ts                  # Otomatik dinamik SEO site haritası
│   ├── components/
│   │   ├── AnalyzerBox.tsx             # İçindekiler yapıştırma + cilt profili + (INCI nedir?)
│   │   ├── ReportCard.tsx              # 0-100 skor + dağılım grafiği + çift dilli madde tablosu
│   │   ├── CleanAlternatives.tsx       # Skor < 75 ise parfümsüz/temiz alternatif öneri kartları
│   │   ├── CatalogBrowser.tsx          # Faz 1/2/3 + Marka hapları + Kategori + Arama
│   │   └── RoutineChecker.tsx          # 2-4 etken madde çakışma kontrolü
│   ├── data/
│   │   ├── inci-db.json                # Hazır verdiğimiz 60+ temel etken madde (büyütülebilir)
│   │   ├── products.json               # Popüler Türkiye kozmetik ürünleri (marka + kategori + INCI)
│   │   └── clashes.json                # Etken madde çakışma kuralları
│   └── lib/
│       ├── data.ts                     # TEK VERİ KATMANI (Bugün JSON, büyüyünce Supabase)
│       ├── parser.ts                   # INCI temizleme, alias eşleştirme, Türkçe/INCI arama
│       ├── scorer.ts                   # Cilt tipine göre 0-100 puanlama motoru
│       └── openBeautyFacts.ts          # Veritabanında yoksa barkod/isimle OBF API sorgusu
└── next.config.ts

```

## 4. Gelir ve Trafik Planı

1. **Kozmetik Affiliate (Birincil Gelir):** Skor 75'in altında çıkan her ürünün altına otomatik açılan **Parfümsüz & Temiz Alternatif Önerileri** kartlarına Trendyol / Hepsiburada affiliate linkleri bağlanır.

2. **Programatik SEO + AdSense:** `/icerik/[slug]`, `/marka/[slug]` ve `/kategori/[slug]` sayfaları Google'da uzun kuyruklu aramalardan (ör. *"phenoxyethanol zararlı mı"*, *"cerave nemlendirici içindekiler"*) düzenli organik trafik çeker.

3. **2. Faz (İsteğe Bağlı):** Telefon kamerasıyla ürün arkası fotoğrafından INCI okuma (Gemini Vision API) + kişisel rutin kaydetme (Supabase Auth).

## 5. Google Antigravity'de Adım Adım Başlangıç

### Adım 1 — Projeyi Aç ve Veri Dosyasını Yerleştir

1. Google Antigravity'de yeni bir klasör (`saficerik`) aç.

2. Yanında verdiğim **`inci-db.json`** dosyasını `src/data/inci-db.json` konumuna kopyala.

### Adım 2 — Google Antigravity'ye Yapıştıracağın 1. Komut (İskelet & Analizci)

> Next.js 15 (App Router), TypeScript ve Tailwind CSS ile **Safİçerik** Türkçe kozmetik etiket analiz uygulamasını kur.
>
> **Tasarım:** Perplexity tarzı merkez odaklı tek sütun (`max-w-4xl`). Arka plan `#FAF5F2`, kartlar `#FFFFFF`, kenarlıklar `#E8C5C8`, ana metin `#3D1E2E`, ikincil metin `#6E495A`, ana CTA `#C94A6A` (hover `#9B2242`). Başlıklar `Newsreader`, gövde `Inter`, teknik kodlar `JetBrains Mono`.
>
> **Üst Menü (4 Sekme):** `Etiket Analizi` (`/`), `Katalog & Markalar` (`/katalog`), `Rutin Çakışma` (`/rutin`), `İçerik Sözlüğü` (`/sozluk`).
>
> **Veri Mimarisi:** `src/data/inci-db.json` dosyasını kullanan `src/lib/data.ts`, `src/lib/parser.ts` ve `src/lib/scorer.ts` dosyalarını oluştur (tüm veri erişimi `data.ts` üzerinden geçsin ki ileride Supabase'e tek dosyadan geçilebilsin).
>
> **Ana Sayfa (`/`):** Başlığın altında tıklanabilir `(INCI nedir?)` açıklama kutusu, cilt profili seçici (`Yağlı/Akneli`, `Kuru/Hassas`, `Karma`, `Hamile/Emzirme`), `Parfümsüz` anahtarı, büyük içerik yapıştırma kutusu ve 4 hazır örnek buton olsun. Analiz sonucunda 0–100 cilt uyum skoru, ilk 5 ana bileşen işareti, **Türkçe ad üstte kalın / INCI kodu altta küçük** madde tablosu ve skor 75'ten düşükse **Parfümsüz & Temiz Alternatif Önerileri** kutusu görünsün.

### Adım 3 — 2. Komut (Katalog, Rutin, Sözlük ve SEO)

> Şimdi `/katalog`, `/rutin`, `/sozluk` ve dinamik SEO sayfalarını (`/icerik/[slug]`, `/marka/[slug]`, `/kategori/[slug]`) ekle.
>
> * `src/data/products.json` içine Türkiye'de çok satan 20 kozmetik ürününü (La Roche-Posay, CeraVe, Bioderma, The Purest Solutions, Garnier, Nivea, Isana, Sebamed) `scope: "kozmetik"`, `brand`, `category`, `inci` alanlarıyla koy.
>
> * `/katalog` sayfasında mağaza filtresi olmasın; sadece **Faz seçici (Kozmetik / Hijyen / Temizlik)**, **Marka hapları**, **Kategori** ve **Arama** olsun. Her ürün kartındaki "Etiketi Çözümle" butonu ürünü ana sayfadaki analizciye aktarsın.
>
> * `src/app/sitemap.ts` dosyasını tüm `/icerik/[slug]`, `/marka/[slug]` ve `/kategori/[slug]` URL'lerini üretecek şekilde oluştur.

### Adım 4 — Canlıya Alma (Vercel)

1. Projeyi GitHub'a yükle, [Vercel](https://vercel.com/) hesabından repoyu bağla ve **Deploy** et.

2. Satın aldığın `saficerik.com` / `saficerik.com.tr` alan adını Vercel Domains kısmından bağla ve `sitemap.xml` adresini Google Search Console'a ekle.