'use client';

import {useEffect, useState} from 'react';

/**
 * Returns a debounced copy of `value` that only updates after `delayMs`
 * of no changes to the source. Useful for search-as-you-type inputs so
 * downstream queries don't run on every keystroke.
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(t);
  }, [value, delayMs]);

  return debounced;
}
