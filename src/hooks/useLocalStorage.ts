// src/hooks/useLocalStorage.ts
import { useEffect, useState } from "react";
import { logger } from "@/lib/logger";

export function useLocalStorage<T>(key: string, initialValue: T) {
  // Starts at initialValue, as the server rendered it, and reads storage
  // after hydration. Reading it in the first render made a returning
  // visitor's page differ from the server's HTML (React error #418 on the
  // basketball seed and standings pages, 2026-12-01).
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the one read after hydration, on purpose (above)
      if (item) setStoredValue(JSON.parse(item) as T);
    } catch (error) {
      logger.error(`Error reading localStorage key "${key}":`, error);
    }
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

  return [storedValue, setValue] as const;
}
