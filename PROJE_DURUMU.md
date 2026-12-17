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
- [x] **Adım 3 (F2, F14) — Mobil Analiz Akışı, Sabit Özet Çubuğu ve Dokunma Hedefleri:** Mobil görünümde `"İçeriği Analiz Et"` aksiyonu veya örnek/katalog ürünü yüklemesi sonrasında analiz raporuna yumuşak otomatik kaydırma, rapor görüntülendikten sonra aşağı kaydırırken ürün adını ve skoru (veya *"Güvenilir skor üretilemedi"* durumunu) gösteren ince ve çerçevesiz sabit (`sticky`) mobil özet çubuğu, tüm etkileşimli kontrollerde en az `44x44px` dokunma alanı ve `375px` genişlikte sıfır yatay taşma güvencesi.
- [x] **Adım 4 (F13, F17, F20) — Erişilebilirlik: Odak Halkaları, Ok Tuşu Klavye Desteği ve WCAG AA Kontrast:** Tüm etkileşimli öğelerde `outline` kaldıran `focus:outline-none` / düşük kontrastlı `ring-botanical/25` yerine `globals.css` içinde tek tip `2px #26463B` `:focus-visible` halkası; cilt profili, PAO, rutin etken ve sözlük etki filtrelerinde `radiogroup` + roving `tabindex` + ok/Home/End tuşları (`src/lib/roving.ts`); `Tümü | İlk 5 ANA | Dikkat`, katalog kapsamı ve muadil mod çubuklarında `tablist`/`tab`/`tabpanel` (`aria-controls`, `aria-labelledby`); ambalaj sembolü popover'ında `aria-haspopup`/`aria-controls`, ok tuşlu gezinme ve Escape ile kapanıp odağı tetikleyiciye döndürme; `stone/60–80` placeholder/metinler düz `stone`, terracotta metinler `terracotta-ink` (`#9E4A31`) ile ≥ 4.5:1.
- [x] **Adım 5 — Son Görsel Cila (Polish):** `Header` açılır menüleri ve mobil çekmecede `Escape` ile kapanış sonrası odağın tetikleyici düğmeye dönmesi, `layout.tsx` içeriğe atla bağlantısı, `globals.css` başlık dengeleme (`text-wrap: balance`) ve marka tonlu imleç/vurgu renkleri; `semboller` alt başlığındaki serif sızıntısının ve `CompareClient`/`ProductSymbolRow` başlık hiyerarşisinin düzeltilmesi; `DupeFinderClient` cilt profili haplarının Botanik Adaçayı sistemine eşitlenmesi; `AnalyzerClient` (`1024px` aksiyon satırı ve kurtarma bağlantılı boş durum), `ShelfTrackerClient` (`375px` mobil kart başlığı), `CleanAlternatives` (dinamik 1–3 sütun), `ReportCard` (optik sütun hizalama ve `tabular-nums`) ve tüm sayfalarda `prefers-reduced-motion` uyumlu hedefli geçişlerin tutarlılaştırılması.

---

## 3. Sonraki Fazlar (Backlog)

- [ ] **Açık Ürün Verisi ve Yapay Zekâ Destekli Etiket Okuma Entegrasyonları:** Yerel katalogda yer almayan ürünler için barkod/isim tabanlı `Open Beauty Facts` API yedeğinin (`src/lib/openBeautyFacts.ts`) ve kavisli/düşük ışıklı ambalaj fotoğrafları için yüksek doğruluklu kamera okuma katmanının devreye alınması.
- [ ] **Çok Adımlı Sabah/Akşam Rutin Oluşturucu ve Supabase Ölçekleme Geçişi:** İkili aktif çakışma aracının çoklu ürün sıralama ve sabah/akşam tam rutin asistanına genişletilmesi; `500+` ürün ölçeğinde yalnızca `src/lib/data.ts` katmanı güncellenerek PostgreSQL (`Supabase`) ve isteğe bağlı cihazlar arası raf/kara liste eşitlemesine geçilmesi.
