# Safİçerik

Kozmetik ve dermokozmetik ürünlerin arkasındaki teknik **INCI** (*International Nomenclature of Cosmetic Ingredients*) listelerini sade Türkçeye çeviren; **üyeliksiz**, **reklamsız**, **sunucusuz** (statik SSG) ve **tarayıcı içi (client-side) OCR** destekli şeffaf içerik analiz platformu.

Etiket fotoğraflarınız veya kişisel kara liste/raf kayıtlarınız hiçbir sunucuya gönderilmez; OCR metin okuma (`tesseract.js`) ve kişisel veriler (`localStorage`) tamamen cihazınızda çalışır.

---

## Özellikler

| Özellik | Rota | Açıklama |
| --- | --- | --- |
| **Etiket (INCI) Analizi** | `/` | Ürün arama, tarayıcı içi kamera/galeri OCR okuma veya INCI yapıştırma; 4 cilt profili, parfümsüz tercihi ve kişisel kara listeye göre `0–100` cilt uyum skoru. |
| **Marka & Kategori Kataloğu** | `/katalog` | 2 seviyeli kategori hiyerarşisi, çapraz filtreli marka/kategori sayaçları ve analizden türetilmiş formül bulguları. |
| **İki Ürünü Kıyasla** | `/kiyasla` | İki formülün seçili cilt profilindeki skorlarını, ortak bileşenlerini ve ayrışan aktiflerini yan yana karşılaştırma. |
| **Muadil (Dupe) Bulucu** | `/muadil` | Baz çözücüler (`Aqua`, `Glycerin`, `Citric Acid` vb.) hariç ağırlıklı Jaccard benzerlik skoruyla en yakın formül alternatifleri. |
| **Rutin Çakışma Kontrolü** | `/rutin` | 8 temel aktif madde arasındaki 28 etkileşim kuralı ve uygulanabilir sabah/akşam kullanım planı. |
| **Türkçe İçerik Sözlüğü** | `/sozluk` | 257 etken maddenin Türkçe adı, INCI kodu, `0–5` komedojenik derecesi, hamilelik uyumu ve `/icerik/[slug]` monografi sayfaları. |
| **Ambalaj İşaretleri Rehberi** | `/semboller` | PAO (`6M`/`12M`), kum saati, kitapçık, `e` işareti, UVA halkası ve sertifika sembollerinin sade Türkçe açıklamaları. |
| **Ürün Rafım & Kara Liste** | `/rafim` | Açılış tarihi ve PAO geri sayım takipçisi ile cihaz içi kişisel kara liste yönetimi. |

---

## Teknoloji Yığını

- **Çatı:** Next.js 15 (App Router, statik SSG) + React 19 + TypeScript (`strict`)
- **Stil & Tasarım:** Tailwind CSS 3.4, `lucide-react`, tekil tasarım token kaynağı (`src/lib/theme.ts`)
- **Görselleştirme:** Prosedürel 3D ambalaj sahnesi (`three`, dinamik yükleme), özel SVG ambalaj sembolleri (`SymbolIcon`) ve dairesel formül halkası (`FormulaRingChart`)
- **İstemci İçi OCR & Depolama:** `tesseract.js` (client-side), `localStorage` tabanlı üyeliksiz depolama
- **Test & Doğrulama:** Vitest, ESLint 9, TypeScript (`tsc --noEmit`), özel veri bütünlüğü doğrulayıcısı (`scripts/validate-data.ts`)

---

## Kurulum

**Gereksinimler:** Node.js `>= 20` ve `npm`

```bash
# 1. Bağımlılıkları kilit dosyasına uygun şekilde temiz kurun
npm ci

# 2. (İsteğe bağlı) Ortam değişkenini yapılandırın
cp .env.example .env.local

# 3. Geliştirme sunucusunu başlatın
npm run dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde açılır.

---

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Next.js geliştirme sunucusunu başlatır. |
| `npm run build` | Statik SSG üretim derlemesini oluşturur. |
| `npm run start` | Üretim derlemesini yerel sunucuda çalıştırır. |
| `npm run typecheck` | `tsc --noEmit` ile katı TypeScript tip denetimi yapar. |
| `npm run lint` | `eslint src` ile kod kalitesi ve erişilebilirlik kurallarını denetler. |
| `npm test` | `vitest run` ile tüm birim ve regresyon testlerini çalıştırır. |
| `npm run validate:data` | `src/data/*.json` şemalarını, slug eşleşmelerini, kategori hiyerarşisini ve %100 INCI kapsamasını doğrular. |
| `npm run verify` | `typecheck`, `lint`, `test`, `validate:data` ve `build` adımlarının tamamını sırayla çalıştırır. |

---

## Klasör Yapısı

```text
saficerik/
├── .github/workflows/ci.yml   # GitHub Actions doğrulama hattı
├── scripts/
│   └── validate-data.ts       # Veri bütünlüğü ve INCI eşleşme doğrulayıcısı
└── src/
    ├── app/                   # Next.js App Router sayfaları (SSG, sitemap, robots)
    ├── components/            # Arayüz bileşenleri, 3D sahne ve etkileşimli istemci araçları
    ├── data/                  # inci-db.json, products.json, clashes.json, symbols.json
    ├── hooks/                 # İstemci içi React hook'ları (OCR vb.)
    └── lib/                   # DOM-bağımsız saf iş mantığı (parser, scorer, dupes, catalog, storage)
```

---

## 6 Mimari Kural

1. **Tekil Veri Katmanı (`src/lib/data.ts`):** Sayfalar ve iş mantığı `src/data/*.json` dosyalarını doğrudan değil, merkezi veri erişim fonksiyonları üzerinden okur.
2. **DOM-Bağımsız Çekirdek Mantık (`src/lib/`):** `parser.ts`, `scorer.ts`, `dupes.ts`, `catalog.ts` ve `formulaFlags.ts` tarayıcı/DOM bağımlılığı içermez; web ve gelecekteki mobil uygulama tarafından ortak kullanılabilir.
3. **İlk 5 `ANA` Ağırlığı ve Güvenilirlik Eşiği (F1):** Etiketteki ilk 5 bileşen yüksek konsantrasyon ağırlığı taşır. Sözlük eşleşme oranı `%50` altındaysa veya ilk 5 `ANA` bileşenden herhangi biri tanımlanamadıysa yanıltıcı sayısal skor gizlenir.
4. **Tekil Ceza ve Çifte Ceza Koruması:** Kişisel kara listedeki bir kural formülde birden fazla maddeyle eşleşse bile skordan yalnızca 1 kez `-20` puan düşülür; `Parfümsüz` tercihi ile parfüm kara liste kuralı birlikte aktifken çift ceza uygulanmaz.
5. **SSR & Hydration Güvenliği:** `scorer.ts` saf (pure) tutulur; `localStorage` verileri yalnızca istemci tarafında `useEffect` sonrasında okunur ve abonelik olaylarıyla senkronize edilir.
6. **Tekil Renk Sistemi ve Erişilebilirlik:** Tüm renk tokenları `src/lib/theme.ts` dosyasından türetilir ve kontrast testleriyle doğrulanır; marka rengi ile klinik skor renkleri ayrılır, klavye gezintisi (`roving.ts`) ve mobil `44px` dokunma hedefleri korunur.

---

## Veri Sorumluluğu ve Bilgilendirme

Safİçerik'te sunulan INCI çözümlemeleri, cilt uyum skorları, komedojenik derecelendirmeler ve aktif çakışma rehberleri yalnızca **kozmetik içerik okuryazarlığı ve bilgilendirme** amaçlıdır. **Tıbbi tavsiye, dermatolojik teşhis veya tedavi önerisi yerine geçmez.** Özellikle hamilelik, emzirme, egzama, rozasea veya alerji öyküsü durumlarında ürün kullanmadan önce bir dermatoloji uzmanına veya hekiminize danışın. Ürün formülleri üreticiler tarafından zaman içinde güncellenebileceğinden satın alma öncesinde ambalaj üzerindeki güncel INCI listesini esas alın.
