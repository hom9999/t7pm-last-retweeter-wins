/**
 * Language Context - provides i18n via React Context.
 * Default locale: zh (Chinese), saved to localStorage.
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { Locale, locales } from './locales';

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: 'zh',
  setLocale: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('t7pm-locale');
      return (saved === 'en' || saved === 'zh') ? saved : 'zh';
    } catch {
      return 'zh';
    }
  });

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    try {
      localStorage.setItem('t7pm-locale', newLocale);
    } catch {
      // localStorage unavailable, ignore
    }
  }, []);

  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let result: unknown = locales[locale];
    for (const k of keys) {
      if (result && typeof result === 'object') {
        result = (result as Record<string, unknown>)[k];
      } else {
        return key;
      }
    }
    if (typeof result !== 'string') return key;
    if (params) {
      let str = result;
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        str = str.replace(`{${paramKey}}`, String(paramValue));
      });
      return str;
    }
    return result;
  }, [locale]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
