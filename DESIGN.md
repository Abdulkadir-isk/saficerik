---
name: Safİçerik
description: Premium cosmetic aesthetic, modern SaaS layout, and botanical laboratory visual language for plain-Turkish INCI formulation analysis and skin-compatibility literacy.
colors:
  canvas: "#F4F7F6"
  linen: "#E6F0EE"
  surface: "#FFFFFF"
  hairline: "#CFE0DD"
  field: "#768C8E"
  ink: "#0E2426"
  stone: "#475F62"
  brand: "#0F6B70"
  brand-deep: "#0B5357"
  brand-wash: "#DCF2F1"
  terracotta: "#C85A32"
  terracotta-ink: "#B04F2C"
  terracotta-wash: "#FBECE6"
  safe: "#1E6B4B"
  safe-wash: "#E7F4EE"
  caution: "#9A5B13"
  caution-wash: "#FEF3E2"
  risk: "#B42318"
  risk-wash: "#FDECEB"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "3.125rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  score-numeral:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "4.5rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.32
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Manrope, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Manrope, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.625
  label-overline:
    fontFamily: "Manrope, system-ui, -apple-system, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.14em"
  mono-code:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "40px"
  3xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.brand-deep}"
  button-secondary:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-secondary-hover:
    backgroundColor: "{colors.brand-wash}"
    textColor: "{colors.brand}"
  card-elevated:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "24px"
  chip-filter:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.hairline}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
  chip-filter-active:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.surface}"
  badge-ana:
    backgroundColor: "{colors.terracotta-wash}"
    textColor: "{colors.terracotta-ink}"
    typography: "{typography.mono-code}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  badge-safe:
    backgroundColor: "{colors.safe-wash}"
    textColor: "{colors.safe}"
    rounded: "{rounded.full}"
    padding: "4px 14px"
  badge-risk:
    backgroundColor: "{colors.risk-wash}"
    textColor: "{colors.risk}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  input-surface:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "10px 14px"
  textarea-inci:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.field}"
    textColor: "{colors.ink}"
    typography: "{typography.mono-code}"
    rounded: "{rounded.xl}"
    padding: "16px"
  nav-shelf-pill:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 16px"
    height: "40px"
  nav-shelf-pill-active:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.surface}"
---

# Design System: Safİçerik

## Overview

**Creative North Star: "Premium Cosmetic Aesthetic + Modern SaaS Layout + Laboratory Visual Language"**

Safİçerik pairs the tactile refinement of a modern dermocosmetic apothecary with the clarity, visual richness, and spatial discipline of a contemporary SaaS product. Cool alabaster neutrals (`#F4F7F6` canvas, `#E6F0EE` linen, `#DCF2F1` teal wash) anchor elevated crisp-white laboratory cards (`#FFFFFF`) framed by delicate `1px` `#CFE0DD` borders and soft deep-teal-ink ambient shadows.

The experience feels complete, dimensional, and alive from the very first viewport: wide `1280px` two-column hero compositions combine an immediately operable 3-step analysis card on the left with interactive 3D cosmetic packaging showcase, numbered process roadmaps, and real live-data stat cards on the right. Below the hero, layered background tonal bands showcase interactive ingredient monographs, one-click popular product cards, and icon-led tool gateways so users immediately grasp the breadth of the platform.

**Key Characteristics:**
- **Elevated Card Architecture & Layered Tonal Bands:** Crisp `#FFFFFF` cards with `1px` `#CFE0DD` borders and calibrated deep-teal-ink shadows resting over alternating `#F4F7F6` canvas, `#E6F0EE` linen, and `#DCF2F1` brand-wash full-width bands.
- **Laboratory Visual Craft:** Interactive procedural 3D packaging stage with static SVG/low-data fallback, tinted `lucide-react` icon tiles, custom packaging symbol SVGs, and live catalog metrics.
- **Three-Voice Typography:** Expressive `Bricolage Grotesque` display headlines, clean `Manrope` UI and body copy, and precise `JetBrains Mono` INCI codes, scores, and live statistics.
- **Brand-Verdict Color Discipline:** Transformative Teal (`#0F6B70`) anchors navigation, brand chrome, and primary actions, while Barrier Safe (`#1E6B4B`), Amber Caution (`#9A5B13`), and Crimson Risk (`#B42318`) communicate calculated skin-compatibility findings.

## Colors

Single source of truth: `src/lib/theme.ts` (**Transformative Teal & Alabaster**). Cool alabaster neutrals establish a calm, glare-free clinical ground while Transformative Teal (`brand`), warm terracotta (`terracotta` / `terracotta-ink`), and an unchanged clinical verdict triad reserve chromatic weight for interactive focus, concentration priority, and skin-compatibility outcomes.

### Primary (`brand`)
- **Transformative Teal** (`brand`, `#0F6B70`): Primary brand anchor for CTA buttons (`İçeriği Analiz Et`), active profile cards, active header underlines, icon badges, and uniform `2px` keyboard `:focus-visible` outlines.
- **Deep Teal** (`brand-deep`, `#0B5357`): Hover and pressed states for solid primary buttons and interactive links.
- **Teal Wash** (`brand-wash`, `#DCF2F1`): Soft brand tint for hero badge pills, icon tile fills, hover washes, active sample pills, and layered discovery section bands. Never used for `safe` / `caution` / `risk` status chips.

### Secondary (`terracotta`)
- **Mineral Terracotta** (`terracotta`, `#C85A32`): Fill, icon, accent dot, and large-text highlight. Never used with white text on small labels.
- **Terracotta Ink** (`terracotta-ink`, `#B04F2C`, WCAG AA `>= 4.5:1` on both `#FFFFFF` and `#FBECE6`): Darkened terracotta for small text, top-five `ANA` concentration badges, warning labels, and sequence markers.
- **Terracotta Wash** (`terracotta-wash`, `#FBECE6`): Soft mineral backdrop behind `ANA` and `ANA BİLEŞEN` tags and warm accent icon badges.

### Tertiary (Clinical Verdict Triad — Unchanged)
- **Barrier Safe** (`safe`, `#1E6B4B`) & **Safe Mint Wash** (`safe-wash`, `#E7F4EE`): High compatibility (`75–100` scores), beneficial ingredients, pregnancy-safe markers, and clean confirmations (always paired with icon/dot + text; never substitutes `brand-wash`).
- **Amber Caution** (`caution`, `#9A5B13`) & **Warm Amber Wash** (`caution-wash`, `#FEF3E2`): Moderate compatibility (`55–74` scores), controlled-use ingredients, `3/5` comedogenic notes, and fragrance/drying-alcohol warnings.
- **Crimson Risk** (`risk`, `#B42318`) & **Soft Crimson Wash** (`risk-wash`, `#FDECEB`): Low compatibility (`0–54` scores), high-attention ingredients, `4/5–5/5` comedogenic warnings, pregnancy-caution flags, OCR errors, and personal blacklist (`-20 PUAN · KARA LİSTE`) hits.

### Neutral (Alabaster)
- **Alabaster Canvas** (`canvas`, `#F4F7F6`): Primary page canvas, sticky header translucent ground (`95%` + blur), and recessed input fills inside white cards.
- **Alabaster Linen** (`linen`, `#E6F0EE`): Full-width tonal section bands, secondary button fills, segmented filter tracks, and subtle category pills.
- **Crisp Monograph White** (`surface`, `#FFFFFF`): Elevated primary cards (3-step analyzer card, laboratory illustration panel, stat tiles, popular ingredient/product/tool cards, monograph report container, floating nav popovers).
- **Decorative Hairline** (`hairline`, `#CFE0DD`): Decorative `1px` card borders and horizontal/vertical section dividers only.
- **Form Field Boundary** (`field`, `#768C8E`, WCAG 1.4.11 `>= 3:1` on `surface`, `canvas`, and `linen`): Accessible `1px` border/ring for `input`, `select`, `textarea`, and search controls.
- **Deep Teal Ink** (`ink`, `#0E2426`): Primary headings, Turkish ingredient names, and body copy.
- **Slate Stone** (`stone`, `#475F62`): Secondary copy, metadata, table headers, `INCI:` lines, and placeholders (used at full opacity for WCAG AA contrast).

### Named Rules

**The Brand-Verdict Separation Rule.** Transformative Teal (`brand`, `#0F6B70` / `brand-wash`, `#DCF2F1`) owns navigation, primary actions, and laboratory brand identity, whereas Barrier Safe (`#1E6B4B` / `#E7F4EE`), Amber Caution (`#9A5B13` / `#FEF3E2`), and Crimson Risk (`#B42318` / `#FDECEB`) belong strictly to calculated skin-compatibility scores and ingredient findings. Status chips never use `brand-wash` and always pair visual markers with text.

**The Top-Five Terracotta Rule.** Mineral Terracotta (`#C85A32` for fills/icons/dots; `terracotta-ink` `#B04F2C` on `#FBECE6` or `#FFFFFF`) highlights top-five high-concentration `ANA` ingredients, sequence accents, and secondary highlight dots; use `terracotta-ink` (`#B04F2C`) for all small terracotta text to maintain `>= 4.5:1` contrast.

## Typography

**Display / Body / Technical Mono:** `Bricolage Grotesque` (`system-ui, sans-serif`, weights `500`, `600`, `700`), `Manrope` (`system-ui, -apple-system, sans-serif`, weights `400`, `500`, `600`, `700`), and `JetBrains Mono` (`monospace`), all loaded with `latin-ext` for full Turkish orthography (`İ`, `ı`, `Ş`, `ş`, `Ğ`, `ğ`, `Ç`, `Ö`, `Ü`).

### Hierarchy
- **Hero Display** (`Bricolage Grotesque`, weight `600`, `30px` mobile to `44px–50px` desktop, line-height `1.08`, tracking `-0.025em`): Main landing hero statement with subtle Transformative Teal highlight emphasis.
- **Score Numeral** (`JetBrains Mono`, weight `600`, `60px` mobile to `72px` desktop, `tabular-nums`, line-height `1.0`): Primary `0–100` skin-compatibility figure paired with `/100`.
- **Section Headline** (`Bricolage Grotesque`, weight `600`, `24px–32px`, line-height `1.22`, tracking `-0.02em`): Discovery band headers, report section titles, and tool headers.
- **Card Title** (`Bricolage Grotesque`, weight `600`, `18px–22px`, line-height `1.32`): Popular product names, tool cards, and roadmap titles.
- **Body & Card Copy** (`Manrope`, weight `400–500`, `14px–15px` lead copy and `12px–13px` compact card notes, line-height `1.6`).
- **Badge & Overline** (`Manrope`, weight `600`, `11px`, uppercase tracking `0.12em–0.14em`): Laboratory pills (`TÜRKÇE INCI LABORATUVARI`), step headings, and section tags.
- **Technical Mono** (`JetBrains Mono`, weight `400–600`, `11px–13px` and `24px` stat figures, `tabular-nums`): `INCI:` lines, live database counts (`713` doğrulanmış INCI, `100` doğrulanmış ürün, `12` alt kategori, `16` marka, `28` çakışma kuralı), `#01` ranks, `0/5` comedogenic ratings, and raw formula textarea.

### Named Rules

**The Bilingual Stack Rule.** Every decoded ingredient leads with its plain Turkish name in semibold sans (`15px Manrope` in `#0E2426`) on the primary line, paired immediately underneath with its canonical `INCI:` code in technical monospace (`12px JetBrains Mono` in `#475F62`).

## Layout

Pages center cleanly inside a balanced **`1280px` (`max-w-[1280px]`)** container (`PageContainer`) with responsive horizontal gutters (`16px` mobile, `24px` tablet/desktop), framed by full-bleed layered background bands (`canvas`, `linen`, `brand-wash`) so wide monitors stay aligned on a single crisp grid rail.

- **Two-Column Pre-Analysis Hero (`12-column` at `1024px+`):**
  - Left `7` columns: Laboratory badge, display headline, concise lead copy with `(INCI nedir?)`, and the elevated 3-step interactive analysis card.
  - Right `5` columns: Interactive 3D packaging showcase panel (with low-data / reduced-motion static SVG fallback), 4-step `"Nasıl Çalışır?"` visual roadmap card, and a `2×2` / 4-column live database statistics strip (`713` doğrulanmış INCI, `100` doğrulanmış ürün, `16` Marka, `28` Çakışma Kuralı; `12` alt kategori, `758` statik sayfa, `17` test dosyası / `128` test). Never shows a fake analysis score before user action.
- **Layered Discovery Bands (Pre-Analysis):**
  - `Popüler Bileşenler` (`4-column` desktop grid of `/icerik/[slug]` cards over alabaster linen band).
  - `Popüler Ürünleri Tek Tıkla İncele` (`3-column` desktop grid of instant-analyze product cards over alabaster canvas).
  - `Keşfetmeye Başlayın` (`4-column` balanced architectural grid covering all 7 tools/guides over a soft teal-wash band with zero orphan gaps).
- **Post-Analysis Monograph Workspace (`12-column` at `1024px+`):**
  - Full-width compact action header (`Formülü Düzenle` + `Yeni Analiz`) above a sticky `4-column` elevated editor card and an `8-column` elevated monograph report (`ReportCard` + `CleanAlternatives`). On `< 1024px`, the editor collapses by default so results appear immediately with the sticky mobile summary bar preserved.
- **Mobile & Accessibility Invariants:** `0px` horizontal overflow at `375px`, minimum `44px × 44px` touch targets on all mobile controls, `roving.ts` arrow-key navigation on radiogroups/tablists, and uniform `2px #0F6B70` `:focus-visible` outlines.

## Elevation & Depth

Safİçerik uses **Tactile Layered Elevation** combining soft tonal bands, crisp `1px` `#CFE0DD` borders, and calibrated deep-teal-ink ambient shadows derived from `THEME_COLORS.ink` (`#0E2426`) and `THEME_COLORS.brand.DEFAULT` (`#0F6B70`) in `src/lib/theme.ts`.

**Shadow Vocabulary**
- `card` (`0 8px 24px -14px rgba(14, 36, 38, 0.10)`): Unified elevation for `Card` surfaces, analyzer card, laboratory showcase panel, stat tiles, and monograph report containers.
- `card-hover` (`0 16px 36px -14px rgba(14, 36, 38, 0.14)`): Interactive ingredient, product, and tool cards on hover paired with a crisp `border-brand/40` border shift and subtle `-2px` vertical lift.
- `brand-cta` (`0 8px 20px -8px rgba(15, 107, 112, 0.45)`): Grounded Transformative Teal shadow beneath primary `brand` CTAs.
- `popover` (`0 18px 44px -12px rgba(14, 36, 38, 0.14)`): Floating `320px` desktop navigation dropdowns (`Araçlar`, `Rehber`) and mobile filter sheets.

## Shapes

- **Control Corners (`12px` / `rounded-xl`):** Action buttons, profile selector tiles, inputs, textareas, icon badges, and INCI preview boxes.
- **Card Corners (`16px` / `rounded-2xl`):** Primary analyzer card, laboratory showcase cards, stat tiles, discovery cards, report containers, and nav popovers.
- **Pills & Status Markers (`9999px` / `rounded-full`):** Laboratory overline badges, example chips, category tags, verdict capsules, `ANA` badges, toggle tracks, and `6px` status dots.
- **Borders & Rules:** Crisp `1px` `#CFE0DD` (`hairline`) borders on elevated cards, `#768C8E` (`field`) boundaries on form controls, and `2px` left accent strokes (`border-l-2`) for editorial margin alerts, OCR errors, and profile findings inside reports.

## Components

### Cards & Surfaces
- **Elevated White Card:** `rounded-2xl border border-hairline bg-surface`, `shadow-card`, `20px–28px` internal padding. Interactive cards transition border color to `border-brand/40`, shift to `shadow-card-hover`, and nudge `ArrowUpRight` / `ArrowRight` icons smoothly.
- **Laboratory Icon Tile:** `36px–40px` square `rounded-xl` container pairing `bg-brand-wash text-brand` (or `bg-terracotta-wash text-terracotta-ink` for active highlight stats) with clean `lucide-react` strokes.

### Buttons & Controls
- **Primary Brand CTA:** `rounded-xl bg-brand text-surface font-semibold`, `shadow-brand-cta`, hover shifts to `bg-brand-deep`, minimum `44px–48px` height.
- **Secondary Tactile Button:** `rounded-xl border border-hairline bg-linen/80 text-ink` (or `bg-brand-wash/70 border-brand/20 text-brand` for secondary laboratory actions like `Fotoğraftan Oku`), hover tints cleanly to `bg-brand-wash text-brand`.
- **Skin Profile Radio Tiles:** `rounded-xl border` tiles with `roving.ts` keyboard support; unselected uses `border-hairline bg-canvas text-ink hover:border-brand/40`, selected fills with `border-brand bg-brand text-surface`.
- **Recessed INCI Textarea:** `rounded-xl border border-field bg-canvas p-4 font-mono text-ink placeholder:text-stone`, lifting cleanly to `bg-surface` on focus with `2px #0F6B70` `:focus-visible`.

### Signature Visuals
- **Laboratory Packaging Showcase (`LabHeroIllustration` & `Packaging3DStage`):** Procedural Three.js 3D packaging stage paired with a circular formula donut (`FormulaRingChart`) and bi-directional hover highlighting across clickable `/icerik/[slug]` ingredient cards, with automatic static SVG fallback under `prefers-reduced-motion` or `Save-Data` / slow connections.
- **Bilingual Monograph Report (`ReportCard`):** Preserves the exact 4-part flow (`1. Cilt Uyum Skoru & F1 güvenilirlik uyarısı` → `2. Formül Dağılımı` → `3. Profil & Kara Liste Bulguları` → `4. Tümü / İlk 5 ANA / Dikkat` roving-tab bilingual ledger) plus the zero-CLS sticky mobile summary bar and clean `@media print` report output.

## Information Density (F14)

Safİçerik keeps laboratory reports and tool screens scannable without hiding critical safety signals:

- **One Primary Action per View:** Every page/viewport exposes at most **1** solid primary button (`variant="primary"`); secondary and utility actions use `secondary`, `chip`, or `ghost` variants.
- **Card Interaction Budget (`≤ 3`):** Each interactive card (`ProductCard`, catalog/discovery/compare cards) contains at most **3** interactive targets (links, buttons, or controls) to prevent visual clutter and nested click noise.
- **No `line-clamp` on Risk or Score Reasons:** `item.reasons` in `ReportCard` and score/warning rationales must **never** be truncated with `line-clamp-*` so safety, allergy, pregnancy, and blacklist explanations remain 100% readable at all breakpoints.
- **Section Subtitles (`≤ 1` Sentence):** `SectionHeader` `subtitle` copy stays concise at **≤ 1 sentence**; extended methodology, reference tables, and secondary guides live inside progressive disclosure.
- **Native `<details>` / `<summary>` Disclosure (`Disclosure`):** All secondary explanations and collapsible reference blocks use the zero-JS native `<details>` component (`src/components/ui/Disclosure.tsx`). Conversely, **"Kesinlikle Tıbbi Tavsiye Değildir"** disclaimers (`ReportCard`, `/kiyasla`, `/rutin`) must **never** be hidden inside a collapsed `<details>` element.
- **Single-Source CTA Dictionary (`src/lib/cta.ts`):** All button and action labels flow exclusively through `src/lib/cta.ts`, guarded by `src/lib/__tests__/ctaLabels.test.ts` with a ratchet threshold of `21 + 2` (`≤ 23` unique button labels) and zero forbidden synonymous phrases.
- **Zero Client Motion on Static Trust Pages:** `/hakkinda`, `/kaynaklar`, `/semboller`, and `/gizlilik` remain pure Server Components — never import client animation wrappers (`Reveal`, `CountUp`, etc.) into these routes.
- **`next/dynamic` SSR Requirement (`ssr: true`):** Dynamic code-split content panels (such as `DupeFinderClient` inside `CompareClient`) must set `ssr: true` so server HTML and crawlers receive full content without blank placeholders; responsive skeleton fallbacks (`min-h-[360px] md:min-h-[520px]`) prevent mobile voids and layout shifts.

## Do's and Don'ts

### Do:
- **Do** use elevated `#FFFFFF` cards with crisp `1px` `#CFE0DD` borders (`#768C8E` on form controls) and soft deep-teal-ink shadows layered over alternating `#F4F7F6`, `#E6F0EE`, and `#DCF2F1` bands.
- **Do** keep pages aligned on the shared `1280px` (`PageContainer`) rail with two-column hero compositions, clear numbered workflows, and real live-data cards.
- **Do** pair icons, visual step indicators, and clear hover feedback with strong typographic hierarchy (`Bricolage Grotesque` + `Manrope` + `JetBrains Mono`).
- **Do** maintain strict WCAG AA contrast (`text-stone`, `text-terracotta-ink` `#B04F2C`), `>= 44px` mobile touch targets, uniform `2px #0F6B70` `:focus-visible` outlines, and `0px` horizontal overflow at `375px`.
- **Do** keep every displayed figure (`713` doğrulanmış INCI, `100` doğrulanmış ürün, `12` alt kategori, `16` Marka, `28` Çakışma Kuralı, `758` statik sayfa, `17` test dosyası / `128` test) dynamically sourced from `src/lib/data.ts` (or validated `SITE_STATS`) and never display a fake product analysis score before user action.

### Don't:
- **Don't** leave wide hero columns empty or break the shared `1280px` alignment rail.
- **Don't** show a pre-rendered sample analysis report or synthetic compatibility score on initial page load before the user initiates analysis.
- **Don't** introduce cold generic SaaS defaults, neon promotional badges, harsh pure-black shadows, or unverified commercial claims.
- **Don't** break Brand-Verdict color separation (keep `#0F6B70` for brand chrome and `#1E6B4B` / `#9A5B13` / `#B42318` strictly for calculated formula outcomes).
