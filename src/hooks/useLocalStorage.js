import { useState, useCallback, useEffect } from 'react';
import { get, set, subscribe } from '../utils/storage';

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const val = get(key);
      return val !== undefined && val !== null ? val : initialValue;
    } catch (error) {
      console.warn(`Error reading key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      set(key, valueToStore);
    } catch (error) {
      console.warn(`Error setting key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Sync across tabs and internal components
  useEffect(() => {
    return subscribe(key, (newValue) => {
      setStoredValue(newValue !== null && newValue !== undefined ? newValue : initialValue);
    });
  }, [key, initialValue]);

  return [storedValue, setValue];
}
