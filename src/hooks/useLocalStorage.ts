// useState that is saved to localStorage under `key`.
// Reads once on mount (bad or missing JSON falls back to `initial`) and writes on every change.
// A `storage` listener adopts changes made in other open tabs, so two tabs don't overwrite each other's data.
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'

export function useLocalStorage<T>(key: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const fallback = initial instanceof Function ? initial() : initial
    try {
      const stored = window.localStorage.getItem(key)
      return stored === null ? fallback : (JSON.parse(stored) as T)
    } catch {
      return fallback
    }
  })
  // Kept in a ref so the listener below doesn't re-subscribe when callers pass a new `[]` each render.
  const initialRef = useRef(initial)

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or blocked (private mode): keep working in memory.
    }
  }, [key, value])

  // Another tab changed this key (or cleared storage): adopt its value.
  // Writing back the same text doesn't fire another event, so tabs don't loop.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.storageArea !== window.localStorage || (e.key !== null && e.key !== key)) return
      const init = initialRef.current
      try {
        setValue(
          e.newValue === null || e.key === null ? (init instanceof Function ? init() : init) : JSON.parse(e.newValue),
        )
      } catch {
        // Ignore malformed values from other tabs.
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  return [value, setValue]
}
