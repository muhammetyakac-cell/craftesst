'use client';

import React, { createContext, useContext, useMemo } from 'react';
import type { Translator } from '@/lib/i18n';

interface I18nContextProps {
  t: Translator;
  locale: string;
}

const I18nContext = createContext<I18nContextProps | null>(null);

interface I18nProviderProps {
  children: React.ReactNode;
  dictionary: any;
  locale: string;
}

export function I18nProvider({ children, dictionary, locale }: I18nProviderProps) {
  // We recreate the synchronous translator logic here using the injected dictionary
  const t: Translator = useMemo(() => {
    return (key: string, values?: Record<string, string | number>): string => {
      const keys = key.split('.');
      let value = dictionary;
      
      for (const k of keys) {
        if (value === undefined) break;
        value = value[k];
      }
      
      if (typeof value !== 'string') {
        return key; // Fallback
      }
      
      if (values) {
        return Object.entries(values).reduce(
          (acc, [k, v]) => acc.replace(new RegExp(`{${k}}`, 'g'), String(v)),
          value
        );
      }
      
      return value;
    };
  }, [dictionary]);

  return (
    <I18nContext.Provider value={{ t, locale }}>
      {children}
    </I18nContext.Provider>
  );
}

/**
 * Hook to use translations in Client Components.
 * Ensure the component is wrapped in <I18nProvider>
 */
export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
}
