import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  persistLanguagePreference,
  resolveInitialLanguage,
  type LanguageCode,
} from '../i18n/languages';
import { TRANSLATIONS, type UiDictionary } from '../i18n/translations';

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: UiDictionary;
  translateCategory: (canonicalCategory: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => resolveInitialLanguage());

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
    persistLanguagePreference(code);
  }, []);

  const t = TRANSLATIONS[language];

  const translateCategory = useCallback(
    (canonicalCategory: string) => t.categories[canonicalCategory] ?? canonicalCategory,
    [t],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t,
      translateCategory,
    }),
    [language, setLanguage, t, translateCategory],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside a LanguageProvider.');
  }
  return context;
}
