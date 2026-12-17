import type {
  BlacklistEntry,
  ShelfProductEntry,
  SkinProfile,
  UserPreferences,
} from "./types";

export const BLACKLIST_STORAGE_KEY = "saficerik_blacklist";
export const SHELF_STORAGE_KEY = "saficerik_shelf";
export const PREFERENCES_STORAGE_KEY = "saficerik_preferences";

const BLACKLIST_UPDATED_EVENT = "saficerik:blacklist-updated";
const SHELF_UPDATED_EVENT = "saficerik:shelf-updated";
const PREFERENCES_UPDATED_EVENT = "saficerik:preferences-updated";

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  profile: "combo",
  fragranceFree: false,
};

const VALID_SKIN_PROFILES = new Set<SkinProfile>([
  "oily",
  "dry_sensitive",
  "combo",
  "pregnant",
]);

function isValidSkinProfile(value: unknown): value is SkinProfile {
  return (
    typeof value === "string" &&
    VALID_SKIN_PROFILES.has(value as SkinProfile)
  );
}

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
    if (event.key === BLACKLIST_STORAGE_KEY || event.key === null) {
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
 * localStorage üzerinden kullanıcının cilt profili ve parfümsüz tercihlerini güvenli okur.
 */
export function getStoredPreferences(): UserPreferences {
  if (!isBrowser()) return { ...DEFAULT_USER_PREFERENCES };

  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_USER_PREFERENCES };

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return { ...DEFAULT_USER_PREFERENCES };
    }

    const record = parsed as Record<string, unknown>;
    return {
      profile: isValidSkinProfile(record.profile)
        ? record.profile
        : DEFAULT_USER_PREFERENCES.profile,
      fragranceFree:
        typeof record.fragranceFree === "boolean"
          ? record.fragranceFree
          : DEFAULT_USER_PREFERENCES.fragranceFree,
    };
  } catch {
    return { ...DEFAULT_USER_PREFERENCES };
  }
}

/**
 * Kullanıcının cilt profili ve parfümsüz tercihlerini localStorage içine kaydeder.
 */
export function saveStoredPreferences(prefs: UserPreferences): void {
  if (!isBrowser()) return;

  try {
    const safePrefs: UserPreferences = {
      profile: isValidSkinProfile(prefs.profile)
        ? prefs.profile
        : DEFAULT_USER_PREFERENCES.profile,
      fragranceFree: Boolean(prefs.fragranceFree),
    };
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(safePrefs)
    );
    window.dispatchEvent(new CustomEvent(PREFERENCES_UPDATED_EVENT));
  } catch {
    // Gizli sekme veya kota sınırında sessizce devam et
  }
}

/**
 * Mevcut tercihlerle kısmi güncellemeyi birleştirip localStorage içine yazar.
 */
export function updateStoredPreferences(
  patch: Partial<UserPreferences>
): UserPreferences {
  const current = getStoredPreferences();
  const next: UserPreferences = {
    profile:
      patch.profile !== undefined && isValidSkinProfile(patch.profile)
        ? patch.profile
        : current.profile,
    fragranceFree:
      typeof patch.fragranceFree === "boolean"
        ? patch.fragranceFree
        : current.fragranceFree,
  };
  saveStoredPreferences(next);
  return next;
}

/**
 * Cilt profili ve parfümsüz tercihi güncellemelerine (aynı sekme ve diğer sekmeler) abone olur.
 */
export function subscribePreferences(onChange: () => void): () => void {
  if (!isBrowser()) return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === PREFERENCES_STORAGE_KEY || event.key === null) {
      onChange();
    }
  };

  window.addEventListener(PREFERENCES_UPDATED_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(PREFERENCES_UPDATED_EVENT, onChange);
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
