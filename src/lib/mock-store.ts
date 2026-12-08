// OWNER: Person 1. Tiny typed localStorage-backed store for mock repositories.
// Falls back to in-memory on the server / when localStorage is unavailable.
const memory = new Map<string, unknown>();

export interface MockStore<T> {
  get(): T;
  set(value: T): void;
  update(fn: (current: T) => T): T;
  reset(): void;
}

export function createMockStore<T>(key: string, seed: () => T): MockStore<T> {
  const k = `sims.mock.${key}`;
  const hasLS = () => {
    try {
      return typeof window !== "undefined" && !!window.localStorage;
    } catch {
      return false;
    }
  };
  const get = (): T => {
    if (hasLS()) {
      const raw = window.localStorage.getItem(k);
      if (raw) {
        try {
          return JSON.parse(raw) as T;
        } catch {
          /* fall through to seed */
        }
      }
      const s = seed();
      window.localStorage.setItem(k, JSON.stringify(s));
      return s;
    }
    if (!memory.has(k)) memory.set(k, seed());
    return memory.get(k) as T;
  };
  const set = (value: T) => {
    if (hasLS()) window.localStorage.setItem(k, JSON.stringify(value));
    else memory.set(k, value);
  };
  return {
    get,
    set,
    update(fn) {
      const next = fn(get());
      set(next);
      return next;
    },
    reset() {
      if (hasLS()) window.localStorage.removeItem(k);
      memory.delete(k);
    },
  };
}
