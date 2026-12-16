import { useCallback, useSyncExternalStore } from 'react';

/** A product in the shopper's compare list: enough to draw the tray without a fetch. */
export interface CompareItem {
  id: number;
  name: string;
  image?: string;
  url?: string;
}

export const COMPARE_MAX = 3;
const KEY = 'madar_compare';
const EMPTY: CompareItem[] = [];

let cache: CompareItem[] | null = null;
const listeners = new Set<() => void>();

function isItem(value: unknown): value is CompareItem {
  const item = value as CompareItem;
  return !!item && typeof item === 'object' && Number.isFinite(Number(item.id)) && typeof item.name === 'string';
}

function read(): CompareItem[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    cache = Array.isArray(parsed) ? parsed.filter(isItem).slice(-COMPARE_MAX) : [];
  } catch {
    // Private mode or a blocked storage: the list lives for this page only.
    cache = [];
  }
  return cache;
}

function write(next: CompareItem[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: keep the in-memory list.
  }
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY) return;
  cache = null;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('storage', onStorage);
  };
}

/**
 * The shopper's device compare list (up to {@link COMPARE_MAX}), kept in localStorage
 * and shared by every card, the tray and the compare page, across tabs too.
 * Empty on the server and during hydration.
 */
export function useCompare() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);

  const has = useCallback((id: number) => items.some((item) => Number(item.id) === Number(id)), [items]);

  const toggle = useCallback((item: CompareItem) => {
    const current = read();
    const id = Number(item.id);
    write(
      current.some((entry) => Number(entry.id) === id)
        ? current.filter((entry) => Number(entry.id) !== id)
        : // A fourth device pushes out the oldest one.
          [...current, { ...item, id }].slice(-COMPARE_MAX)
    );
  }, []);

  const remove = useCallback((id: number) => {
    write(read().filter((entry) => Number(entry.id) !== Number(id)));
  }, []);

  const clear = useCallback(() => write([]), []);

  return { items, has, toggle, remove, clear };
}

/** Test helper: forget the cached list so the next read goes to storage. */
export function resetCompareCache() {
  cache = null;
}
