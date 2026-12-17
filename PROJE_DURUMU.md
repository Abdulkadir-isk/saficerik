# Safİçerik — Güncel Proje Durumu ve Yol Haritası (`PROJE_DURUMU.md`)

> **Tasarım & Ürün Referansları:** Görsel sistem kuralları için `DESIGN.md` (*Botanik Editorial — Çerçevesiz Monograf*), ürün ilkeleri ve kapsam sınırları için `PRODUCT.md` ve teknik mimari özeti için `GEMINI.md` esas alınır.

---

## 1. Mevcut Sistem Özeti

* **Tasarım Sistemi:** Botanik Editorial (`#FAF9F6` sıcak kırık beyaz zemin, `#F2EFE9` ham keten alanlar, `#26463B` botanik adaçayı marka vurgusu, `#B55A3F` ilk 5 `ANA` bileşen terracotta vurgusu; kutu içinde kutu içermeyen çerçevesiz mizanpaj).
* **Veri Katmanı (`src/lib/data.ts`):**
  * **INCI Sözlüğü (`src/data/inci-db.json`):** Tekil kimyasal bazında ayrıştırılmış **`257`** bileşen monografı (`/icerik/[slug]`).
  * **Ürün Kataloğu (`src/data/products.json`):** **`55`** gerçek INCI listeli ürün (`50` kozmetik, `3` kişisel hijyen, `2` ev temizlik; `18` marka, `10` kategori) — `parser.ts` üzerinde **`766/766` (`%100`)** doğrudan INCI eşleşmesi.
  * **Rutin Çakışma Kuralları (`src/data/clashes.json`):** **`8`** temel aktif madde arasında **`28`** ikili etkileşim ve sabah/akşam kullanım kuralı.
  * **Ambalaj İşaretleri (`src/data/symbols.json`):** **`9`** özel çizim SVG kozmetik ambalaj sembolü rehberi.
* **Derleme & SSG Durumu:** `npm run build` sıfır derleme/tip hatasıyla çalışmakta ve **`257`** `/icerik/[slug]` monografı dahil toplam **`298/298`** statik SSG sayfası üretmektedir.

---

## 2. 5 Adımlık Geliştirme Yol Haritası

- [x] **Adım 1 — Skor Güvenilirlik Eşiği, Kalıcı Tercihler ve Kara Liste Entegrasyonu:** Eşleşme oranı (`>= %50`) ve ilk 5 `ANA` bileşen tam eşleşme şartına dayalı skor güvenilirlik kontrolü (`isReliable`), cilt profili ile `Parfümsüz` tercihinin `localStorage` üzerinde kalıcı senkronizasyonu ve kişisel kara listenin `CleanAlternatives`, `/kiyasla` ve `/muadil` araçlarına tam entegrasyonu.
- [x] **Adım 2 (F6) — INCI Veri Tabanı Kimyasal Normalizasyonu ve Tekil Monograf Ayrıştırması:** `src/data/inci-db.json` içerisinde tek kayıtta gruplanmış farklı kimyasalların (`Zinc Oxide` / `Titanium Dioxide`, `Citric Acid` / `Sodium Hydroxide` / `Sodium Citrate` / `Disodium EDTA`, farklı UV filtreleri, yağ alkolleri, koku alerjenleri, koruyucular, asit/vitamin türevleri, amino asitler ve yüzey aktifler) doğru Türkçe ad, rol, `0–5` komedojenik derece, risk, `pregnancySafe` ve müstakil `slug` ile `257` ayrı monograf kaydına bölünmesi; `products.json` ve `clashes.json` ile `%100` `parser.ts` uyumunun doğrulanması.
- [ ] **Adım 3 — Müstakil Ürün Detay Sayfaları (`/urun/[slug]`) ve Temiz Alternatif Affiliate Bağlantıları:** Katalog ürünlerinin ana analizci parametresi (`/?product=<slug>`) dışında kalıcı ürün SEO sayfalarına kavuşturulması ve yalnızca `< 75` uyum skorlu ürünlerin altında açılan temiz alternatif kartlarına şeffaf affiliate bağlantılarının eklenmesi.
- [ ] **Adım 4 — Açık Ürün Verisi ve Yapay Zekâ Destekli Etiket Okuma Entegrasyonları:** Yerel katalogda yer almayan ürünler için barkod/isim tabanlı `Open Beauty Facts` API yedeğinin (`src/lib/openBeautyFacts.ts`) ve kavisli/düşük ışıklı ambalaj fotoğrafları için yüksek doğruluklu kamera okuma katmanının devreye alınması.
- [ ] **Adım 5 — Çok Adımlı Sabah/Akşam Rutin Oluşturucu ve Supabase Ölçekleme Geçişi:** İkili aktif çakışma aracının çoklu ürün sıralama ve sabah/akşam tam rutin asistanına genişletilmesi; `500+` ürün ölçeğinde yalnızca `src/lib/data.ts` katmanı güncellenerek PostgreSQL (`Supabase`) ve isteğe bağlı cihazlar arası raf/kara liste eşitlemesine geçilmesi.
