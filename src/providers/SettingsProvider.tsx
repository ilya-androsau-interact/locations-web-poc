'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {ReactNode} from 'react';

import {DEFAULT_SETTINGS, type Settings} from '@/lib/settings';

const STORAGE_KEY = 'locations-web-poc:settings:v1';

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (next: Partial<Settings>) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function readFromStorage(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {...DEFAULT_SETTINGS, ...parsed};
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function SettingsProvider({children}: {children: ReactNode}) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  // Load persisted settings once on mount (client-only to avoid SSR mismatch).
  useEffect(() => {
    setSettings(readFromStorage());
  }, []);

  // Persist on every change.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore quota / private-mode errors
    }
  }, [settings]);

  const updateSettings = useCallback((next: Partial<Settings>) => {
    setSettings(prev => ({...prev, ...next}));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({settings, updateSettings, resetSettings}),
    [settings, updateSettings, resetSettings],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}
