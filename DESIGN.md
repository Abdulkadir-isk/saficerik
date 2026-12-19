---
name: Safİçerik
description: Premium cosmetic aesthetic, modern SaaS layout, and botanical laboratory visual language for plain-Turkish INCI formulation analysis and skin-compatibility literacy.
colors:
  canvas: "#FAF9F6"
  linen: "#F2EFE9"
  surface: "#FFFFFF"
  hairline: "#E6E2D8"
  ink: "#181816"
  stone: "#5C5952"
  botanical: "#26463B"
  botanical-deep: "#1C352C"
  botanical-wash: "#E8F0EC"
  terracotta: "#B55A3F"
  terracotta-ink: "#9E4A31"
  terracotta-wash: "#F7ECE8"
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
    backgroundColor: "{colors.botanical}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.botanical-deep}"
  button-secondary:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-secondary-hover:
    backgroundColor: "{colors.botanical-wash}"
    textColor: "{colors.botanical}"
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
    backgroundColor: "{colors.botanical}"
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
    borderColor: "{colors.hairline}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "10px 14px"
  textarea-inci:
    backgroundColor: "{colors.canvas}"
    borderColor: "{colors.hairline}"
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
    backgroundColor: "{colors.botanical}"
    textColor: "{colors.surface}"
---

# Design System: Safİçerik

## Overview

**Creative North Star: "Premium Cosmetic Aesthetic + Modern SaaS Layout + Laboratory Visual Language"**

Safİçerik pairs the tactile refinement of a modern dermocosmetic apothecary with the clarity, visual richness, and spatial discipline of a contemporary SaaS product. Warm botanical neutrals (`#FAF9F6` paper, `#F2EFE9` raw linen, `#E8F0EC` sage wash) anchor elevated crisp-white laboratory cards (`#FFFFFF`) framed by delicate `1px` `#E6E2D8` borders and soft warm-ink ambient shadows.

The experience feels complete, dimensional, and alive from the very first viewport: wide `1400–1440px` two-column hero compositions combine an immediately operable 3-step analysis card on the left with bespoke cosmetic laboratory SVG illustrations, numbered process roadmaps, and real live-data stat cards on the right. Below the hero, layered background tonal bands showcase interactive ingredient monographs, one-click popular product cards, and icon-led tool gateways so users immediately grasp the breadth of the platform.

**Key Characteristics:**
- **Elevated Card Architecture & Layered Tonal Bands:** Crisp `#FFFFFF` cards with `1px` `#E6E2D8` borders and calibrated warm-ink shadows resting over alternating `#FAF9F6` canvas, `#F2EFE9` linen, and `#E8F0EC` sage-wash full-width bands.
- **Laboratory Visual Craft:** Custom botanical/cosmetic inline SVG illustrations (apothecary glass dropper, botanical sprigs, molecular INCI rings), tinted `lucide-react` icon tiles, custom packaging symbol SVGs, and live catalog metrics.
- **Three-Voice Typography:** Expressive `Bricolage Grotesque` display headlines, clean `Manrope` UI and body copy, and precise `JetBrains Mono` INCI codes, scores, and live statistics.
- **Brand-Verdict Color Discipline:** Botanical Sage (`#26463B`) anchors navigation, brand chrome, and primary actions, while Barrier Safe (`#1E6B4B`), Amber Caution (`#9A5B13`), and Crimson Risk (`#B42318`) communicate calculated skin-compatibility findings.

## Colors

Warm botanical neutrals establish a calm, glare-free cosmetic ground while deep herbarium sage, mineral terracotta, and a decoupled clinical verdict triad reserve chromatic weight for interactive focus, concentration priority, and skin-compatibility outcomes.

### Primary
- **Botanical Sage** (`#26463B`): Primary brand anchor for CTA buttons (`İçeriği Analiz Et`), active profile cards, active header underlines, icon badges, and uniform `2px` keyboard `:focus-visible` outlines.
- **Deep Herbarium Green** (`#1C352C`): Hover and pressed states for solid Botanical Sage buttons and interactive links.
- **Sage Wash** (`#E8F0EC`): Soft botanical tint for hero badge pills, icon tile fills, hover washes, active sample pills, and layered discovery section bands.

### Secondary
- **Mineral Terracotta** (`#B55A3F`) & **Terracotta Ink** (`#9E4A31`, WCAG AA `>= 4.5:1` on light surfaces): Warm mineral clay accent used for top-five `ANA` concentration badges, editorial step/sequence markers, catalog highlight dots, and illustration highlights.
- **Terracotta Clay Wash** (`#F7ECE8`): Soft mineral backdrop behind `ANA` and `ANA BİLEŞEN` tags and warm accent icon badges.

### Tertiary (Clinical Verdict Triad)
- **Barrier Safe** (`#1E6B4B`) & **Safe Mint Wash** (`#E7F4EE`): High compatibility (`75–100` scores), beneficial ingredients, pregnancy-safe markers, and clean confirmations.
- **Amber Caution** (`#9A5B13`) & **Warm Amber Wash** (`#FEF3E2`): Moderate compatibility (`55–74` scores), controlled-use ingredients, `3/5` comedogenic notes, and fragrance/drying-alcohol warnings.
- **Crimson Risk** (`#B42318`) & **Soft Crimson Wash** (`#FDECEB`): Low compatibility (`0–54` scores), high-attention ingredients, `4/5–5/5` comedogenic warnings, pregnancy-caution flags, OCR errors, and personal blacklist (`-20 PUAN · KARA LİSTE`) hits.

### Neutral
- **Warm Paper Canvas** (`#FAF9F6`): Primary page canvas, sticky header translucent ground (`95%` + blur), and recessed input fills inside white cards.
- **Raw Unbleached Linen** (`#F2EFE9`): Full-width tonal section bands, secondary button fills, segmented filter tracks, and subtle category pills.
- **Crisp Monograph White** (`#FFFFFF`): Elevated primary cards (3-step analyzer card, laboratory illustration panel, stat tiles, popular ingredient/product/tool cards, monograph report container, floating nav popovers).
- **Pressed Flax Hairline** (`#E6E2D8`): Crisp `1px` card borders, input borders, and horizontal/vertical section dividers.
- **Herbarium Ink** (`#181816`): Primary headings, Turkish ingredient names, and body copy.
- **Warm Limestone** (`#5C5952`): Secondary copy, metadata, table headers, `INCI:` lines, and placeholders (used at full opacity for WCAG AA contrast).

### Named Rules

**The Brand-Verdict Separation Rule.** Botanical Sage (`#26463B`) owns navigation, primary actions, and laboratory brand identity, whereas Barrier Safe (`#1E6B4B`), Amber Caution (`#9A5B13`), and Crimson Risk (`#B42318`) belong strictly to calculated skin-compatibility scores and ingredient findings.

**The Top-Five Terracotta Rule.** Mineral Terracotta (`#B55A3F` / `#9E4A31` on `#F7ECE8`) highlights top-five high-concentration `ANA` ingredients, sequence accents, and secondary highlight dots; use `terracotta-ink` (`#9E4A31`) for all terracotta text on light grounds to maintain `>= 4.5:1` contrast.

## Typography

**Display / Body / Technical Mono:** `Bricolage Grotesque` (`system-ui, sans-serif`, weights `500`, `600`, `700`), `Manrope` (`system-ui, -apple-system, sans-serif`, weights `400`, `500`, `600`, `700`), and `JetBrains Mono` (`monospace`), all loaded with `latin-ext` for full Turkish orthography (`İ`, `ı`, `Ş`, `ş`, `Ğ`, `ğ`, `Ç`, `Ö`, `Ü`).

### Hierarchy
- **Hero Display** (`Bricolage Grotesque`, weight `600`, `30px` mobile to `46px–50px` desktop, line-height `1.08`, tracking `-0.025em`): Main landing hero statement with subtle Botanical Sage highlight emphasis.
- **Score Numeral** (`JetBrains Mono`, weight `600`, `60px` mobile to `72px` desktop, `tabular-nums`, line-height `1.0`): Primary `0–100` skin-compatibility figure paired with `/100`.
- **Section Headline** (`Bricolage Grotesque`, weight `600`, `24px–32px`, line-height `1.22`, tracking `-0.02em`): Discovery band headers, report section titles, and tool headers.
- **Card Title** (`Bricolage Grotesque`, weight `600`, `18px–22px`, line-height `1.32`): Popular product names, tool cards, and roadmap titles.
- **Body & Card Copy** (`Manrope`, weight `400–500`, `14px–15px` lead copy and `12px–13px` compact card notes, line-height `1.6`).
- **Badge & Overline** (`Manrope`, weight `600`, `11px`, uppercase tracking `0.12em–0.14em`): Laboratory pills (`TÜRKÇE INCI LABORATUVARI`), step headings, and section tags.
- **Technical Mono** (`JetBrains Mono`, weight `400–600`, `11px–13px` and `24px` stat figures, `tabular-nums`): `INCI:` lines, live database counts (`257`, `55`, `18`, `28`), `#01` ranks, `0/5` comedogenic ratings, and raw formula textarea.

### Named Rules

**The Bilingual Stack Rule.** Every decoded ingredient leads with its plain Turkish name in semibold sans (`15px Manrope` in `#181816`) on the primary line, paired immediately underneath with its canonical `INCI:` code in technical monospace (`12px JetBrains Mono` in `#5C5952`).

## Layout

Pages center cleanly inside a generous **`1440px` (`max-w-[1440px]`)** container with responsive horizontal gutters (`16px` mobile, `24px` tablet, `40px` desktop `lg`, `48px` wide `xl`), framed by full-bleed layered background bands (`canvas`, `linen`, `botanical-wash`) so `1440px` and `1920px` monitors feel balanced, expansive, and never marooned in the middle.

- **Two-Column Pre-Analysis Hero (`12-column` at `1024px+`):**
  - Left `7` columns: Laboratory badge, display headline, concise lead copy with `(INCI nedir?)`, and the elevated 3-step interactive analysis card.
  - Right `5` columns: Bespoke cosmetic laboratory SVG illustration panel, 4-step `"Nasıl Çalışır?"` visual roadmap card, and a `2×2` live database statistics grid (`257` INCI, `55` Ürün, `18` Marka, `28` Çakışma Kuralı). Never shows a fake analysis score before user action.
- **Layered Discovery Bands (Pre-Analysis):**
  - `Popüler Bileşenler` (`4-column` desktop grid of `/icerik/[slug]` cards over raw linen band).
  - `Popüler Ürünleri Tek Tıkla İncele` (`3-column` desktop grid of instant-analyze product cards over warm paper canvas).
  - `Keşfetmeye Başlayın` (`4-column` balanced architectural grid covering all 7 tools/guides over a soft sage-wash band with zero orphan gaps).
- **Post-Analysis Monograph Workspace (`12-column` at `1024px+`):**
  - Full-width compact action header (`Formülü Düzenle` + `Yeni Analiz`) above a sticky `4-column` elevated editor card and an `8-column` elevated monograph report (`ReportCard` + `CleanAlternatives`). On `< 1024px`, the editor collapses by default so results appear immediately with the sticky mobile summary bar preserved.
- **Mobile & Accessibility Invariants:** `0px` horizontal overflow at `375px`, minimum `44px × 44px` touch targets on all mobile controls, `roving.ts` arrow-key navigation on radiogroups/tablists, and uniform `2px #26463B` `:focus-visible` outlines.

## Elevation & Depth

Safİçerik uses **Tactile Layered Elevation** combining soft tonal bands, crisp `1px` `#E6E2D8` borders, and calibrated warm-ink ambient shadows so interactive cards lift gently off archival paper without harsh black drop shadows.

**Shadow Vocabulary**
- `card-subtle` (`0 6px 18px -10px rgba(24, 24, 22, 0.08)`): Compact stat tiles, secondary cards, and toolbar headers.
- `card-elevated` (`0 14px 38px -16px rgba(24, 24, 22, 0.10)`): Primary 3-step analyzer card, laboratory illustration panel, and desktop monograph report container.
- `card-hover` (`0 16px 36px -14px rgba(24, 24, 22, 0.14)`): Interactive ingredient, product, and tool cards on hover paired with a crisp `border-botanical/40` border shift and subtle `-2px` vertical lift.
- `cta-botanical` (`0 8px 20px -8px rgba(38, 70, 59, 0.45)`): Grounded sage shadow beneath the primary `İçeriği Analiz Et` CTA.
- `popover-ambient` (`0 18px 44px -12px rgba(24, 24, 22, 0.14)`): Floating `320px` desktop navigation dropdowns (`Araçlar`, `Rehber`).

## Shapes

- **Control Corners (`12px` / `rounded-xl`):** Action buttons, profile selector tiles, inputs, textareas, icon badges, and INCI preview boxes.
- **Card Corners (`16px` / `rounded-2xl`):** Primary analyzer card, laboratory showcase cards, stat tiles, discovery cards, report containers, and nav popovers.
- **Pills & Status Markers (`9999px` / `rounded-full`):** Laboratory overline badges, example chips, category tags, verdict capsules, `ANA` badges, toggle tracks, and `6px` status dots.
- **Borders & Rules:** Crisp `1px` `#E6E2D8` borders on elevated cards and recessed inputs; `2px` left accent strokes (`border-l-2`) for editorial margin alerts, OCR errors, and profile findings inside reports.

## Components

### Cards & Surfaces
- **Elevated White Card:** `rounded-2xl border border-hairline bg-surface`, soft warm-ink shadow, `20px–28px` internal padding. Interactive cards transition border color to `border-botanical/40`, deepen shadow softly, and nudge `ArrowUpRight` / `ArrowRight` icons smoothly.
- **Laboratory Icon Tile:** `36px–40px` square `rounded-xl` container pairing `bg-botanical-wash text-botanical` (or `bg-terracotta-wash text-terracotta-ink` for active highlight stats) with clean `lucide-react` strokes.

### Buttons & Controls
- **Primary Botanical CTA:** `rounded-xl bg-botanical text-surface font-semibold`, `cta-botanical` shadow, hover shifts to `bg-botanical-deep`, minimum `44px–48px` height.
- **Secondary Tactile Button:** `rounded-xl border border-hairline bg-linen/80 text-ink` (or `bg-botanical-wash/70 border-botanical/20 text-botanical` for secondary laboratory actions like `Fotoğraftan Oku`), hover tints cleanly to `bg-botanical-wash text-botanical`.
- **Skin Profile Radio Tiles:** `rounded-xl border` tiles with `roving.ts` keyboard support; unselected uses `border-hairline bg-canvas text-ink hover:border-botanical/40`, selected fills with `border-botanical bg-botanical text-surface`.
- **Recessed INCI Textarea:** `rounded-xl border border-hairline bg-canvas p-4 font-mono text-ink placeholder:text-stone`, lifting cleanly to `bg-surface` on focus with `2px #26463B` `:focus-visible`.

### Signature Visuals
- **Laboratory Formula Ring (`LabHeroIllustration`):** Interactive SVG circular formula donut chart pairing segmented botanical/semantic arcs with bi-directional hover highlighting across clickable `/icerik/[slug]` ingredient cards and an interactive `Diğer (X madde)` scroll action.
- **Bilingual Monograph Report (`ReportCard`):** Preserves the exact 4-part flow (`1. Cilt Uyum Skoru & F1 güvenilirlik uyarısı` → `2. Formül Dağılımı` → `3. Profil & Kara Liste Bulguları` → `4. Tümü / İlk 5 ANA / Dikkat` roving-tab bilingual ledger) plus the zero-CLS sticky mobile summary bar.

## Do's and Don'ts

### Do:
- **Do** use elevated `#FFFFFF` cards with crisp `1px` `#E6E2D8` borders and soft warm-ink shadows layered over alternating `#FAF9F6`, `#F2EFE9`, and `#E8F0EC` bands.
- **Do** fill wide `1400–1440px` desktop viewports with rich two-column hero compositions, bespoke laboratory SVG art, clear numbered workflows, and real live-data cards.
- **Do** pair icons, visual step indicators, and clear hover feedback with strong typographic hierarchy (`Bricolage Grotesque` + `Manrope` + `JetBrains Mono`).
- **Do** maintain strict WCAG AA contrast (`text-stone`, `text-terracotta-ink`), `>= 44px` mobile touch targets, uniform `2px #26463B` `:focus-visible` outlines, and `0px` horizontal overflow at `375px`.
- **Do** keep every displayed figure (257 INCI, 55 Ürün, 18 Marka, 28 Çakışma Kuralı) dynamically sourced from `src/lib/data.ts` and never display a fake product analysis score before user action.

### Don't:
- **Don't** leave wide hero columns empty or strand content in a narrow strip on `1440px`/`1920px` monitors.
- **Don't** show a pre-rendered sample analysis report or synthetic compatibility score on initial page load before the user initiates analysis.
- **Don't** introduce cold blue-gray SaaS defaults, neon promotional badges, harsh pure-black shadows, or unverified commercial claims.
- **Don't** break Brand-Verdict color separation (keep `#26463B` for brand chrome and `#1E6B4B` / `#9A5B13` / `#B42318` strictly for calculated formula outcomes).
