export { QUICK_BLACKLIST_PRESETS } from "./blacklistPresets";
import type {
  BlacklistEntry,
  BlacklistMatcher,
  PaoMonths,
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

const VALID_PAO_MONTHS = new Set<number>([3, 6, 12, 18, 24]);

const VALID_BLACKLIST_MATCHERS = new Set<BlacklistMatcher>([
  "fragrance",
  "dryingAlcohol",
  "sulfate",
]);

const LEGACY_PRESET_MATCHERS: Record<string, BlacklistMatcher> = {
  "preset-parfum": "fragrance",
  "preset-alcohol-denat": "dryingAlcohol",
  "preset-sulfate": "sulfate",
};

function isValidSkinProfile(value: unknown): value is SkinProfile {
  return (
    typeof value === "string" &&
    VALID_SKIN_PROFILES.has(value as SkinProfile)
  );
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

interface StoreConfig<T> {
  key: string;
  event: string;
  parse: (raw: unknown) => T;
  defaults: () => T;
}

function createStore<T>({ key, event, parse, defaults }: StoreConfig<T>) {
  return {
    get(): T {
      if (!isBrowser()) return defaults();

      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return defaults();

        const parsed: unknown = JSON.parse(raw);
        return parse(parsed);
      } catch {
        return defaults();
      }
    },

    save(value: T): void {
      if (!isBrowser()) return;

      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        window.dispatchEvent(new CustomEvent(event));
      } catch {
        // Gizli sekme veya kota sınırında sessizce devam et
      }
    },

    subscribe(onChange: () => void): () => void {
      if (!isBrowser()) return () => {};

      const handleStorage = (storageEvent: StorageEvent) => {
        if (storageEvent.key === key || storageEvent.key === null) {
          onChange();
        }
      };

      window.addEventListener(event, onChange);
      window.addEventListener("storage", handleStorage);

      return () => {
        window.removeEventListener(event, onChange);
        window.removeEventListener("storage", handleStorage);
      };
    },
  };
}

function parseBlacklistEntries(parsed: unknown): BlacklistEntry[] {
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map((entry): BlacklistEntry | null => {
      if (typeof entry === "string" && entry.trim()) {
        const clean = entry.trim();
        return {
          id: `custom-${clean.toLocaleLowerCase("tr")}`,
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
        const matcher: BlacklistMatcher | undefined =
          typeof entry.matcher === "string" &&
          VALID_BLACKLIST_MATCHERS.has(entry.matcher as BlacklistMatcher)
            ? (entry.matcher as BlacklistMatcher)
            : LEGACY_PRESET_MATCHERS[entry.id];

        return {
          id: entry.id,
          label: entry.label,
          slug: typeof entry.slug === "string" ? entry.slug : undefined,
          terms: entry.terms.filter((t: unknown): t is string => typeof t === "string"),
          ...(matcher ? { matcher } : {}),
        };
      }
      return null;
    })
    .filter((item): item is BlacklistEntry => item !== null);
}

function parseUserPreferences(parsed: unknown): UserPreferences {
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
}

/**
 * Tek bir raf kaydını saf olarak doğrular; geçersizse null döndürür.
 * `createdAt` eksik veya geçersiz sayıysa `Date.parse(openedAt)` ile doldurur.
 */
export function validateShelfEntry(item: unknown): ShelfProductEntry | null {
  if (!item || typeof item !== "object") {
    return null;
  }

  const record = item as Record<string, unknown>;
  if (typeof record.id !== "string" || !record.id.trim()) {
    return null;
  }
  if (typeof record.name !== "string" || !record.name.trim()) {
    return null;
  }
  if (typeof record.category !== "string") {
    return null;
  }
  if (typeof record.openedAt !== "string") {
    return null;
  }

  const openedTimestamp = Date.parse(record.openedAt);
  if (!Number.isFinite(openedTimestamp)) {
    return null;
  }

  if (
    typeof record.paoMonths !== "number" ||
    !VALID_PAO_MONTHS.has(record.paoMonths)
  ) {
    return null;
  }

  const createdAt =
    typeof record.createdAt === "number" && Number.isFinite(record.createdAt)
      ? record.createdAt
      : openedTimestamp;

  return {
    id: record.id,
    name: record.name,
    category: record.category,
    openedAt: record.openedAt,
    paoMonths: record.paoMonths as PaoMonths,
    createdAt,
    ...(typeof record.brand === "string" ? { brand: record.brand } : {}),
    ...(typeof record.productSlug === "string"
      ? { productSlug: record.productSlug }
      : {}),
  };
}

/**
 * Ham JSON değerinden geçerli raf kayıtları listesini saf olarak ayrıştırır.
 */
export function parseShelfEntries(raw: unknown): ShelfProductEntry[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((entry) => validateShelfEntry(entry))
    .filter((entry): entry is ShelfProductEntry => entry !== null);
}

const blacklistStore = createStore<BlacklistEntry[]>({
  key: BLACKLIST_STORAGE_KEY,
  event: BLACKLIST_UPDATED_EVENT,
  parse: parseBlacklistEntries,
  defaults: () => [],
});

const preferencesStore = createStore<UserPreferences>({
  key: PREFERENCES_STORAGE_KEY,
  event: PREFERENCES_UPDATED_EVENT,
  parse: parseUserPreferences,
  defaults: () => ({ ...DEFAULT_USER_PREFERENCES }),
});

const shelfStore = createStore<ShelfProductEntry[]>({
  key: SHELF_STORAGE_KEY,
  event: SHELF_UPDATED_EVENT,
  parse: parseShelfEntries,
  defaults: () => [],
});

/**
 * localStorage üzerinden kişisel kara listeyi güvenli (try/catch korumalı) okur.
 */
export function getStoredBlacklist(): BlacklistEntry[] {
  return blacklistStore.get();
}

/**
 * Kişisel kara listeyi localStorage içine kaydeder ve dinleyen bileşenleri bilgilendirir.
 */
export function saveStoredBlacklist(entries: BlacklistEntry[]): void {
  blacklistStore.save(entries);
}

/**
 * Kara liste güncellemelerine (aynı sekme ve diğer sekmeler) abone olur.
 */
export function subscribeBlacklist(onChange: () => void): () => void {
  return blacklistStore.subscribe(onChange);
}

/**
 * localStorage üzerinden kullanıcının cilt profili ve parfümsüz tercihlerini güvenli okur.
 */
export function getStoredPreferences(): UserPreferences {
  return preferencesStore.get();
}

/**
 * Kullanıcının cilt profili ve parfümsüz tercihlerini localStorage içine kaydeder.
 */
export function saveStoredPreferences(prefs: UserPreferences): void {
  const safePrefs: UserPreferences = {
    profile: isValidSkinProfile(prefs.profile)
      ? prefs.profile
      : DEFAULT_USER_PREFERENCES.profile,
    fragranceFree: Boolean(prefs.fragranceFree),
  };
  preferencesStore.save(safePrefs);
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
  return preferencesStore.subscribe(onChange);
}

/**
 * localStorage üzerinden kullanıcının ürün rafı (PAO sayacı) kayıtlarını okur.
 */
export function getStoredShelf(): ShelfProductEntry[] {
  return shelfStore.get();
}

/**
 * Ürün rafı (PAO sayacı) kayıtlarını localStorage içine kaydeder.
 */
export function saveStoredShelf(items: ShelfProductEntry[]): void {
  shelfStore.save(items);
}

/**
 * Ürün rafı değişikliklerine (localStorage.clear dahil) abone olur.
 */
export function subscribeShelf(onChange: () => void): () => void {
  return shelfStore.subscribe(onChange);
}
