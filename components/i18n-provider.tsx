"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { type Locale } from "@/lib/i18n/messages";
import {
  DEFAULT_LOCALE,
  getDictionary,
  getMessageValue,
  isLocale,
  LOCALE_COOKIE_NAME,
  translate,
} from "@/lib/i18n/shared";

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
  raw: (key: string) => string | string[] | undefined;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const storedLocale = window.localStorage.getItem(LOCALE_COOKIE_NAME);

    if (isLocale(storedLocale) && storedLocale !== locale) {
      setLocaleState(storedLocale);
    }
  }, [locale]);

  useEffect(() => {
    window.localStorage.setItem(LOCALE_COOKIE_NAME, locale);
    document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(locale)}; path=/; max-age=${60 * 60 * 24 * 365}`;
    document.documentElement.lang = locale;
  }, [locale]);

  const dictionary = useMemo(() => getDictionary(locale), [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key, values) => translate(dictionary, key, values),
      raw: (key) => getMessageValue(dictionary, key),
    }),
    [dictionary, locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }

  return context;
}

export function useLocale() {
  return useI18n().locale ?? DEFAULT_LOCALE;
}
