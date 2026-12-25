"use client";

import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_USER_PREFERENCES,
  getStoredBlacklist,
  getStoredPreferences,
  getStoredShelf,
  subscribeBlacklist,
  subscribePreferences,
  subscribeShelf,
} from "@/lib/storage";
import type {
  BlacklistEntry,
  ShelfProductEntry,
  UserPreferences,
} from "@/lib/types";

const EMPTY_BLACKLIST: BlacklistEntry[] = [];
const EMPTY_SHELF: ShelfProductEntry[] = [];

/**
 * Hydration-güvenli senkron depolama aboneliği.
 * İlk SSR/istemci render'ında `fallback` değerini döndürür; mount sonrası
 * depodan güncel değeri okuyup `ready: true` yapar ve değişikliklere abone olur.
 */
export function useStoredCollection<T>(
  getSnapshot: () => T,
  subscribe: (onChange: () => void) => () => void,
  fallback: T,
  onSync?: (value: T) => void
): { value: T; ready: boolean } {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState<boolean>(false);
  const onSyncRef = useRef(onSync);
  onSyncRef.current = onSync;

  useEffect(() => {
    const sync = () => {
      const latest = getSnapshot();
      setValue(latest);
      onSyncRef.current?.(latest);
    };

    sync();
    setReady(true);

    return subscribe(sync);
  }, [getSnapshot, subscribe]);

  return { value, ready };
}

export function useUserPreferences() {
  const { value, ready } = useStoredCollection<UserPreferences>(
    getStoredPreferences,
    subscribePreferences,
    DEFAULT_USER_PREFERENCES
  );

  return {
    prefs: value,
    profile: value.profile,
    fragranceFree: value.fragranceFree,
    ready,
  };
}

export function useBlacklist(onSync?: (entries: BlacklistEntry[]) => void) {
  const { value, ready } = useStoredCollection<BlacklistEntry[]>(
    getStoredBlacklist,
    subscribeBlacklist,
    EMPTY_BLACKLIST,
    onSync
  );

  return {
    blacklist: value,
    ready,
  };
}

export function useShelfItems() {
  const { value, ready } = useStoredCollection<ShelfProductEntry[]>(
    getStoredShelf,
    subscribeShelf,
    EMPTY_SHELF
  );

  return {
    shelfItems: value,
    ready,
  };
}
