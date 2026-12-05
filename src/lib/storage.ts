import type { BlacklistEntry, ShelfProductEntry } from "./types";

export const BLACKLIST_STORAGE_KEY = "saficerik_blacklist";
export const SHELF_STORAGE_KEY = "saficerik_shelf";

const BLACKLIST_UPDATED_EVENT = "saficerik:blacklist-updated";
const SHELF_UPDATED_EVENT = "saficerik:shelf-updated";

export const QUICK_BLACKLIST_PRESETS: BlacklistEntry[] = [
  {
    id: "preset-parfum",
    label: "Parfüm",
    slug: "parfum",
    terms: ["parfum", "fragrance", "aroma", "parfüm", "linalool", "limonene"],
  },
  {
    id: "preset-dimethicone",
    label: "Silikon / Dimetikon",
    slug: "dimethicone",
    terms: [
      "dimethicone",
      "cyclopentasiloxane",
      "cyclomethicone",
      "dimetikon",
      "silikon",
    ],
  },
  {
    id: "preset-alcohol-denat",
    label: "Kurutucu Alkol",
    slug: "alcohol-denat",
    terms: [
      "alcohol denat",
      "alcohol denat.",
      "denatüre alkol",
      "isopropyl alcohol",
      "sd alcohol 40-b",
    ],
  },
  {
    id: "preset-salicylic-acid",
    label: "Salisilik Asit",
    slug: "salicylic-acid",
    terms: [
      "salicylic acid",
      "salisilik asit",
      "bha",
      "capryloyl salicylic acid",
    ],
  },
  {
    id: "preset-coconut-oil",
    label: "Hindistan Cevizi Yağı",
    slug: "cocos-nucifera-oil",
    terms: ["cocos nucifera oil", "coconut oil", "hindistan cevizi yağı"],
  },
  {
    id: "preset-paraben",
    label: "Paraben",
    slug: "methylparaben",
    terms: [
      "methylparaben",
      "propylparaben",
      "ethylparaben",
      "butylparaben",
      "paraben",
    ],
  },
  {
    id: "preset-sulfate",
    label: "SLS / SLES (Sülfat)",
    slug: "sodium-lauryl-sulfate",
    terms: [
      "sodium lauryl sulfate",
      "sodium laureth sulfate",
      "sls",
      "sles",
    ],
  },
  {
    id: "preset-phenoxyethanol",
    label: "Fenoksietanol",
    slug: "phenoxyethanol",
    terms: ["phenoxyethanol", "fenoksietanol"],
  },
];

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

/**
 * localStorage üzerinden kişisel kara listeyi güvenli (try/catch korumalı) okur.
 */
export function getStoredBlacklist(): BlacklistEntry[] {
  if (!isBrowser()) return [];

  try {
    const raw = window.localStorage.getItem(BLACKLIST_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((entry): BlacklistEntry | null => {
        if (typeof entry === "string" && entry.trim()) {
          const clean = entry.trim();
          return {
            id: `custom-${clean.toLowerCase()}`,
            label: clean,
            terms: [clean],
          };
        }
        if (
          entry &&
          typeof entry === "object" &&
          typeof entry.id === "string" &&
          typeof entry.label === "string" &&
          Array.isArray(entry.terms)
        ) {
          return {
            id: entry.id,
            label: entry.label,
            slug: typeof entry.slug === "string" ? entry.slug : undefined,
            terms: entry.terms.filter((t: unknown): t is string => typeof t === "string"),
          };
        }
        return null;
      })
      .filter((item): item is BlacklistEntry => item !== null);
  } catch {
    return [];
  }
}

/**
 * Kişisel kara listeyi localStorage içine kaydeder ve dinleyen bileşenleri bilgilendirir.
 */
export function saveStoredBlacklist(entries: BlacklistEntry[]): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(BLACKLIST_STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent(BLACKLIST_UPDATED_EVENT));
  } catch {
    // Gizli sekme veya kota sınırında sessizce devam et
  }
}

/**
 * Kara liste güncellemelerine (aynı sekme ve diğer sekmeler) abone olur.
 */
export function subscribeBlacklist(onChange: () => void): () => void {
  if (!isBrowser()) return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === BLACKLIST_STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener(BLACKLIST_UPDATED_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(BLACKLIST_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}

/**
 * localStorage üzerinden kullanıcının ürün rafı (PAO sayacı) kayıtlarını okur.
 */
export function getStoredShelf(): ShelfProductEntry[] {
  if (!isBrowser()) return [];

  try {
    const raw = window.localStorage.getItem(SHELF_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is ShelfProductEntry =>
        Boolean(
          item &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.openedAt === "string" &&
            typeof item.paoMonths === "number"
        )
    );
  } catch {
    return [];
  }
}

/**
 * Ürün rafı (PAO sayacı) kayıtlarını localStorage içine kaydeder.
 */
export function saveStoredShelf(items: ShelfProductEntry[]): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(SHELF_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(SHELF_UPDATED_EVENT));
  } catch {
    // Gizli sekme veya kota sınırında sessizce devam et
  }
}

/**
 * Ürün rafı değişikliklerine abone olur.
 */
export function subscribeShelf(onChange: () => void): () => void {
  if (!isBrowser()) return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === SHELF_STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener(SHELF_UPDATED_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(SHELF_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}
