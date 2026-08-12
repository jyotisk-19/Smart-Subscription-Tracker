'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { UserConfiguration } from '@/types';

interface ThemeContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  config: UserConfiguration;
  updateConfig: (patch: Partial<UserConfiguration>) => Promise<void>;
  loadingConfig: boolean;
}

const defaultConfig: UserConfiguration = {
  currency: 'USD',
  showCurrencySymbol: true,
  theme: 'dark',
  monthlyBudget: null,
  dateFormat: 'MM/DD/YYYY',
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<UserConfiguration>(defaultConfig);
  const [loadingConfig, setLoadingConfig] = useState(true);

  const applyTheme = (theme: 'dark' | 'light') => {
    if (typeof document === 'undefined') return;
    if (theme === 'light') document.body.classList.add('light-theme');
    else document.body.classList.remove('light-theme');
  };

  useEffect(() => {
    // Apply cached theme instantly to avoid a flash, then confirm from the server.
    const cached = typeof window !== 'undefined' ? (localStorage.getItem('theme') as 'dark' | 'light' | null) : null;
    if (cached) applyTheme(cached);

    fetch('/api/user-configuration')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setConfig(data);
          applyTheme(data.theme || 'dark');
          localStorage.setItem('theme', data.theme || 'dark');
        }
      })
      .catch(() => {})
      .finally(() => setLoadingConfig(false));
  }, []);

  const updateConfig = useCallback(async (patch: Partial<UserConfiguration>) => {
    const merged = { ...config, ...patch };
    setConfig(merged);
    if (patch.theme) {
      applyTheme(patch.theme);
      localStorage.setItem('theme', patch.theme);
    }
    try {
      await fetch('/api/user-configuration', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged),
      });
    } catch (e) {
      console.error('Failed to save configuration', e);
    }
  }, [config]);

  const toggleTheme = () => {
    const next = config.theme === 'dark' ? 'light' : 'dark';
    updateConfig({ theme: next });
  };

  return (
    <ThemeContext.Provider value={{ theme: config.theme || 'dark', toggleTheme, config, updateConfig, loadingConfig }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeConfig() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeConfig must be used within a ThemeProvider');
  return ctx;
}
