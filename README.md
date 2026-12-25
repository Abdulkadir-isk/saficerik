<a id="basa"></a>

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:083D40,50:0F6B70,100:2BB3A3&height=240&section=header&text=Saf%C4%B0%C3%A7erik&fontSize=72&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=T%C3%BCrk%C3%A7e%20Kozmetik%20Etiket%20ve%20%C4%B0%C3%A7erik%20Analiz%20Platformu&descSize=19&descAlignY=58" width="100%" alt="Safİçerik: Türkçe Kozmetik Etiket ve İçerik Analiz Platformu" />

<img src="src/app/icon.svg" width="84" height="84" alt="Safİçerik Logo" />

<br />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1200&color=14A3A8&center=true&vCenter=true&width=720&lines=INCI+listelerini+sade+T%C3%BCrk%C3%A7eye+%C3%A7evirir;Cilt+profiline+g%C3%B6re+0-100+uyum+skoru;Foto%C4%9Fraflar%C4%B1n+cihaz%C4%B1ndan+d%C4%B1%C5%9Far%C4%B1+%C3%A7%C4%B1kmaz" alt="INCI listelerini sade Türkçeye çevirir, cilt profiline göre uyum skoru üretir" />

<p>
  <a href="https://github.com/Abdulkadir-isk/saficerik/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Abdulkadir-isk/saficerik/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI" alt="CI Durumu" /></a>
  <img src="https://img.shields.io/badge/SSG_Sayfa-293-0F6B70?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="293 SSG Sayfa" />
  <img src="https://img.shields.io/badge/INCI_Monograf-257-7C3AED?style=for-the-badge&logo=bookstack&logoColor=white" alt="257 INCI Monografı" />
  <img src="https://img.shields.io/badge/Test-107_Ge%C3%A7ti-16A34A?style=for-the-badge&logo=vitest&logoColor=white" alt="107 Test Geçti" />
</p>

<p>
  <img src="https://img.shields.io/badge/%C3%9Cyelik-Gerekmez-F59E0B?style=flat-square" alt="Üyelik gerekmez" />
  <img src="https://img.shields.io/badge/Reklam-Yok-EF4444?style=flat-square" alt="Reklam yok" />
  <img src="https://img.shields.io/badge/Sunucu-Yok_(Statik_SSG)-3B82F6?style=flat-square" alt="Sunucusuz, statik SSG" />
  <img src="https://img.shields.io/badge/OCR-Cihaz_%C4%B0%C3%A7i-EC4899?style=flat-square" alt="Cihaz içi OCR" />
  <img src="https://img.shields.io/github/last-commit/Abdulkadir-isk/saficerik?style=flat-square&color=0F6B70&label=Son_commit" alt="Son commit" />
  <img src="https://img.shields.io/github/stars/Abdulkadir-isk/saficerik?style=flat-square&color=FACC15&label=Y%C4%B1ld%C4%B1z" alt="Yıldız sayısı" />
</p>

<h3>
  <a href="#hakkinda">💡 Hakkında</a> &nbsp;•&nbsp;
  <a href="#ozellikler">✨ Özellikler</a> &nbsp;•&nbsp;
  <a href="#akis">🔬 Nasıl Çalışır</a> &nbsp;•&nbsp;
  <a href="#teknoloji">🧰 Teknoloji</a> &nbsp;•&nbsp;
  <a href="#kurulum">🚀 Kurulum</a> &nbsp;•&nbsp;
  <a href="#mimari">🧭 Mimari</a>
</h3>

</div>

<br />

<a id="hakkinda"></a>

## 💡 Hakkında

**Safİçerik**, kozmetik ve dermokozmetik ürünlerin arkasındaki teknik **INCI** (*International Nomenclature of Cosmetic Ingredients*) listelerini **sade Türkçeye** çeviren açık kaynak bir web uygulamasıdır. Seçtiğiniz cilt profiline ve kişisel kara listenize göre `0–100` arası **şeffaf bir cilt uyum skoru** üretir.

<table>
  <tr>
    <td align="center" width="25%"><h1>293</h1><b>Statik Sayfa</b></td>
    <td align="center" width="25%"><h1>257</h1><b>INCI Monografı</b></td>
    <td align="center" width="25%"><h1>50</h1><b>Kozmetik Ürün</b></td>
    <td align="center" width="25%"><h1>16</h1><b>Marka</b></td>
  </tr>
</table>

> [!TIP]
> **🔒 Gizlilik Öncelikli Mimari:** Etiket fotoğraflarınız, kişisel kara listeniz ve ürün rafı kayıtlarınız hiçbir sunucuya gönderilmez. OCR metin okuma (`tesseract.js`) ve yerel depolama (`localStorage`) tamamen tarayıcınızda çalışır.

---

<a id="ozellikler"></a>

## ✨ Özellikler

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🔍 Etiket (INCI) Analizi</h3>
      <img src="https://img.shields.io/badge/rota-%2F-0F6B70?style=flat-square" alt="Rota: /" />
      <p>Katalog araması, kamera/galeri OCR okuma veya INCI yapıştırma. Parfümsüz tercihi ve kara listeye göre <code>0–100</code> uyum skoru, ilk 5 <code>ANA</code> ağırlığı ve yazdırılabilir PDF raporu.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🧴 Marka & Kategori Kataloğu</h3>
      <img src="https://img.shields.io/badge/rota-%2Fkatalog-7C3AED?style=flat-square" alt="Rota: /katalog" />
      <p>50 ürün, 16 marka ve 2 seviyeli kategori hiyerarşisinde çapraz filtreli arama, formül bulguları ve ambalaj sembolü (<code>?sembol=</code>) filtreleme.</p>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>📖 Türkçe İçerik Sözlüğü</h3>
      <img src="https://img.shields.io/badge/rota-%2Fsozluk-2563EB?style=flat-square" alt="Rota: /sozluk" />
      <p>257 INCI monografı: Türkçe ad, rol, <code>0–5</code> komedojenik ölçeği, hamilelik uyumu ve <code>/icerik/[slug]</code> detay sayfaları.</p>
    </td>
    <td valign="top">
      <h3>⚖️ İki Ürünü Kıyasla</h3>
      <img src="https://img.shields.io/badge/rota-%2Fkiyasla-DB2777?style=flat-square" alt="Rota: /kiyasla" />
      <p>Seçili cilt profilindeki skorlar, dağılım çubuğu, ortak ve ayrışan bileşenler yan yana, hizalı karşılaştırma.</p>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>🧬 Muadil (Dupe) Bulucu</h3>
      <img src="https://img.shields.io/badge/rota-%2Fmuadil-EA580C?style=flat-square" alt="Rota: /muadil" />
      <p>Baz çözücüler hariç ağırlıklı Jaccard benzerliği ve aynı kategori önceliğiyle en yakın formül alternatifleri.</p>
    </td>
    <td valign="top">
      <h3>⚡ Rutin Çakışma Kontrolü</h3>
      <img src="https://img.shields.io/badge/rota-%2Frutin-DC2626?style=flat-square" alt="Rota: /rutin" />
      <p>8 aktif bileşen arasında 28 ikili etkileşim kuralı ve uygulanabilir sabah/akşam kullanım planı.</p>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>♻️ Ambalaj İşaretleri</h3>
      <img src="https://img.shields.io/badge/rota-%2Fsemboller-16A34A?style=flat-square" alt="Rota: /semboller" />
      <p>PAO (<code>6M</code>/<code>12M</code>), kum saati, kitapçık, <code>e</code> işareti, UVA halkası, vegan ve cruelty-free rehberi; ilgili ürünlere doğrudan geçiş.</p>
    </td>
    <td valign="top">
      <h3>🗂️ Ürün Rafım & Kara Liste</h3>
      <img src="https://img.shields.io/badge/rota-%2Frafim-CA8A04?style=flat-square" alt="Rota: /rafim" />
      <p>Açılış tarihine göre PAO geri sayım takibi ve cihaz içi kişisel kara liste yönetimi.</p>
    </td>
  </tr>
</table>

### 🎯 Cilt Profilleri

<div align="center">

<img src="https://img.shields.io/badge/%F0%9F%8C%97_Karma-0F6B70?style=for-the-badge" alt="Karma" />
<img src="https://img.shields.io/badge/%F0%9F%92%A7_Ya%C4%9Fl%C4%B1_%2F_Akneli-2563EB?style=for-the-badge" alt="Yağlı / Akneli" />
<img src="https://img.shields.io/badge/%F0%9F%8C%B8_Kuru_%2F_Hassas-DB2777?style=for-the-badge" alt="Kuru / Hassas" />
<img src="https://img.shields.io/badge/%F0%9F%A4%B0_Hamile-7C3AED?style=for-the-badge" alt="Hamile" />

</div>

---

<a id="akis"></a>

## 🔬 Nasıl Çalışır?

```mermaid
flowchart TD
    A["🔎 Katalog araması"] --> D["🧹 Normalize et ve ayrıştır"]
    B["📷 Kamera / galeri OCR"] --> D
    C["📋 INCI listesi yapıştır"] --> D
    D --> E["📖 INCI sözlüğü ile eşleştir"]
    E --> F{"🛡️ Güvenilirlik eşiği<br/>sağlandı mı?"}
    F -- "Hayır" --> G["🚫 Yanıltıcı skor gizlenir"]
    F -- "Evet" --> H["⚖️ Profil, parfümsüz tercihi<br/>ve kara liste"]
    H --> I["🏆 0–100 uyum skoru"]

    classDef input fill:#2563EB,stroke:#1E3A8A,color:#ffffff
    classDef engine fill:#0F6B70,stroke:#083D40,color:#ffffff
    classDef check fill:#F59E0B,stroke:#92400E,color:#111827
    classDef stop fill:#DC2626,stroke:#7F1D1D,color:#ffffff
    classDef result fill:#16A34A,stroke:#14532D,color:#ffffff

    class A,B,C input
    class D,E,H engine
    class F check
    class G stop
    class I result
```

| 🧠 Puanlama Kuralı | Ne Yapar? |
| :--- | :--- |
| **İlk 5 `ANA` ağırlığı** | Etiketin ilk 5 bileşeni yüksek konsantrasyon ağırlığı taşır. |
| **Güvenilirlik eşiği** | Sözlük eşleşmesi `%50` altındaysa veya ilk 5 `ANA` maddeden biri tanımsızsa skor gösterilmez. |
| **Tekrar koruması** | Yinelenen bileşen satırları yalnızca 1 kez puanlanır. |
| **Kara liste koruması** | Genel/kısa terim koruması (`MIN_PARTIAL_TERM_LENGTH = 5`) alakasız maddelerin işaretlenmesini önler. |

---

<a id="teknoloji"></a>

## 🧰 Teknoloji Yığını

<div align="center">

<img src="https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
<img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript_5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
<img src="https://img.shields.io/badge/Tailwind_CSS_3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3.4" />
<br />
<img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
<img src="https://img.shields.io/badge/Tesseract.js_OCR-0F6B70?style=for-the-badge" alt="Tesseract.js OCR" />
<img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
<img src="https://img.shields.io/badge/ESLint_9-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint 9" />
<img src="https://img.shields.io/badge/Node.js_22.12+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22.12+" />

</div>

<br />

| Katman | Kullanılanlar |
| :--- | :--- |
| 🏗️ **Çatı & SSG** | Next.js 15 App Router (293 statik sayfa), React 19, TypeScript (`strict`) |
| 🎨 **Tasarım & Erişilebilirlik** | Tailwind CSS 3.4, `lucide-react`, tekil renk/token kaynağı (`src/lib/theme.ts`, WCAG kontrast testli), WAI-ARIA klavye gezintisi (`src/lib/roving.ts`) |
| 🧊 **Görselleştirme** | Dinamik yüklenen prosedürel 3D ambalaj sahnesi (`three`), dairesel formül halkası (`FormulaRingChart`), özel SVG ambalaj sembolleri (`SymbolIcon`) |
| 📷 **OCR & Depolama** | `tesseract.js` (istemci içi OCR), senkron `StorageAdapter` soyutlaması (`src/lib/storage.ts`, mobil adaptöre hazır) |
| 🧪 **Test & Doğrulama** | Vitest (107 birim/regresyon testi, 14 dosya), ESLint 9, `scripts/validate-data.ts`, GitHub Actions CI |

> [!NOTE]
> 3D sahne, `prefers-reduced-motion` tercihinde ve düşük veri modunda otomatik olarak SVG yedeğine geçer.

---

<a id="kurulum"></a>

## 🚀 Hızlı Kurulum

**Gereksinimler:** Node.js `>= 22.12` ve `npm`. Harici API anahtarı veya veritabanı **gerekmez**.

```bash
# 1. Depoyu klonlayın
git clone https://github.com/Abdulkadir-isk/saficerik.git
cd saficerik

# 2. Bağımlılıkları kurun
npm ci

# 3. Ortam dosyasını hazırlayın
cp .env.example .env.local

# 4. Geliştirme sunucusunu başlatın
npm run dev
```

🌐 Uygulama varsayılan olarak `http://localhost:3000` adresinde açılır.

### 📜 Komutlar

| Komut | Açıklama |
| :--- | :--- |
| `npm run dev` | Geliştirme sunucusunu başlatır. |
| `npm run build` | 293 statik SSG sayfasının üretim derlemesini oluşturur. |
| `npm run typecheck` | `tsc --noEmit` ile katı TypeScript tip kontrolü yapar. |
| `npm run lint` | `eslint src` ile kod ve erişilebilirlik kurallarını denetler. |
| `npm test` | `vitest run` ile 107 birim ve regresyon testini çalıştırır. |
| `npm run validate:data` | `src/data/*.json` şemalarını, slug bütünlüğünü ve `%100` INCI eşleşmesini doğrular. |
| `npm run verify` | `typecheck`, `lint`, `test`, `validate:data` ve `build` adımlarını sırayla çalıştırır. |

---

<a id="mimari"></a>

## 🧭 Mimari ve Klasör Yapısı

<details>
<summary><b>📁 Klasör Yapısını Görüntüle</b></summary>

<br />

```text
saficerik/
├── .github/workflows/ci.yml        # GitHub Actions doğrulama hattı
├── scripts/
│   └── validate-data.ts            # JSON şema, slug ve INCI bütünlük denetçisi
└── src/
    ├── app/                        # App Router sayfaları (SSG, sitemap, robots, error, not-found)
    ├── components/
    │   ├── analyzer/               # Ana analiz stüdyosu alt bileşenleri
    │   ├── catalog/                # Katalog filtreleri ve sonuç ızgarası
    │   ├── compare/                # Yan yana ürün kıyaslama bileşenleri
    │   ├── shelf/                  # Ürün rafı ve PAO kart bileşenleri
    │   └── packaging3d/            # Dinamik yüklenen prosedürel 3D ambalaj modelleri
    ├── data/                       # inci-db, products, clashes, symbols, routine-plans, dictionary-benefit-slugs
    ├── hooks/                      # useAnalyzer, useOcr, useStoredCollection
    └── lib/                        # DOM-bağımsız saf çekirdek motor (parserCore, scorerCore, dupes, projections, storage)
```

</details>

<details>
<summary><b>⚙️ 6 Temel Mimari İlke</b></summary>

<br />

1. **🧩 DOM-Bağımsız Çekirdek:** `normalize`, `parserCore`, `scorerCore`, `dupes`, `catalog`, `formulaFlags` ve `inciPreview` tarayıcı bağımlılığı içermez; web ve mobil sürümlerde ortak kullanılabilir.
2. **📦 Dar RSC Yükleri:** Sunucu sayfaları (`src/lib/projections.ts`) istemciye yalnızca ekranın ihtiyaç duyduğu alanları gönderir; tam INCI sözlüğü yalnızca canlı analiz gerektiren rotalarda yüklenir.
3. **🎯 Ağırlık ve Güvenilirlik Eşiği:** İlk 5 `ANA` bileşen yüksek ağırlık taşır; yetersiz eşleşmede yanıltıcı skor gizlenir.
4. **🛡️ Adil Puanlama Korumaları:** Yinelenen satırlar tek kez puanlanır; kısa kara liste terimleri alakasız maddeleri işaretlemez.
5. **🔌 Adaptör Tabanlı Depolama:** `StorageAdapter` web'de `localStorage`'a, mobilde yerel depolama motorlarına bağlanabilir.
6. **🎨 Tekil Tema ve Kontrast Güvencesi:** Tüm renkler `src/lib/theme.ts` dosyasından türetilir; WCAG kontrast oranları `theme.contrast.test.ts` ile test edilir.

</details>

---

## 🤝 Katkıda Bulunma

Hata bildirimleri ve önerileriniz için [Issues](https://github.com/Abdulkadir-isk/saficerik/issues) sayfasını kullanabilirsiniz. Kod katkısı için:

1. Depoyu **fork** edin.
2. Yeni bir dal açın: `git checkout -b ozellik/yeni-ozellik`
3. Değişikliklerinizi doğrulayın: `npm run verify`
4. Commit'leyip gönderin, ardından bir **Pull Request** açın.

---

> [!CAUTION]
> **Veri Sorumluluğu:** Safİçerik'te sunulan INCI çözümlemeleri, cilt uyum skorları, komedojenik derecelendirmeler ve aktif çakışma rehberleri yalnızca **kozmetik içerik okuryazarlığı ve bilgilendirme** amaçlıdır; **tıbbi tavsiye, dermatolojik teşhis veya tedavi yerine geçmez**. Hamilelik, emzirme, egzama, rozasea veya alerji öyküsü durumlarında ürün kullanmadan önce bir dermatoloğa danışın.

---

<details>
<summary><b>🌍 English Summary</b></summary>

<br />

**Safİçerik** is a privacy-first, ad-free, static Turkish cosmetic ingredient (INCI) analyzer built with Next.js 15, React 19, and TypeScript. Paste an INCI list or scan a label with client-side OCR (`tesseract.js`) to get a skin-profile compatibility score, active clash warnings, and dupe suggestions. No account, no backend, no data leaves your device.

</details>

<br />

<div align="center">

<a href="#basa"><img src="https://img.shields.io/badge/%E2%AC%86_Ba%C5%9Fa_D%C3%B6n-0F6B70?style=for-the-badge" alt="Başa dön" /></a>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:2BB3A3,50:0F6B70,100:083D40&height=160&section=footer&text=%E2%AD%90%20Be%C4%9Fendiyseniz%20y%C4%B1ld%C4%B1z%20vermeyi%20unutmay%C4%B1n!&fontSize=26&fontColor=ffffff&fontAlignY=68&animation=twinkling" width="100%" alt="Beğendiyseniz yıldız vermeyi unutmayın!" />

</div>
