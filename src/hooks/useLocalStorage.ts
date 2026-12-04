// useState persisted to localStorage (bad JSON falls back to `initial`).
// A `storage` listener keeps other open tabs in sync.
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';

export function useLocalStorage<T>(key: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const fallback = initial instanceof Function ? initial() : initial;
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? fallback : (JSON.parse(stored) as T);
    } catch {
      return fallback;
    }
  });
  // Kept in a ref so the listener below doesn't re-subscribe when callers pass a new `[]` each render.
  const initialRef = useRef(initial);

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked (private mode): keep working in memory.
    }
  }, [key, value]);

  // Writing back the same text doesn't fire another event, so tabs don't loop.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.storageArea !== window.localStorage || (e.key !== null && e.key !== key)) return;
      const init = initialRef.current;
      try {
        setValue(
          e.newValue === null || e.key === null ? (init instanceof Function ? init() : init) : JSON.parse(e.newValue),
        );
      } catch {
        // Ignore malformed values from other tabs.
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  return [value, setValue];
}
