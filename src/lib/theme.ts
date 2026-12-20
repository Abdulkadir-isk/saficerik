/**
 * Safİçerik — Tekil Renk & Tema Kaynağı (Transformative Teal & Alabaster)
 *
 * Projede kullanılan tüm renk hex değerleri yalnızca bu dosyada tanımlanır.
 * `tailwind.config.ts`, `globals.css` (`theme('colors.…')` üzerinden),
 * SVG grafik bileşenleri ve 3D WebGL ambalaj malzemeleri renkleri buradan alır.
 */

export const THEME_COLORS = {
  canvas: "#F4F7F6",
  linen: "#E6F0EE",
  surface: "#FFFFFF",
  /** Yalnızca dekoratif kenarlık ve ayraçlar içindir; form alanı sınırı için `field` kullanılır. */
  hairline: "#CFE0DD",
  /** Form alanı sınırı (input, select, textarea, arama kutusu) — beyaz/canvas/linen üzerinde ≥3:1 (WCAG 1.4.11). */
  field: "#768C8E",
  ink: "#0E2426",
  stone: "#475F62",
  brand: {
    DEFAULT: "#0F6B70",
    deep: "#0B5357",
    wash: "#DCF2F1",
  },
  terracotta: {
    /** Dolgu, ikon, vurgu noktası ve büyük metin içindir. Küçük metinde kullanılmaz. */
    DEFAULT: "#C85A32",
    /** Küçük metin ve `ANA` rozetleri için koyulaştırılmış ton — beyaz ve terracotta-wash üzerinde ≥4.5:1. */
    ink: "#B04F2C",
    wash: "#FBECE6",
  },
  safe: {
    DEFAULT: "#1E6B4B",
    wash: "#E7F4EE",
  },
  caution: {
    DEFAULT: "#9A5B13",
    wash: "#FEF3E2",
  },
  risk: {
    DEFAULT: "#B42318",
    wash: "#FDECEB",
  },
} as const;

function hexToRgbChannels(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

const INK_RGB = hexToRgbChannels(THEME_COLORS.ink);
const BRAND_RGB = hexToRgbChannels(THEME_COLORS.brand.DEFAULT);

/** `THEME_COLORS.ink` ve `THEME_COLORS.brand.DEFAULT` üzerinden türetilmiş gölge tokenları */
export const THEME_SHADOWS = {
  /** Tüm `Card` bileşenleri için tek tanımlı, ince mürekkep tonlu gölge */
  card: `0 8px 24px -14px rgba(${INK_RGB}, 0.10)`,
  "card-hover": `0 16px 36px -14px rgba(${INK_RGB}, 0.14)`,
  popover: `0 18px 44px -12px rgba(${INK_RGB}, 0.14)`,
  "brand-cta": `0 8px 20px -8px rgba(${BRAND_RGB}, 0.45)`,
} as const;

/** Dairesel Formül Halkası ve laboratuvar vitrin grafikleri için renk paleti */
export const THEME_CHART_COLORS = {
  outerRing: THEME_COLORS.hairline,
  outerTicks: "#B4CCC8",
  track: THEME_COLORS.linen,
  medallionFill: THEME_COLORS.surface,
  medallionStroke: THEME_COLORS.hairline,
  otherSlice: "#B8CECA",
  showcase: {
    primary: THEME_COLORS.brand.DEFAULT,
    secondary: "#2E8B90",
    accent: THEME_COLORS.terracotta.DEFAULT,
    neutral: THEME_COLORS.field,
  },
  activeBrandPalette: [
    THEME_COLORS.brand.DEFAULT,
    THEME_COLORS.safe.DEFAULT,
    "#2E8B90",
    "#6AAAB0",
  ] as readonly string[],
  cautionPalette: [
    THEME_COLORS.caution.DEFAULT,
    THEME_COLORS.terracotta.DEFAULT,
  ] as readonly string[],
  riskColor: THEME_COLORS.risk.DEFAULT,
} as const;

/** Prosedürel 3D WebGL ambalaj sahnesi için ışık, malzeme ve kategori tema renkleri */
export const THEME_3D_COLORS = {
  clearColor: "#000000",
  lights: {
    hemiSky: "#F7FAF9",
    hemiGround: "#CFE0DD",
    key: "#FAFCFB",
    shadow: THEME_COLORS.ink,
  },
  label: {
    darkBg: "#13292C",
    lightBg: THEME_COLORS.canvas,
    darkInk: "#EAF2F0",
    lightInk: THEME_COLORS.ink,
    darkMuted: "rgba(234,242,240,0.48)",
    lightMuted: `rgba(${INK_RGB},0.34)`,
    darkAccent: "#CFE0DD",
  },
  materials: {
    pipetteGlass: "#F4FAF9",
    collarMetal: "#BDD0CD",
    collarMetalLight: "#D7E4E2",
    jarTrimMetal: "#C8D7D4",
    tubeFlipMetal: "#D8E4E2",
    pumpStemMetal: "#CCD8D6",
    bottleNeckMetal: "#D2DCDA",
    champagneMetal: "#D8B88C",
    champagneMetalLight: "#DFC49C",
    mascaraNeckMetal: "#D3D8DF",
    mascaraBandMetal: "#C8CFD9",
    mascaraStemMetal: "#DDE2E8",
    mascaraBristle: "#161B24",
    compactRimMetal: "#DECBB8",
    compactMirror: "#F2F7F6",
    nailCapMetal: "#DEC8CE",
    sprayCollarMetal: "#D4D1DC",
    sprayNozzleMetal: "#ECEBF2",
    pencilFerruleMetal: "#D7C3A8",
    pencilRingMetal: "#DFCBB0",
    pencilWood: "#D8B894",
    soapBlend: "#E2ECE9",
    soapBandPaper: THEME_COLORS.linen,
    boxCardboard: THEME_COLORS.canvas,
  },
  packaging: {
    dropper: {
      accent: THEME_COLORS.brand.DEFAULT,
      wash: THEME_COLORS.brand.wash,
      liquidTint: "#238A90",
      capColor: THEME_COLORS.ink,
    },
    jar: {
      accent: "#8C6D46",
      wash: "#F7F3EC",
      liquidTint: "#EFE7DA",
      capColor: "#755A38",
    },
    tube: {
      accent: "#B8742A",
      wash: "#FDF5EA",
      liquidTint: "#D99A4E",
      capColor: "#8E571D",
    },
    pump: {
      accent: "#0E747A",
      wash: "#E4F4F4",
      liquidTint: "#35959B",
      capColor: "#0B4D52",
    },
    bottle: {
      accent: "#A35A6B",
      wash: "#FBF0F2",
      liquidTint: "#C98494",
      capColor: "#4A2A32",
    },
    lipstick: {
      accent: THEME_COLORS.terracotta.DEFAULT,
      wash: THEME_COLORS.terracotta.wash,
      liquidTint: "#B84E28",
      capColor: "#262120",
    },
    mascara: {
      accent: "#2D3748",
      wash: "#F1F3F6",
      liquidTint: "#3B485E",
      capColor: "#1E2532",
    },
    compact: {
      accent: "#B36B52",
      wash: "#FBF2EE",
      liquidTint: "#C98268",
      capColor: "#5C473E",
    },
    "nail-polish": {
      accent: "#7D2E46",
      wash: "#F9EEF2",
      liquidTint: "#8D324E",
      capColor: "#221A1D",
    },
    spray: {
      accent: "#5C527F",
      wash: "#F3F1F9",
      liquidTint: "#7D72A3",
      capColor: "#3D3557",
    },
    stick: {
      accent: "#2D7A64",
      wash: "#ECF7F3",
      liquidTint: "#6CB09B",
      capColor: "#215949",
    },
    pencil: {
      accent: "#4E3B31",
      wash: "#F5F1EE",
      liquidTint: "#6A5042",
      capColor: "#33251E",
    },
    "sheet-mask": {
      accent: "#3B6E8C",
      wash: "#EEF5F9",
      liquidTint: "#6396B5",
      capColor: "#2B536B",
    },
    bar: {
      accent: "#5E6B3C",
      wash: "#F4F6EE",
      liquidTint: "#7D8C56",
      capColor: "#46512B",
    },
    box: {
      accent: "#475B6B",
      wash: "#F0F4F7",
      liquidTint: "#677E91",
      capColor: "#33424E",
    },
  },
} as const;
