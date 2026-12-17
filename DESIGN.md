---
name: Safİçerik
description: Frameless botanical monograph design system for plain-Turkish INCI formulation analysis and skin-compatibility literacy.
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
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2.625rem"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  score-numeral:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "4.5rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.375
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.625
  label-overline:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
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
  3xl: "80px"
components:
  button-primary:
    backgroundColor: "{colors.botanical}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.botanical-deep}"
  button-secondary:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "8px 14px"
  button-secondary-hover:
    backgroundColor: "{colors.botanical-wash}"
    textColor: "{colors.botanical}"
  chip-filter:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
  chip-filter-active:
    backgroundColor: "{colors.botanical}"
    textColor: "{colors.surface}"
  badge-ana:
    backgroundColor: "{colors.terracotta-wash}"
    textColor: "{colors.terracotta}"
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
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "10px 14px"
  textarea-inci:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.mono-code}"
    rounded: "{rounded.xl}"
    padding: "14px"
  well-linen:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "24px"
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

**Creative North Star: "The Botanical Monograph"**

Safİçerik treats cosmetic formulation literacy with the quiet authority of a printed dermocosmetic reference monograph paired with a modern formulation laboratory. The interface is calm, scientific, paper-tactile, and transparent: warm archival paper tones soften technical chemistry, classical editorial serif headings slow the eye to read with care, and crisp monospace indices expose concentration order, comedogenic ratings, and INCI nomenclature without visual drama.

Every surface is structured like an open reference volume rather than a software dashboard. Information breathes across warm off-white paper and raw unbleached linen wells, divided by fine single-pixel rules instead of enclosed card grids. Warnings read as composed editorial margin notes anchored by two-pixel vertical strokes, replacing fear-driven "toxic" red alert boxes with measured, concentration-aware guidance.

This visual world explicitly rejects nested box-in-box SaaS card layouts, neon e-commerce discount badges, alarmist toxicity gauges, and cold, sterile hospital blues. Restraint is the trust mechanism: when color or contrast speaks, it signals genuine formulation hierarchy or skin-profile compatibility.

**Key Characteristics:**
- Frameless paper-and-linen tonal architecture (#FAF9F6 canvas, #F2EFE9 linen wells, #FFFFFF input and active surfaces) separated by 1px #E6E2D8 hairlines.
- Three-voice typographic system pairing Newsreader editorial serif headlines, Plus Jakarta Sans Turkish reading copy, and JetBrains Mono INCI and score data.
- Strict separation between brand identity chrome (Botanical Sage #26463B) and formula compatibility verdicts (Barrier Safe #1E6B4B, Amber Caution #9A5B13, Crimson Risk #B42318).
- Mineral Terracotta (#B55A3F) reserved exclusively for top-five high-concentration ANA ingredient markers, editorial sequence indices, and subtle wordmark hover warmth.
- Borderless capsule pills, 6px circular status dots, and 2px left-rule margin callouts in place of four-sided bordered badges and alert boxes.

## Colors

Warm botanical print neutrals establish a glare-free archival reading ground while deep herbarium sage, mineral terracotta, and a decoupled clinical verdict triad reserve chromatic weight for interactive focus, concentration priority, and skin-compatibility outcomes.

### Primary
- **Botanical Sage** (`#26463B`): Primary brand anchor used for main call-to-action buttons (`İçeriği Analiz Et`, `Etiketi Çözümle`), active scope and skin-profile pills, the italic *İçerik* wordmark accent, active `2px` header underlines, editorial overlines, and `2px` keyboard focus outlines.
- **Deep Herbarium Green** (`#1C352C`): Pressed and hover state for solid Botanical Sage buttons and inline disclosure triggers.
- **Sage Wash** (`#E8F0EC`): Soft botanical tint used for text selection (`::selection`), active sample preset chips, fragrance-free status pills, and hover fills on secondary linen controls.

### Secondary
- **Mineral Terracotta** (`#B55A3F`): Warm mineral clay accent strictly reserved for top-five `ANA` concentration labels, numbered tool sequence indices (`01`, `02`, `03`), remaining ingredient count callouts, catalog highlight dots, and the wordmark hover transition.
- **Terracotta Clay Wash** (`#F7ECE8`): Low-chroma mineral backdrop exclusively paired behind `ANA` and `ANA BİLEŞEN` capsule tags.

### Tertiary
- **Barrier Safe** (`#1E6B4B`) & **Safe Mint Wash** (`#E7F4EE`): High skin compatibility (`75–100` score numerals and verdict pills), beneficial ingredient status dots and bars, pregnancy-safe monograph markers, and zero-warning confirmation rules.
- **Amber Caution** (`#9A5B13`) & **Warm Amber Wash** (`#FEF3E2`): Moderate compatibility (`55–74` scores), controlled-use ingredient dots and distribution segments, `3/5` comedogenic ratings, and fragrance or drying-alcohol capsules.
- **Crimson Risk** (`#B42318`) & **Soft Crimson Wash** (`#FDECEB`): Low compatibility (`0–54` scores), high-attention ingredients, `4/5–5/5` comedogenic warnings, pregnancy-caution flags, OCR failure notes, and personal blacklist (`-20 PUAN · KARA LİSTE`) hits.

### Neutral
- **Warm Paper Canvas** (`#FAF9F6`): Root page background and translucent sticky navigation ground (`95%` opacity with backdrop blur).
- **Raw Unbleached Linen** (`#F2EFE9`): Secondary tonal well (`80%–100%` opacity, `60%` in footer) framing the sticky input desk, catalog filter bar, `< 75` clean alternatives band, neutral category chips, and segmented tab tracks.
- **Crisp Monograph White** (`#FFFFFF`): Elevated clean surface inside linen wells for textareas, search fields, active segmented tabs, and floating navigation popovers.
- **Pressed Flax Hairline** (`#E6E2D8`): Structural `1px` rule dividing page headers, ledger rows, three-column monograph bands, and inactive toggle tracks; never used as a four-sided card outline.
- **Herbarium Ink** (`#181816`): Warm near-black ink for serif display headings, primary Turkish ingredient names, and body copy.
- **Warm Limestone** (`#5C5952`): Secondary editorial tone for lead paragraphs, uppercase overlines, table headers, `INCI:` nomenclature lines, and legal disclaimers.

### Named Rules

**The Brand-Verdict Separation Rule.** Botanical Sage (#26463B) owns interactive navigation, primary actions, and brand identity, whereas Barrier Safe (#1E6B4B), Amber Caution (#9A5B13), and Crimson Risk (#B42318) belong strictly to calculated skin-compatibility scores and ingredient findings. Never use brand sage to indicate formula safety or semantic safe green to style a general CTA.

**The Top-Five Terracotta Rule.** Mineral Terracotta (#B55A3F) and Terracotta Clay Wash (#F7ECE8) mark only the first five high-concentration ANA ingredients, numbered editorial tool indices (01–03), and secondary metadata dots. Never dilute terracotta into generic warning states or large background fills.

## Typography

**Display / Body / Label-Mono Fonts:** `Newsreader` (`Georgia, serif` fallback, normal and italic), `Plus Jakarta Sans` (`system-ui, -apple-system, sans-serif` fallback), and `JetBrains Mono` (`monospace` fallback), all loaded with `latin-ext` glyph support for full Turkish orthography (`İ`, `ı`, `Ş`, `ş`, `Ğ`, `ğ`, `Ç`, `Ö`, `Ü`). `Newsreader` brings literary calm and editorial gravitas to titles and wordmarks, `Plus Jakarta Sans` keeps dense dermatological explanations clear at compact sizes, and `JetBrains Mono` gives scientific INCI codes, rank indices, and `0–100` scores unmistakable laboratory precision.

### Hierarchy
- **Display** (`Newsreader`, weight `500`, `30px` mobile to `42px` desktop on studio/catalog pages and `48px` on ingredient monographs, line-height `1.12`, tracking `-0.025em`): Page hero titles and single-ingredient monograph headers, constrained to a readable measure (`max-width: 672px–768px`).
- **Score Numeral** (`JetBrains Mono`, weight `600`, `60px` mobile to `72px` desktop, line-height `1.0`, tracking `-0.025em`): Primary `0–100` skin-compatibility figure paired with a `18px` `/100` denominator in Warm Limestone.
- **Headline** (`Newsreader`, weight `500`, `24px–30px`, line-height `1.25–1.33`, tracking `-0.015em`): Major report sections (`Çift Katmanlı Bileşen Çözümlemesi`, `Parfümsüz & Bariyer Dostu Alternatifler`) and tool showcase headers.
- **Title** (`Newsreader`, weight `500`, `18px–20px`, line-height `1.375`, tracking `-0.015em`): Catalog product entries, clinical monograph indicator values, numbered tool links, and empty-state prompts.
- **Body** (`Plus Jakarta Sans`, weight `400`, `14px–15px` lead copy and `12px` compact notes, line-height `1.625`, max measure `672px`): Editorial introductions, ingredient role descriptions, and warning explanations.
- **Label & Overline** (`Plus Jakarta Sans`, weight `600`, `11px`, line-height `1.35`, uppercase tracking `0.12em–0.16em`): Section kickers (`TÜRKÇE INCI & FORMÜL LABORATUVARI`), form step headers (`1. CİLT PROFİLİ`), and desktop ledger column labels.
- **Technical Mono** (`JetBrains Mono`, weight `400–500`, `12px`, line-height `1.5`, down to `10px` weight `600` tracking `0.05em` on `ANA` tags): `INCI:` lines, `#01` rank counters, `0/5 komedo` ratios, raw textarea input, and shelf badge counters.

### Named Rules

**The Bilingual Stack Rule.** Every decoded ingredient row leads with its plain Turkish name in semibold sans (15px Plus Jakarta Sans in #181816) on the primary line, paired immediately underneath with its canonical INCI: code in muted technical monospace (12px JetBrains Mono in #5C5952).

## Layout

All pages center within a `1280px` (`80rem`) maximum container with responsive horizontal gutters (`16px` below `640px`, `24px` from `640px`, `32px` from `1024px`) and generous top editorial breathing room (`32px` mobile, `48px` from `640px`), closed by a `1px` bottom hairline header rule (`28px–36px` bottom padding).

- **Asymmetric Live Studio (`12-column` at `1024px+`):** The primary analyzer splits into a sticky `4-column` left input desk (`top: 96px`, `20px–24px` internal padding on a Raw Unbleached Linen well) and a scrolling `8-column` right monograph report separated by a `40px` column gap (`32px` below `1024px`).
- **Bilingual Ingredient Ledger (`12-column` at `768px+`):** Decoded formula rows align on a `2 + 4 + 3 + 3` column grid (`16px` column gap, `16px–20px` vertical row padding) for Rank/`ANA`, Turkish Name & `INCI:`, Role & Comedogenic rating, and Status Dot & Notes; below `768px`, rows collapse cleanly into a single vertical stack with `12px` internal spacing.
- **Three-Column Editorial Bands (`768px+` / `1024px+`):** Clean alternatives, tool showcases, and ingredient monograph metrics use equal three-column grids divided by `1px` vertical hairlines (`24px–32px` horizontal cell padding) on desktop and `1px` horizontal hairlines on mobile. Catalog product grids use `1` column on mobile, `2` at `768px`, and `3` at `1024px` (`32px–40px` column gap, `40px` row gap).
- **Vertical Cadence:** Related blocks inside the monograph report step in `28px–36px` increments separated by `1px` top hairlines, while major page zones and the footer maintain `80px` top separation.

## Elevation & Depth

Safİçerik operates on **Flat Tonal Layering**. Surfaces rest directly on the warm paper plane without structural card shadows; visual depth is achieved by stepping seamlessly from Warm Paper Canvas (`#FAF9F6`) into Raw Unbleached Linen wells (`#F2EFE9`) and lifting interactive fields or active tabs onto Crisp Monograph White (`#FFFFFF`).

The sticky `64px` top header layers above scrolling content through translucency (`rgba(250, 249, 246, 0.95)`) combined with a `12px` backdrop blur and a `1px` `#E6E2D8` bottom hairline rather than a drop shadow.

**Shadow Vocabulary**
- `popover-ambient` (`0 18px 44px -12px rgba(24, 24, 22, 0.14)`): Soft, warm ink-tinted ambient shadow used exclusively on floating `320px` desktop navigation dropdowns (`Araçlar`, `Rehber`) so temporary menus detach cleanly over editorial copy.
- `control-thumb` (`0 1px 2px 0 rgba(0, 0, 0, 0.05)`): Subtle micro-lift used only on the active white pill inside segmented tab tracks (`Tümü | İlk 5 ANA | Dikkat`) and the `14px` circular knob of the `Parfümsüz` toggle switch.

### Named Rules

**The Zero Box-in-Box Rule.** Never nest four-sided bordered or drop-shadowed cards inside outer containers. Articulate hierarchy solely by stepping across Warm Paper Canvas (#FAF9F6), Raw Unbleached Linen (#F2EFE9), and Crisp Monograph White (#FFFFFF), or by dividing columns and rows with single 1px Pressed Flax Hairlines (#E6E2D8).

## Shapes

- **Soft Control Corners (`12px` radius):** Applied uniformly to primary and secondary action buttons, `2×2` skin-profile radio tiles, search inputs, category selects, the monospace INCI textarea, and dropdown menu items.
- **Tonal Well Corners (`16px` radius):** Applied to larger tonal containers—the sticky linen input desk, catalog filter band, `< 75` clean alternatives section, standalone blacklist panel, and floating header popover shells.
- **Tactile Ink Capsules (`9999px` radius):** Applied to all category, brand, preset, blacklist, verdict, and `ANA` pills, segmented filter tracks, toggle switches, the `40px`-tall `Rafım` header action, the `44px × 44px` mobile menu trigger, `10px`-tall formula distribution bars, and `6px` (`6px × 6px`) semantic status dots.
- **Open Rulework (`1px` & `2px` strokes, zero enclosed borders):** Four-sided `1px` borders are absent across cards, chips, and form fields. Structural geometry relies on single-edge `1px` `#E6E2D8` rules (`border-top`, `border-bottom`, `divide-x`, `divide-y`) and `2px` left vertical strokes (`border-left: 2px solid`) for alerts, empty states, INCI previews, and `(INCI nedir?)` disclosures.

## Components

Every component embodies **frameless printed monograph lines and soft tactile ink pills**—quiet at rest, responsive through tonal shifts, and free of ornamental borders.

### Buttons
Unbordered `12px`-radius tactile actions that anchor submission and cross-tool movement without competing with semantic score colors.
- **Primary Botanical Button:** `12px` radius, Botanical Sage (`#26463B`) fill, Crisp Monograph White (`#FFFFFF`) semibold `12px–14px` text, `10px 16px` padding (`8px 16px` compact). Hover shifts to Deep Herbarium Green (`#1C352C`); focus-visible shows a `2px` `#26463B` outline with `2px` offset; disabled drops to `45%` opacity with `not-allowed` cursor.
- **Secondary Linen Button:** `12px` radius, Raw Unbleached Linen (`#F2EFE9`) fill, Herbarium Ink (`#181816`) semibold `12px` text, `8px 14px` padding. Hover washes to Sage Wash (`#E8F0EC`) with `#26463B` text.
- **Ghost Utility & Inline Editorial Action:** Transparent ground (`10px 14px` padding for `Temizle`, or inline text with `14px` directional arrow `↗`/`→` for monograph links). Hover shifts text from `#5C5952` or `#181816` to `#26463B`, nudging directional arrows `2px` along their vector or revealing a `4px`-offset underline.

### Chips & Borderless Badges
Soft `9999px` capsule pills and `6px` status dots that classify scope, concentration priority, and skin compatibility without `1px` outlines.
- **Scope, Brand & Sample Filter Chips:** `9999px` radius, `6px 14px` (`4px 12px` compact) padding; inactive uses `#F2EFE9` (or `85%` `#FFFFFF` inside linen wells) with `#181816` medium `12px–14px` text and `#5C5952` monospace counts; hover tints to `#E8F0EC` / `#26463B`; active fills with `#26463B` and `#FFFFFF` semibold text.
- **Top-Five `ANA` Concentration Pill:** `9999px` radius, `2px 8px` padding, `#F7ECE8` fill, `#B55A3F` `10px` semibold uppercase `JetBrains Mono` (`0.05em` tracking). Static, non-interactive indicator of top-five formula concentration.
- **Semantic Verdict & Blacklist Pills:** `9999px` radius pairing wash and foreground tokens (`#E7F4EE`/`#1E6B4B`, `#FEF3E2`/`#9A5B13`, `#FDECEB`/`#B42318`), `4px 14px` on the hero verdict pill (with leading `6px` solid dot) and `2px 10px` on compact inline risk/blacklist tags. Removable blacklist chips include a `12px` `×` button whose circular hit target darkens to `15%` `#B42318` on hover.
- **Segmented Monograph Filter Tabs:** `9999px` `#F2EFE9` track (`4px` padding) housing `Tümü`, `İlk 5 ANA`, and `Dikkat` capsule tabs (`6px 12px` padding, `12px` text). Active tab lifts onto `#FFFFFF` with `#181816` semibold text and `control-thumb` shadow; inactive tabs use `#5C5952` and darken to `#181816` on hover.

### Frameless Surfaces, Entries & Callouts
Editorial containers and list entries defined by paper contrast and single-edge rules rather than card chrome.
- **Linen Studio & Filter Wells:** `16px` radius, `80%` `#F2EFE9` fill (`100%` `#F2EFE9` on the `< 75` Clean Alternatives band with `24px–32px` padding), `20px–24px` padding, internal sections separated by `1px` `#E6E2D8` top rules.
- **Top-Rule Catalog Monograph Entry:** Zero background box and zero side borders; begins with a `1px` `#E6E2D8` top rule and `24px` top padding, stacking `#26463B` uppercase brand link + `#F2EFE9` category pill, `20px` `Newsreader` product title, `6px` `#B55A3F` badge dot, a `2px` `#E6E2D8` left-ruled `12px` monospace INCI preview, packaging symbols, and bottom action row.
- **Left-Rule Margin Callout (Alerts, Disclosures & Empty States):** Open transparent block with a `2px` solid left rule (`#26463B` for `(INCI nedir?)`, `#1E6B4B` for clean profile confirmation, `#9A5B13` for medium findings/missing slug fallback, `#B42318` for high-risk/blacklist/OCR errors, `#E6E2D8` for neutral empty states) and `12px–24px` left padding.

### Inputs & Controls
Crisp white fields recessed cleanly into linen wells with borderless rest states and soft botanical focus rings.
- **INCI Textarea, Search & Select Fields:** `12px` radius, `#FFFFFF` fill, zero rest border, `#181816` text (`12px` `JetBrains Mono` with `14px` padding on the 5-row INCI textarea; `14px` `Plus Jakarta Sans` with `10px 16px` and `40px` left search-icon clearance on search/select), `#5C5952` at `60%` opacity for placeholders. Focus replaces the browser ring with a `2px` `rgba(38, 70, 59, 0.25)` glow (`focus-visible` outside inputs uses `2px solid #26463B` at `2px` offset). OCR error states prepend a `2px` `#B42318` left-ruled error note above the textarea.
- **Skin Profile `2×2` Radio Grid:** Four `12px`-radius tiles (`8px 12px` padding, `6px` grid gap, `12px` text). Unselected tiles sit at `80%` `#FFFFFF` with `#181816` medium text (hovering to `100%` `#FFFFFF`); selected tile fills with `#26463B` and `#FFFFFF` semibold text.
- **Fragrance-Free Switch:** `36px × 20px` `9999px` capsule track (`#E6E2D8` off, `#26463B` on) carrying a `14px × 14px` `#FFFFFF` thumb (`control-thumb` shadow) translating from `4px` to `16px`.

### Navigation (`4+1` Editorial Header)
Calm sticky masthead keeping primary discovery uncluttered while preserving full eight-route SEO crawlability in the linen footer.
- **Desktop Masthead (`1024px+`):** `64px` height, sticky `top: 0`, `95%` `#FAF9F6` with `12px` backdrop blur and `1px` `#E6E2D8` bottom hairline. Left: `24px–26px` `Newsreader` `Saf`*`İçerik`* wordmark (italic *`İçerik`* shifts `#26463B` to `#B55A3F` on hover). Center: four `14px` links (`Etiket Analizi`, `Katalog`, `Araçlar ▾`, `Rehber ▾`, `28px–36px` gap) in `#5C5952` medium, shifting to `#181816` semibold with a flush `2px` `#26463B` bottom bar when active. Right: `40px`-tall `Rafım` capsule pill (`#F2EFE9` rest, `#E8F0EC`/`#26463B` hover, `#26463B`/`#FFFFFF` active) with monospace item count.
- **Floating Dropdown Popover & Mobile Drawer:** Desktop `Araçlar` and `Rehber` open a centered `320px` `#FFFFFF` `16px`-radius panel (`8px` padding, `popover-ambient` shadow, `70%` `#E6E2D8` item dividers); items (`12px` radius, `12px 14px` padding) wash `#F2EFE9` on hover and reveal a `#26463B` `↗` icon. Below `1024px`, a `44px × 44px` `#F2EFE9` circle button toggles a full-width `#FAF9F6` drawer grouped under `11px` uppercase overlines with `44px`-minimum hairline-divided touch rows.

### Signature Component: Bilingual Monograph Report (`ReportCard`)
The analytical centerpiece translating raw chemical strings into an immediately legible compatibility monograph.
- **Anatomy:** Top `1px` `#E6E2D8` formula source bar (`İNCELENEN FORMÜL` + matched ratio in `12px` `JetBrains Mono`) → two-column hero header pairing the `60px–72px` semantic monospace `0–100` score, dot-and-wash verdict capsule, and profile context pills on the left with a `10px`-tall three-segment rounded formula distribution bar (`#1E6B4B` beneficial, `#BEB8AC` base, `#9A5B13` caution, separated by `2px` gaps) and dot legend on the right → `2px` left-ruled `Profil & Kara Liste Bulguları` margin notes → segmented filter bar (`Tümü | İlk 5 ANA | Dikkat`) above the `1px` hairline-divided `2 + 4 + 3 + 3` bilingual ingredient ledger.
- **Row Interaction:** Hovering an ingredient’s semibold Turkish title shifts it from `#181816` to `#26463B` with a `4px`-offset underline and nudges its `14px` `↗` monograph link icon upward-right toward `/icerik/[slug]`.

## Do's and Don'ts

### Do:
- **Do** build page hierarchy through paper-to-linen-to-white tonal shifts (#FAF9F6 to #F2EFE9 to #FFFFFF) and single 1px Pressed Flax Hairline (#E6E2D8) dividers instead of four-sided card borders.
- **Do** render warnings, empty states, and editorial definitions as open margin callouts with a 2px left accent rule (border-left: 2px solid in #26463B, #1E6B4B, #9A5B13, #B42318, or #E6E2D8) and 12px–24px left padding.
- **Do** present every decoded ingredient with its plain Turkish title in 15px semibold Plus Jakarta Sans (#181816) above its technical INCI: nomenclature in 12px JetBrains Mono (#5C5952).
- **Do** reserve Mineral Terracotta (#B55A3F on #F7ECE8) exclusively for top-five high-concentration ANA pills, 01–03 editorial tool indices, and secondary catalog highlight dots.
- **Do** pair semantic compatibility labels with both a 6px solid status dot and readable Turkish text in #1E6B4B, #9A5B13, or #B42318 so verdicts never rely on hue alone.
- **Do** maintain 12px corner radius on buttons, radio tiles, inputs, and textareas, 16px radius on large linen wells and floating nav popovers, and 9999px capsule radius on borderless chips and badges.

### Don't:
- **Don't** place four-sided 1px borders or drop shadows around catalog items, ingredient cards, badges, or nested sub-panels inside linen wells.
- **Don't** use Botanical Sage (#26463B) to represent a safe formula score, and don't use Barrier Safe (#1E6B4B) for navigation links or primary action buttons.
- **Don't** wrap warnings or blacklist hits in full-width red or yellow alert boxes; keep tinted washes (#FDECEB, #FEF3E2) strictly compact on inline capsule pills.
- **Don't** set long reading paragraphs in Newsreader or JetBrains Mono; restrict Newsreader to display and section headings (h1–h4) and JetBrains Mono to scores, ranks, ratios, and INCI strings.
- **Don't** introduce cold blue-gray neutrals, pure #000000 black text, neon promotional badges, or shadows beyond the floating header popover (0 18px 44px -12px rgba(24, 24, 22, 0.14)) and micro segmented-tab thumb (0 1px 2px 0 rgba(0, 0, 0, 0.05)).
