export type PackagingFormId =
  | "dropper"
  | "jar"
  | "tube"
  | "pump"
  | "bottle"
  | "lipstick"
  | "mascara"
  | "compact"
  | "nail-polish"
  | "spray"
  | "stick"
  | "pencil"
  | "sheet-mask"
  | "bar"
  | "box";

export interface PackagingTheme {
  id: PackagingFormId;
  themeName: string;
  formLabel: string;
  accent: string;
  wash: string;
  /** 3D malzeme için yumuşak parlak vurgu / sıvı tonu */
  liquidTint: string;
  /** 3D kapak / ikincil gövde tonu */
  capColor: string;
  /** Ambalaj üzerinde minimal etiket üst şerit metni */
  labelCode: string;
}

export const PACKAGING_THEMES: Record<PackagingFormId, PackagingTheme> = {
  dropper: {
    id: "dropper",
    themeName: "Botanik Adaçayı",
    formLabel: "Damlalıklı Cam Şişe",
    accent: "#26463B",
    wash: "#EDF3F0",
    liquidTint: "#346353",
    capColor: "#1F2623",
    labelCode: "SERUM · INCI",
  },
  jar: {
    id: "jar",
    themeName: "Sıcak Yulaf",
    formLabel: "Krem Kavanozu",
    accent: "#8C6D46",
    wash: "#F7F3EC",
    liquidTint: "#EFE7DA",
    capColor: "#755A38",
    labelCode: "CREAM · BARRIER",
  },
  tube: {
    id: "tube",
    themeName: "Güneş Kehribarı",
    formLabel: "Kozmetik Tüp",
    accent: "#B8742A",
    wash: "#FDF5EA",
    liquidTint: "#D99A4E",
    capColor: "#8E571D",
    labelCode: "SPF · CARE",
  },
  pump: {
    id: "pump",
    themeName: "Okaliptüs",
    formLabel: "Pompalı Şişe",
    accent: "#2E6F73",
    wash: "#ECF5F5",
    liquidTint: "#468C90",
    capColor: "#23494C",
    labelCode: "CLEANSE · pH",
  },
  bottle: {
    id: "bottle",
    themeName: "Gül Suyu",
    formLabel: "Düz Kapaklı Şişe",
    accent: "#A35A6B",
    wash: "#FBF0F2",
    liquidTint: "#C98494",
    capColor: "#4A2A32",
    labelCode: "TONER · H2O",
  },
  lipstick: {
    id: "lipstick",
    themeName: "Kiremit / Terracotta",
    formLabel: "Ruj / Dudak Balmı",
    accent: "#A84438",
    wash: "#FBF0EE",
    liquidTint: "#B94C3F",
    capColor: "#2A2422",
    labelCode: "LIP · SATIN",
  },
  mascara: {
    id: "mascara",
    themeName: "Gece Arduvazı",
    formLabel: "Aplikatörlü Tüp",
    accent: "#2D3748",
    wash: "#F1F3F6",
    liquidTint: "#3B485E",
    capColor: "#1E2532",
    labelCode: "LASH · PRO",
  },
  compact: {
    id: "compact",
    themeName: "Şeftali Bronz",
    formLabel: "Aynalı Palet",
    accent: "#B36B52",
    wash: "#FBF2EE",
    liquidTint: "#C98268",
    capColor: "#5C473E",
    labelCode: "COMPACT · SILK",
  },
  "nail-polish": {
    id: "nail-polish",
    themeName: "Vişne Bordo",
    formLabel: "Cam Oje Şişesi",
    accent: "#7D2E46",
    wash: "#F9EEF2",
    liquidTint: "#8D324E",
    capColor: "#221A1D",
    labelCode: "NAIL · GLOSS",
  },
  spray: {
    id: "spray",
    themeName: "Lavanta Sis",
    formLabel: "Sprey Şişe",
    accent: "#5C527F",
    wash: "#F3F1F9",
    liquidTint: "#7D72A3",
    capColor: "#3D3557",
    labelCode: "MIST · SPRAY",
  },
  stick: {
    id: "stick",
    themeName: "Taze Nane",
    formLabel: "Roll-on / Stick",
    accent: "#2D7A64",
    wash: "#ECF7F3",
    liquidTint: "#6CB09B",
    capColor: "#215949",
    labelCode: "STICK · FRESH",
  },
  pencil: {
    id: "pencil",
    themeName: "Koyu Espresso",
    formLabel: "Kozmetik Kalem",
    accent: "#4E3B31",
    wash: "#F5F1EE",
    liquidTint: "#6A5042",
    capColor: "#33251E",
    labelCode: "LINER · KOHL",
  },
  "sheet-mask": {
    id: "sheet-mask",
    themeName: "Buzul Mavisi",
    formLabel: "Kağıt Maske Poşeti",
    accent: "#3B6E8C",
    wash: "#EEF5F9",
    liquidTint: "#6396B5",
    capColor: "#2B536B",
    labelCode: "SHEET · MASK",
  },
  bar: {
    id: "bar",
    themeName: "Zeytin Yeşili",
    formLabel: "Kalıp Sabun",
    accent: "#5E6B3C",
    wash: "#F4F6EE",
    liquidTint: "#7D8C56",
    capColor: "#46512B",
    labelCode: "SOLID · BAR",
  },
  box: {
    id: "box",
    themeName: "Temiz Keten",
    formLabel: "Kutu / Paket",
    accent: "#475B6B",
    wash: "#F0F4F7",
    liquidTint: "#677E91",
    capColor: "#33424E",
    labelCode: "PACK · CLEAN",
  },
};

/**
 * Türkçe karakterleri (İ/I/ı/i, Ş/ş, Ğ/ğ, Ç/ç, Ö/ö, Ü/ü) güvenli şekilde
 * ASCII küçük harf arama metnine dönüştürür.
 */
export function normalizeTurkishSearchText(input: string): string {
  return input
    .replace(/[İIı]/g, "i")
    .replace(/[Şş]/g, "s")
    .replace(/[Ğğ]/g, "g")
    .replace(/[Çç]/g, "c")
    .replace(/[Öö]/g, "o")
    .replace(/[Üü]/g, "u")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function includesWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[\\s-])${escaped}($|[\\s-])`).test(text);
}

export interface PackagingMatchInput {
  categorySlug?: string | null;
  categoryLabel?: string | null;
  productName?: string | null;
}

/**
 * categorySlug + kategori adı + ürün adı anahtar kelimeleriyle (Türkçe karakter duyarlı)
 * 15 ambalaj formundan en uygun olanı seçer. Varsayılan: "dropper".
 */
export function resolvePackagingForm(
  input?: PackagingMatchInput | null
): PackagingFormId {
  if (!input) return "dropper";

  const slug = normalizeTurkishSearchText(input.categorySlug ?? "");
  const label = normalizeTurkishSearchText(input.categoryLabel ?? "");
  const name = normalizeTurkishSearchText(input.productName ?? "");
  const combined = [slug, label, name].filter(Boolean).join(" ");

  if (!combined) return "dropper";

  // 1. Önce en spesifik ürün adı / form ayırt edicilerini kontrol et

  // Kağıt maske (genel "maske"den önce)
  if (
    includesAny(combined, [
      "kagit maske",
      "sheet mask",
      "maske poseti",
      "hidrojel maske",
      "tek kullanimlik maske",
    ]) ||
    slug === "kagit-maske"
  ) {
    return "sheet-mask";
  }

  // Kutu / paket: tablet/toz deterjan, ıslak mendil (sıvı deterjandan önce)
  if (
    includesAny(combined, [
      "tablet deterjan",
      "bulasik tableti",
      "toz deterjan",
      "kapsul deterjan",
      "islak mendil",
      "temizleme mendili",
      "makyaj mendili",
      "pamuk ped",
    ]) ||
    (includesWord(combined, "toz") && combined.includes("deterjan")) ||
    (includesWord(combined, "kapsul") && combined.includes("deterjan")) ||
    includesWord(combined, "mendil") ||
    includesWord(combined, "tablet") ||
    slug === "islak-mendil" ||
    slug === "kutu"
  ) {
    return "box";
  }

  // Kalıp sabun / katı şampuan ("sabunsuz" ve "sivi sabun" hariç!)
  const hasBarSoap =
    includesAny(combined, [
      "kalip sabun",
      "kati sampuan",
      "kati sabun",
      "syndet bar",
      "soap bar",
      "sabun bar",
    ]) ||
    (includesWord(combined, "sabun") &&
      !combined.includes("sabunsuz") &&
      !combined.includes("sivi sabun"));
  if (hasBarSoap || slug === "sabun" || slug === "kalip-sabun") {
    return "bar";
  }

  // Oje / tırnak
  if (
    includesAny(combined, [
      "oje",
      "nail polish",
      "tirnak cilasi",
      "tirnak bakim",
      "tirnak sertlestirici",
      "kutikul",
    ]) ||
    includesWord(combined, "tirnak") ||
    slug === "oje"
  ) {
    return "nail-polish";
  }

  // Kozmetik kalem (göz/dudak/kaş kalemi — ruj/maskara/göz kreminden önce)
  if (
    includesAny(combined, [
      "goz kalemi",
      "dudak kalemi",
      "kas kalemi",
      "lip liner",
      "lipliner",
      "eye pencil",
      "brow pencil",
      "kajal",
      "kohl",
    ]) ||
    includesWord(combined, "kalem") ||
    includesWord(combined, "pencil") ||
    slug === "kalem"
  ) {
    return "pencil";
  }

  // Ruj / stick dudak balmı
  if (
    includesAny(combined, [
      "ruj",
      "lipstick",
      "dudak balmi",
      "lip balm",
      "dudak nemlendirici",
      "lip tint",
    ]) ||
    slug === "ruj" ||
    slug === "dudak-balmi"
  ) {
    return "lipstick";
  }

  // Maskara / ince silindirik aplikatörlü tüp
  if (
    includesAny(combined, [
      "maskara",
      "mascara",
      "rimel",
      "kapatici",
      "concealer",
      "kas jeli",
      "brow gel",
      "eyeliner",
      "lip gloss",
      "dudak parlatici",
    ]) ||
    slug === "maskara" ||
    slug === "kapatici" ||
    slug === "eyeliner"
  ) {
    return "mascara";
  }

  // Yarı açık aynalı palet (far, allık, pudra, bronzer, aydınlatıcı, kontür)
  // Not: "Aydınlatıcı Serum / Tonik / Krem" cilt bakımıdır, makyaj aydınlatıcısı (highlighter) değildir.
  const isSkincareFormat =
    slug === "serum" ||
    slug === "tonik" ||
    slug === "nemlendirici" ||
    slug === "gunes-kremi" ||
    slug === "yuz-temizleme" ||
    slug === "goz-kremi" ||
    includesAny(combined, [
      "serum",
      "serumu",
      "tonik",
      "toner",
      "tonigi",
      "krem",
      "kremi",
      "temizleme",
      "yikama",
    ]);

  if (
    includesAny(combined, [
      "far paleti",
      "goz fari",
      "allik",
      "blush",
      "pudra",
      "powder",
      "bronzer",
      "highlighter",
      "kontur",
      "contour",
      "kompakt",
      "palet",
    ]) ||
    (combined.includes("aydinlatici") && !isSkincareFormat) ||
    includesWord(combined, "far") ||
    slug === "allik" ||
    slug === "pudra" ||
    slug === "far" ||
    slug === "palet"
  ) {
    return "compact";
  }

  // Roll-on / stick (güneş stick ve stick deodorant dahil — sprey & güneş kreminden önce!)
  if (
    includesAny(combined, [
      "roll-on",
      "roll on",
      "rollon",
      "stick deodorant",
      "stick gunes",
      "gunes stick",
      "sun stick",
    ]) ||
    includesWord(combined, "stick") ||
    (includesWord(combined, "deodorant") && !includesAny(combined, ["sprey", "spray"])) ||
    slug === "roll-on" ||
    slug === "stick"
  ) {
    return "stick";
  }

  // Sprey / aerosol / parfüm / termal su / vücut spreyi
  // Not: "(Parfümsüz)" veya "(%0 Parfüm)" / "(%0 Alkol & Parfüm)" ibarelerini parfüm şişesi sanma!
  const isFragranceFreeNotice =
    combined.includes("parfumsuz") ||
    combined.includes("0 parfum") ||
    combined.includes("0 alkol parfum") ||
    combined.includes("0 alkol ve parfum") ||
    combined.includes("parfum icermez");
  const isPerfumeProduct =
    (includesWord(combined, "parfum") || includesWord(combined, "parfumu")) &&
    !isFragranceFreeNotice &&
    !isSkincareFormat;

  if (
    includesAny(combined, [
      "sprey",
      "spray",
      "aerosol",
      "eau de",
      "sabitleyici",
      "termal su",
      "thermal water",
      "vucut spreyi",
      "body mist",
    ]) ||
    isPerfumeProduct ||
    includesWord(combined, "mist") ||
    slug === "sprey" ||
    slug === "parfum"
  ) {
    return "spray";
  }

  // Misel su / tonik / makyaj temizleme suyu / aseton / gül suyu / kolonya
  // (yuz-temizleme kategorisindeki Sensibio H2O Misel Su'yu pompadan önce yakalar)
  if (
    includesAny(combined, [
      "misel",
      "micellar",
      "h2o",
      "makyaj temizleyici",
      "makyaj temizleme suyu",
      "temizleme suyu",
      "aseton",
      "gul suyu",
      "kolonya",
      "tonik",
      "toner",
    ]) ||
    slug === "tonik"
  ) {
    return "bottle";
  }

  // Göz serumu / peeling serumu / esans -> dropper (krem/peeling kavanozundan önce)
  if (
    includesAny(combined, ["serum", "serumu", "ampul", "booster", "esans", "essence"]) &&
    !includesAny(combined, ["tonik", "toner"])
  ) {
    return "dropper";
  }

  // Sıkmalı kozmetik tüp: güneş kremi, BB/CC krem, baz, el kremi, diş macunu
  if (
    slug === "gunes-kremi" ||
    slug === "dis-macunu" ||
    includesAny(combined, [
      "gunes kremi",
      "gunes koruyucu",
      "spf",
      "sunscreen",
      "bb krem",
      "cc krem",
      "makyaj bazi",
      "primer",
      "el kremi",
      "ayak kremi",
      "dis macunu",
    ]) ||
    includesWord(combined, "baz") ||
    includesWord(combined, "bazi")
  ) {
    return "tube";
  }

  // Pompalı şişe: yüz temizleyici, fondöten, şampuan, duş jeli, sıvı deterjan
  if (
    slug === "yuz-temizleme" ||
    slug === "sampuan" ||
    slug === "bulasik-deterjani" ||
    slug === "camasir-deterjani" ||
    includesAny(combined, [
      "yuz temizleme",
      "yuz temizleyici",
      "yikama jeli",
      "temizleme jeli",
      "kopuren",
      "foaming",
      "cleanser",
      "fondoten",
      "foundation",
      "sampuan",
      "shampoo",
      "dus jeli",
      "shower gel",
      "sivi deterjan",
      "bulasik deterjani",
      "camasir deterjani",
      "sivi sabun",
    ])
  ) {
    return "pump";
  }

  // Geniş kapaklı krem kavanozu: nemlendirici, göz kremi, maske, peeling
  if (
    slug === "nemlendirici" ||
    slug === "goz-kremi" ||
    includesAny(combined, [
      "nemlendirici",
      "goz kremi",
      "goz cevresi",
      "maske",
      "peeling",
      "scrub",
      "baume",
      "balm",
      "krem",
      "cream",
      "merhem",
    ])
  ) {
    return "jar";
  }

  // Damlalıklı serum (varsayılan)
  if (slug === "serum") {
    return "dropper";
  }

  return "dropper";
}
