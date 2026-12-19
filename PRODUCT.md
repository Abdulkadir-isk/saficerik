# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Birincil kullanıcılar; Türkiye'de kozmetik, dermokozmetik, kişisel hijyen ve ev temizlik ürünlerinin içeriklerini satın almadan veya bakım rutinine eklemeden önce anlamak isteyen son tüketicilerdir — özellikle **yağlı / akneye meyilli ciltliler**, **kuru / hassas ve alerjiye yatkın ciltliler** ile **hamilelik ve emzirme dönemindeki anneler**.

Ürün iki dengeli kullanım anına aynı anda hizmet eder:
1. **Satın alma öncesi hızlı kontrol (mobil & e-ticaret):** Mağaza ya da eczane rafı başında ürün etiketinin fotoğrafını çekerek (OCR) veya çevrimiçi alışveriş sırasında içindekiler metnini yapıştırarak/katalogdan seçerek saniyeler içinde *"Bu formül cildime, parfümsüz tercihime veya kişisel kara listeme uygun mu?"* sorusuna net yanıt almak.
2. **Evde derinlemesine formül ve rutin araştırması (mobil & masaüstü):** İki ürünün formülünü yan yana kıyaslamak, içerik örtüşmesi yüksek muadil ürünleri keşfetmek, sabah/akşam aktif maddelerinin birbiriyle çakışıp çakışmadığını doğrulamak ve banyo rafındaki açılmış ürünlerin PAO (kapak açıldıktan sonraki kullanım ömrü) süresini takip etmek.

## Product Purpose

Kozmetik, kişisel bakım ve temizlik ürünlerinin arkasındaki teknik **INCI** (*International Nomenclature of Cosmetic Ingredients*) listelerini sade Türkçeye çevirmek ve kullanıcının kendi cilt profiline göre şeffaf, bilimsel temelli bir içerik analizi yapmasını sağlamak.

Tüketiciyi pazarlama vaatlerine veya bağlamdan kopuk "kimyasal korkusuna" bırakmadan; formülün ana gövdesini hangi maddelerin oluşturduğunu, hangi bileşenlerin neden faydalı ya da dikkat gerektiren grupta yer aldığını üyeliksiz olarak görünür kılar. Başarı; kullanıcının herhangi bir etiketi tek bakışta çözümleyip kendi hassasiyetlerine göre gerekçeli karar verebilmesi ve düşük uyumlu (`< 75` skorlu) bir üründe aynı kategorideki daha temiz, parfümsüz alternatiflere güvenle yönlendirilebilmesidir.

## Positioning

- **Konsantrasyon ve Cilt Profili Bağlamlı Türkçe INCI Çözümlemesi:** Tek tip "iyi/kötü" damgası vuran veya yabancı dilde kalan içerik araçlarından farklı olarak her bileşeni **sade Türkçe ad birincil, resmi `INCI` kodu ikincil** olacak şekilde çift katmanlı sunar; listedeki **ilk 5 maddeyi (`ANA` bileşenler)** formülün asıl gövdesi kabul ederek puanlamada daha yüksek ağırlıklandırır.
- **Kalıcı Olarak Reklamsız ve Sponsorlu Skorsuz Tarafsızlık:** Platformda banner/display reklam (AdSense vb.) veya marka sponsorlu puanlama yer almaz. Gelir modeli yalnızca uyum skoru `75`'in altında çıkan ürünlerin altında açılan **Parfümsüz & Temiz Alternatifler** üzerinden şeffaf affiliate (Trendyol / Hepsiburada) bağlantılarına ve uzun kuyruklu programatik SEO trafiğine dayanır.
- **Mağaza Bağımsız, Üyeliksiz Kişiselleştirme:** Katalog perakende zincirlerine göre değil, **Marka + Kategori** ekseninde ve çoklu kapsam (`kozmetik`, `hijyen`, `temizlik`) şemasında yapılandırılır; kişisel kara liste ve PAO ürün rafı üyelik gerektirmeden istemci tarafında (`localStorage`) çalışır.

## Operating Context

- **Kullanım ortamları:** Mağaza veya eczane koridorunda telefon kamerasıyla ürün arkası etiketi okuturken, e-ticaret ürün sayfalarından `Ingredients / İçindekiler` metni kopyalarken, Google'da tekil etken madde/marka/kategori aramasıyla doğrudan monograf sayfalarına inerken veya evdeki ürün ambalajlarının üzerindeki açık kavanoz (`6M`, `12M` PAO) ve `UVA` gibi sembolleri kontrol ederken kullanılır.
- **Temel iş akışları:**
  - Serbest INCI metni yapıştırma, fotoğraf/kamera üzerinden tarayıcı içi OCR ile etiket okuma veya katalogdan (`/?product=<slug>`) ürün seçerek anlık analiz çalıştırma.
  - 4 cilt profili (`Yağlı / Akneli`, `Kuru / Hassas`, `Karma Cilt`, `Hamilelik / Emzirme`), `Parfümsüz` anahtarı ve **Kişisel Kara Liste** güncellendiğinde `0–100` skorun ve gerekçeli uyarıların anında yeniden hesaplanması.
  - İki ürünü yan yana kıyaslama (`/kiyasla`), baz çözücüler hariç ağırlıklı Jaccard benzerliğiyle formül muadili bulma (`/muadil`), 8 aktif madde arasında sabah/akşam rutin çakışması testi (`/rutin`), etki filtreli Türkçe içerik sözlüğü (`/sozluk`), ambalaj işaretleri rehberi (`/semboller`) ve PAO açılış tarihi / raf ömrü sayacı (`/rafim`).

## Capabilities and Constraints

- **Doğrulanmış çekirdek iş mantığı:**
  - Türkçe `İ/I/ı/i` duyarlı INCI, `aliases` ve `trName` ayrıştırıcı (`src/lib/parser.ts`).
  - `0–100` cilt uyum skoru motoru (`src/lib/scorer.ts`): İlk 5 sıradaki `ANA` bileşenler (`isCore: true`) fayda ve risk hesabında yüksek ağırlık taşır. Aynı kişisel kara liste kuralı (ör. `"Parfüm"`) formülde birden fazla bileşenle (`Parfum`, `Linalool`, `Limonene`) eşleşse dahi skordan yalnızca **1 kez `-20` puan** düşülür; kullanıcı hem `Parfümsüz` tercihini açmış hem kara listeye `Parfüm` eklemişse çift ceza uygulanmaz.
  - Hamilelik/emzirme güvenlik kuralları: Retinol, Salisilik Asit, Benzoil Peroksit, Alfa Arbutin, Paraben, MI ve tüm kimyasal/organik UV filtreleri (`Octocrylene`, `Avobenzone`, `Ethylhexyl Salicylate`, `Tinosorb S`, `Tinosorb M`, `Uvinul T 150` vb.) `pregnancySafe: false` olarak işaretlenir; mineral UV filtreleri (`Zinc Oxide`, `Titanium Dioxide`) ve `Bakuchiol` güvenli kabul edilir.
  - Tarayıcı içi dinamik `tesseract.js` OCR etiket okuma ve satır sonu tire/başlık temizleme.
  - `Packaging3DStage` (`three.js` ile prosedürel 3D ambalaj önizlemesi; `next/dynamic` ile dinamik yüklenir, ekran dışında ve gizli sekmede duraklatılır).
  - Programatik SSG SEO sayfaları: `/icerik/[slug]`, `/marka/[slug]`, `/kategori/[slug]`, dinamik `sitemap.ts` ve `robots.ts` (`298` statik sayfa; `icon.svg` ile `299` build çıktısı).
- **Teknik ve mimari kısıtlar:**
  - **Yığın sınırları:** Next.js `15` (App Router, `Promise<{ slug }>` async params, SSG), React `19`, TypeScript (`strict`), Tailwind CSS `3.4` (Tailwind v3.4 korunur; v4 kullanılmaz).
  - **Tekil veri katmanı:** Hiçbir sayfa veya bileşen `src/data/*.json` dosyalarını doğrudan okumaz; tüm veri erişimi `src/lib/data.ts` üzerinden geçer.
  - **SSR & Hydration güvenliği:** `scorer.ts` saf (pure) tutulur; `localStorage` (`saficerik_blacklist`, `saficerik_preferences`, `saficerik_shelf`) yalnızca istemcide `useEffect` sonrasında okunur.
  - **Tıbbi sorumluluk sınırı:** Analizler yalnızca kozmetik içerik okuryazarlığı amaçlıdır; tıbbi teşhis veya dermatolojik tedavi önerisi yerine geçmez.
- **Terminoloji kuralları:**
  - Navigasyon ve araç adları sade Türkçe tutulur (`Etiket Analizi`, `Katalog`, `Ürün Kıyasla`, `Muadil Bulucu`, `Rutin Kontrolü`, `İçerik Sözlüğü`, `Ambalaj İşaretleri`, `Rafım`).
  - Bileşen gösteriminde Türkçe ad her zaman birincil, resmi `INCI` adı ikincil teknik referans olarak sunulur; ilk 5 madde `ANA`, madde grupları ise `Faydalı`, `Temel` ve `Dikkat` olarak adlandırılır.
- **Açık gelecek kararları ve henüz kodlanmamış kapsam (Backlog):**
  - Müstakil ürün detay SEO sayfaları (`/urun/[slug]`) ve canlı Trendyol / Hepsiburada affiliate bağlantı entegrasyonu (mevcut sürümde ürünler `/?product=<slug>` ile ana analizciye açılır ve harici satış linkleri henüz eklenmemiştir).
  - Yerel katalogda bulunmayan ürünler için barkod/isim tabanlı Open Beauty Facts API yedeği (`src/lib/openBeautyFacts.ts`).
  - Kavisli şişeler ve düşük ışıklı etiket fotoğrafları için Gemini Vision API kamera okuma seçeneği.
  - 500+ ürün ölçeğinde `src/lib/data.ts` katmanının Supabase'e (PostgreSQL + isteğe bağlı cihazlar arası eşitleme için Auth) bağlanması.
  - İkili aktif çakışma aracının çok adımlı sabah/akşam tam rutin oluşturucuya dönüştürülmesi.

## Brand Commitments

- **Marka adı ve alan adları:** **Safİçerik** (`saficerik.com` / `saficerik.com.tr`).
- **Ses tonu ve editoryal duruş:** Korku pazarlamasından (*"zehirli"*, *"toksik"* gibi panik dilinden) uzak; sakin, nesnel, öğretici, konsantrasyon sırasını ve cilt profilini esas alan bilimsel okuryazarlık dili.
- **Ticari şeffaflık:** Kalıcı olarak görsel/banner reklamsız deneyim ve satın alınamaz skor ilkesi; alternatif ürün önerileri yalnızca matematiksel skor eşiğine (`< 75`) ve temiz/parfümsüz içerik kriterlerine göre gösterilir.
- **Özel marka varlıkları:** 9 kozmetik ambalaj sembolü için özel çizim SVG ikon seti (`src/components/SymbolIcon.tsx`).

## Evidence on Hand

- **Doğrulanmış yerel veri kaynakları:**
  - `src/data/inci-db.json` — `257` INCI bileşeni monografı (Türkçe ad, INCI, alias listesi, kategori, rol, `0–5` komedojenik derece, risk düzeyi, hamilelik güvenliği, parfüm/kurutucu alkol bayrakları ve Türkçe açıklama notu; katalogdaki tüm ürün bileşenleriyle `%100` eşleşmeli).
  - `src/data/products.json` — Türkiye pazarında satılan gerçek INCI listeli `55` ürün (`50` kozmetik, `3` kişisel hijyen, `2` ev temizlik; `18` marka, `10` kategori; mağaza alanı içermez).
  - `src/data/clashes.json` — `8` aktif madde (`Retinol`, `AHA`, `BHA`, `Saf C Vitamini`, `Niacinamide`, `Hyaluronik Asit`, `Benzoil Peroksit`, `Peptitler`) arasında `28` çakışma ve birlikte kullanım kuralı.
  - `src/data/symbols.json` — `9` kozmetik ambalaj sembolü açıklaması ve tüketici aksiyon rehberi (`pao-6m`, `pao-12m`, `hourglass`, `booklet`, `e-mark`, `cruelty-free`, `vegan`, `uva-circle`, `recycle`).
- **Mevcut olmayan kanıtlar (uydurulmamalı):** Kullanıcı yorumları veya yıldız puanları, klinik/dermatolojik onay sertifikaları, ürün fiyatları/stok verileri, gerçek ürün fotoğrafları (3D ambalaj temsilidir, belirli bir ürünün birebir görüntüsü değildir) ve canlı affiliate URL'leri depoda bulunmamaktadır; gerçek veri sağlanmadan üretilmemelidir.

## Product Principles

1. **Korku Değil, Bağlamlı Okuryazarlık:** Hiçbir bileşen tek başına şeytanlaştırılmaz; değerlendirme her zaman formüldeki konsantrasyon sırasına (ilk 5 `ANA` bileşen), cilt profiline ve kullanım bağlamına dayandırılır.
2. **Önce Sade Türkçe, Yanında Bilimsel Referans:** Kullanıcı ham kimyasal terimlerle yalnız bırakılmaz; anlaşılır Türkçe karşılık ve işlev her zaman birincil, resmi `INCI` kodu ise doğrulanabilir teknik referans olarak sunulur.
3. **Reklamsız ve Satın Alınamaz Tarafsızlık:** Arayüzde banner reklam yer almaz ve hiçbir marka uyumluluk skorunu etkileyemez; ticari alternatif önerileri yalnızca mevcut formül düşük uyum (`< 75`) gösterdiğinde şeffaf biçimde açılır.
4. **Üyeliksiz ve Mahremiyet Dostu Kişiselleştirme:** Cilt profili, kişisel kara liste ve PAO ürün rafı takibi hesap açma zorunluluğu olmadan anında çalışır.
5. **İki Hıza Eşit Hizmet:** Hem mağaza rafında birkaç saniye içinde net karar arayan alışverişçiye anında okunabilir bir hüküm verir, hem de formül derinliğine inmek isteyen araştırmacıya tam bileşen ve etkileşim şeffaflığı sunar.

## Accessibility & Inclusion

- Tam Türkçe dil bildirimi (`lang="tr"`), `latin-ext` karakter desteği ve Türkçe `İ/I/ı/i` duyarlı arama/ayrıştırma davranışı korunur.
- Açılır menülerde, filtrelerde ve etkileşimli kontrollerde WAI-ARIA nitelikleri (`aria-expanded`, `aria-controls`), klavye/`Escape` erişilebilirliği ve mobil kullanımda en az `44px` dokunma hedefleri gözetilir.
- Risk ve rol durumları yalnızca renkle değil; açık Türkçe grup etiketleri (`Faydalı`, `Temel`, `Dikkat`, `ANA`), sayısal `0–100` skor ve yazılı uyarı gerekçeleriyle birlikte iletilir.
