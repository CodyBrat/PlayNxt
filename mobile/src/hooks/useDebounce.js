import { useState, useEffect } from 'react';

/**
 * Debounce hook — Delays value update
 * @param {any} value — Value to debounce
 * @param {number} delay — Delay in ms
 */
const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
