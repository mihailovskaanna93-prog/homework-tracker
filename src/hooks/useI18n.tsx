import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { DateFormat, Language, Theme } from '../types';
import { DICT, interpolate, type TKey } from '../i18n/strings';
import { useAuth } from './useAuth';

interface I18nContextValue {
  lang: Language;
  theme: Theme;
  dateFormat: DateFormat;
  t(key: TKey, vars?: Record<string, string | number>): string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/** Язык/тема до входа в аккаунт — из браузера или дефолт. */
function initialLang(): Language {
  return navigator.language.startsWith('ru') ? 'ru' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();

  const lang: Language = profile?.language ?? initialLang();
  const theme: Theme = profile?.theme ?? 'light';
  const dateFormat: DateFormat = profile?.date_format ?? 'dd.mm.yyyy';

  // Применяем тему к документу при каждом изменении.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const t = useCallback(
    (key: TKey, vars?: Record<string, string | number>) =>
      interpolate(DICT[lang][key] ?? key, vars),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, theme, dateFormat, t }),
    [lang, theme, dateFormat, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
