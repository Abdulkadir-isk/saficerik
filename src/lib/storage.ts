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

/**
 * Web `localStorage` ve mobil (ör. MMKV / açılışta hydrate-once önbellek)
 * ortamları için senkron anahtar-değer depolama arayüzü.
 */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const webLocalStorageAdapter: StorageAdapter = {
  getItem(key: string): string | null {
    if (
      typeof window === "undefined" ||
      typeof window.localStorage === "undefined"
    ) {
      return null;
    }
    return window.localStorage.getItem(key);
  },

  setItem(key: string, value: string): void {
    if (
      typeof window === "undefined" ||
      typeof window.localStorage === "undefined"
    ) {
      return;
    }
    window.localStorage.setItem(key, value);
  },

  removeItem(key: string): void {
    if (
      typeof window === "undefined" ||
      typeof window.localStorage === "undefined"
    ) {
      return;
    }
    window.localStorage.removeItem(key);
  },
};

let activeStorageAdapter: StorageAdapter = webLocalStorageAdapter;

/**
 * Aktif senkron depolama adaptörünü değiştirir.
 * `null` geçildiğinde varsayılan web `localStorage` adaptörüne döner.
 */
export function setStorageAdapter(adapter: StorageAdapter | null): void {
  activeStorageAdapter = adapter ?? webLocalStorageAdapter;
}

/**
 * Geçerli aktif senkron depolama adaptörünü döndürür.
 */
export function getStorageAdapter(): StorageAdapter {
  return activeStorageAdapter;
}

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

function hasWindowEvents(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.addEventListener === "function" &&
    typeof window.removeEventListener === "function"
  );
}

interface StoreConfig<T> {
  key: string;
  event: string;
  parse: (raw: unknown) => T;
  defaults: () => T;
}

function createStore<T>({ key, event, parse, defaults }: StoreConfig<T>) {
  const memoryListeners = new Set<() => void>();

  return {
    get(): T {
      try {
        const raw = activeStorageAdapter.getItem(key);
        if (!raw) return defaults();

        const parsed: unknown = JSON.parse(raw);
        return parse(parsed);
      } catch {
        return defaults();
      }
    },

    save(value: T): void {
      try {
        activeStorageAdapter.setItem(key, JSON.stringify(value));
      } catch {
        // Gizli sekme veya kota sınırında sessizce devam et
        return;
      }

      if (
        typeof window !== "undefined" &&
        typeof window.dispatchEvent === "function" &&
        typeof CustomEvent === "function"
      ) {
        try {
          window.dispatchEvent(new CustomEvent(event));
        } catch {
          // Ortam CustomEvent desteklemiyorsa bellek dinleyicileri bildirilir
        }
      }

      for (const listener of memoryListeners) {
        listener();
      }
    },

    subscribe(onChange: () => void): () => void {
      const canUseWindow = hasWindowEvents();

      if (!canUseWindow) {
        memoryListeners.add(onChange);
        return () => {
          memoryListeners.delete(onChange);
        };
      }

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
          terms: entry.terms.filter(
            (t: unknown): t is string => typeof t === "string"
          ),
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

  const cleanSize =
    typeof record.size === "string" ? record.size.trim() : "";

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
    ...(cleanSize ? { size: cleanSize } : {}),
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
 * Aktif depolama adaptörü üzerinden kişisel kara listeyi güvenli okur.
 */
export function getStoredBlacklist(): BlacklistEntry[] {
  return blacklistStore.get();
}

/**
 * Kişisel kara listeyi aktif depolama adaptörüne kaydeder ve dinleyicileri bilgilendirir.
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
 * Aktif depolama adaptörü üzerinden kullanıcının cilt profili ve parfümsüz tercihlerini okur.
 */
export function getStoredPreferences(): UserPreferences {
  return preferencesStore.get();
}

/**
 * Kullanıcının cilt profili ve parfümsüz tercihlerini aktif depolama adaptörüne kaydeder.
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
 * Mevcut tercihlerle kısmi güncellemeyi birleştirip kaydeder.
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
 * Cilt profili ve parfümsüz tercihi güncellemelerine abone olur.
 */
export function subscribePreferences(onChange: () => void): () => void {
  return preferencesStore.subscribe(onChange);
}

/**
 * Aktif depolama adaptörü üzerinden kullanıcının ürün rafı (PAO sayacı) kayıtlarını okur.
 */
export function getStoredShelf(): ShelfProductEntry[] {
  return shelfStore.get();
}

/**
 * Ürün rafı (PAO sayacı) kayıtlarını aktif depolama adaptörüne kaydeder.
 */
export function saveStoredShelf(items: ShelfProductEntry[]): void {
  const sanitized = items.map((item) => {
    const cleanSize =
      typeof item.size === "string" ? item.size.trim() : "";
    const { size: removedSize, ...rest } = item;
    void removedSize;
    return cleanSize ? { ...rest, size: cleanSize } : rest;
  });
  shelfStore.save(sanitized);
}

/**
 * Ürün rafı değişikliklerine (localStorage.clear dahil) abone olur.
 */
export function subscribeShelf(onChange: () => void): () => void {
  return shelfStore.subscribe(onChange);
}
