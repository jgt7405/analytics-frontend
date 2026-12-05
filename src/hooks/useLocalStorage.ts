// src/hooks/useLocalStorage.ts
import { useEffect, useState } from "react";
import { logger } from "@/lib/logger";

/**
 * State kept in localStorage. The first render (on the server and while
 * hydrating) uses `initialValue`, since the server can't see the browser's
 * storage; the stored value is read right after. Reading it during the
 * first render made a visitor with a saved conference hydrate a different
 * table than the server sent (React error #418).
 *
 * The third value, `loaded`, turns true once storage has been read.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) setStoredValue(JSON.parse(item));
    } catch (error) {
      logger.error(`Error reading localStorage key "${key}":`, error);
    }
    setLoaded(true);
  }, [key]);

  // Return a wrapped version of useState's setter function that persists the new value to localStorage.
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);

      // Save to local storage
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      logger.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue, loaded] as const;
}
