import { afterEach, describe, expect, it, vi } from "vitest";
import { normalizeInciKey } from "@/lib/parser";
import {
  BLACKLIST_STORAGE_KEY,
  QUICK_BLACKLIST_PRESETS,
  SHELF_STORAGE_KEY,
  getStoredBlacklist,
  getStoredPreferences,
  getStoredShelf,
  parseShelfEntries,
  saveStoredBlacklist,
  saveStoredPreferences,
  saveStoredShelf,
  setStorageAdapter,
  subscribePreferences,
  subscribeShelf,
  validateShelfEntry,
  type StorageAdapter,
} from "@/lib/storage";

function createLocalStorageMock(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe("storage blacklist presets and legacy migration (A & D)", () => {
  afterEach(() => {
    setStorageAdapter(null);
    vi.unstubAllGlobals();
  });

  it("has no duplicate preset terms after normalizeInciKey", () => {
    for (const preset of QUICK_BLACKLIST_PRESETS) {
      const normalizedTerms = preset.terms.map((term) => normalizeInciKey(term));
      const uniqueTerms = new Set(normalizedTerms);
      expect(
        uniqueTerms.size,
        `Preset ${preset.id} has duplicate normalized terms: ${normalizedTerms.join(", ")}`
      ).toBe(normalizedTerms.length);
    }
  });

  it("assigns matcher metadata to fragrance, dryingAlcohol, and sulfate presets", () => {
    const byId = new Map(
      QUICK_BLACKLIST_PRESETS.map((preset) => [
        preset.id,
        preset as { matcher?: string },
      ])
    );

    expect(byId.get("preset-parfum")?.matcher).toBe("fragrance");
    expect(byId.get("preset-alcohol-denat")?.matcher).toBe("dryingAlcohol");
    expect(byId.get("preset-sulfate")?.matcher).toBe("sulfate");
  });

  it("maps legacy localStorage preset IDs to matcher on read", () => {
    const legacyEntries = [
      {
        id: "preset-parfum",
        label: "Parfüm",
        slug: "parfum",
        terms: ["parfum", "fragrance", "aroma", "parfüm", "linalool", "limonene"],
      },
      {
        id: "preset-alcohol-denat",
        label: "Kurutucu Alkol",
        slug: "alcohol-denat",
        terms: ["alcohol denat"],
      },
      {
        id: "preset-sulfate",
        label: "SLS / SLES (Sülfat)",
        slug: "sodium-lauryl-sulfate",
        terms: ["sodium lauryl sulfate"],
      },
      {
        id: "custom-niacinamide",
        label: "Niacinamide",
        terms: ["niacinamide"],
      },
    ];

    const storage = createLocalStorageMock({
      [BLACKLIST_STORAGE_KEY]: JSON.stringify(legacyEntries),
    });

    vi.stubGlobal("window", {
      localStorage: storage,
    });

    const loaded = getStoredBlacklist() as Array<{
      id: string;
      matcher?: string;
    }>;

    expect(loaded.map((entry) => [entry.id, entry.matcher])).toEqual([
      ["preset-parfum", "fragrance"],
      ["preset-alcohol-denat", "dryingAlcohol"],
      ["preset-sulfate", "sulfate"],
      ["custom-niacinamide", undefined],
    ]);
  });

  it("uses Turkish locale lowercasing for legacy string blacklist IDs", () => {
    const storage = createLocalStorageMock({
      [BLACKLIST_STORAGE_KEY]: JSON.stringify(["İSOPROPİL", "Parfüm"]),
    });
    vi.stubGlobal("window", {
      localStorage: storage,
    });

    const loaded = getStoredBlacklist();
    expect(loaded.map((entry) => entry.id)).toEqual([
      "custom-isopropil",
      "custom-parfüm",
    ]);
  });

  it("validates shelf entries strictly and fills missing createdAt from openedAt", () => {
    const shelfData = [
      {
        id: "ok-1",
        name: "Nemlendirici",
        category: "Nemlendirici",
        openedAt: "2026-01-15",
        paoMonths: 12,
        createdAt: 1700000000000,
      },
      {
        id: "ok-no-created",
        name: "Serum",
        category: "Serum",
        openedAt: "2026-02-10",
        paoMonths: 6,
      },
      {
        id: "bad-date",
        name: "Bozuk Tarih",
        category: "Serum",
        openedAt: "not-a-date",
        paoMonths: 6,
        createdAt: 1,
      },
      {
        id: "bad-pao",
        name: "Bozuk PAO",
        category: "Serum",
        openedAt: "2026-02-10",
        paoMonths: 9,
        createdAt: 1,
      },
      {
        id: "bad-cat",
        name: "Kategori Eksik",
        openedAt: "2026-02-10",
        paoMonths: 6,
        createdAt: 1,
      },
    ];

    const storage = createLocalStorageMock({
      [SHELF_STORAGE_KEY]: JSON.stringify(shelfData),
    });
    vi.stubGlobal("window", {
      localStorage: storage,
    });

    const loaded = getStoredShelf();
    expect(loaded.map((item) => item.id)).toEqual(["ok-1", "ok-no-created"]);
    expect(loaded[1]?.createdAt).toBe(Date.parse("2026-02-10"));
  });

  it("notifies subscribeShelf listeners when storage event key is null (localStorage.clear)", () => {
    const listeners = new Map<string, Set<(event: unknown) => void>>();
    vi.stubGlobal("window", {
      localStorage: createLocalStorageMock(),
      addEventListener: (type: string, fn: (event: unknown) => void) => {
        const set = listeners.get(type) ?? new Set();
        set.add(fn);
        listeners.set(type, set);
      },
      removeEventListener: (type: string, fn: (event: unknown) => void) => {
        listeners.get(type)?.delete(fn);
      },
    });

    const onChange = vi.fn();
    const unsubscribe = subscribeShelf(onChange);

    for (const fn of listeners.get("storage") ?? []) {
      fn({ key: null });
    }
    expect(onChange).toHaveBeenCalledTimes(1);

    unsubscribe();
  });

  it("exports pure validateShelfEntry and parseShelfEntries helpers", () => {
    expect(parseShelfEntries("not-an-array")).toEqual([]);
    expect(
      validateShelfEntry({
        id: "ok",
        name: "Krem",
        category: "Nemlendirici",
        openedAt: "2026-03-01",
        paoMonths: 24,
      })
    ).toEqual({
      id: "ok",
      name: "Krem",
      category: "Nemlendirici",
      openedAt: "2026-03-01",
      paoMonths: 24,
      createdAt: Date.parse("2026-03-01"),
    });
    expect(
      validateShelfEntry({
        id: "bad",
        name: "Krem",
        category: "Nemlendirici",
        openedAt: "invalid",
        paoMonths: 12,
      })
    ).toBeNull();
  });

  it("supports a custom synchronous StorageAdapter without window (mobile/MMKV ready)", () => {
    const map = new Map<string, string>();
    const memoryAdapter: StorageAdapter = {
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => {
        map.set(key, value);
      },
      removeItem: (key) => {
        map.delete(key);
      },
    };

    setStorageAdapter(memoryAdapter);

    const listener = vi.fn();
    const unsub = subscribePreferences(listener);

    saveStoredPreferences({ profile: "oily", fragranceFree: true });
    expect(getStoredPreferences()).toEqual({
      profile: "oily",
      fragranceFree: true,
    });
    expect(listener).toHaveBeenCalledTimes(1);

    saveStoredBlacklist([QUICK_BLACKLIST_PRESETS[0]]);
    expect(getStoredBlacklist()).toHaveLength(1);

    unsub();
    setStorageAdapter(null);
  });

  it("preserves optional shelf size cleanly, supports legacy records without size, and strips empty values", () => {
    const map = new Map<string, string>();
    const memoryAdapter: StorageAdapter = {
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => {
        map.set(key, value);
      },
      removeItem: (key) => {
        map.delete(key);
      },
    };

    setStorageAdapter(memoryAdapter);

    // Eski (size alanı olmayan) kayıt + geçerli size + boşluk/boş size birlikte yazılır
    saveStoredShelf([
      {
        id: "with-size",
        name: "Misellar Su",
        brand: "Garnier",
        category: "Makyaj Temizleme & Misellar",
        size: "  400 ml  ",
        openedAt: "2026-04-01",
        paoMonths: 6,
        createdAt: 1700000000001,
      },
      {
        id: "legacy-no-size",
        name: "Klasik Krem",
        category: "Nemlendirici",
        openedAt: "2026-04-02",
        paoMonths: 12,
        createdAt: 1700000000002,
      },
      {
        id: "blank-size",
        name: "Boş Boyutlu Serum",
        category: "Serum",
        size: "   ",
        openedAt: "2026-04-03",
        paoMonths: 6,
        createdAt: 1700000000003,
      },
    ]);

    const persistedRaw = JSON.parse(map.get(SHELF_STORAGE_KEY) ?? "[]") as Array<
      Record<string, unknown>
    >;
    expect(persistedRaw[0]?.size).toBe("400 ml");
    expect("size" in (persistedRaw[1] ?? {})).toBe(false);
    expect("size" in (persistedRaw[2] ?? {})).toBe(false);

    const loaded = getStoredShelf();
    expect(loaded).toHaveLength(3);
    expect(loaded[0]?.size).toBe("400 ml");
    expect(loaded[1]?.size).toBeUndefined();
    expect(loaded[2]?.size).toBeUndefined();

    // Ham depolama verisinde boş string size varsa okurken de temizlenir
    expect(
      validateShelfEntry({
        id: "raw-empty-size",
        name: "Test",
        category: "Serum",
        size: "   ",
        openedAt: "2026-04-05",
        paoMonths: 12,
      })
    ).toEqual({
      id: "raw-empty-size",
      name: "Test",
      category: "Serum",
      openedAt: "2026-04-05",
      paoMonths: 12,
      createdAt: Date.parse("2026-04-05"),
    });

    setStorageAdapter(null);
  });
});
