export type LanguageCode = 'en' | 'es' | 'pt' | 'fr' | 'de' | 'it' | 'ja' | 'ko' | 'zh';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'es', nativeName: 'Español' },
  { code: 'pt', nativeName: 'Português' },
  { code: 'fr', nativeName: 'Français' },
  { code: 'de', nativeName: 'Deutsch' },
  { code: 'it', nativeName: 'Italiano' },
  { code: 'ja', nativeName: '日本語' },
  { code: 'ko', nativeName: '한국어' },
  { code: 'zh', nativeName: '中文' },
];

const SUPPORTED_CODE_SET = new Set<string>(SUPPORTED_LANGUAGES.map((l) => l.code));
const LANGUAGE_STORAGE_KEY = 'gtc_language_v1';

export function isSupportedLanguage(code: string | null | undefined): code is LanguageCode {
  return Boolean(code && SUPPORTED_CODE_SET.has(code.toLowerCase()));
}

function matchLocaleToLanguage(locale: string): LanguageCode | null {
  const base = locale.trim().toLowerCase().split(/[-_]/)[0];
  return isSupportedLanguage(base) ? base : null;
}

export function resolveInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLanguage(saved)) {
      return saved;
    }
  } catch {
    return 'en';
  }

  const candidates =
    typeof navigator !== 'undefined'
      ? [...(navigator.languages ?? []), navigator.language].filter(Boolean)
      : [];

  for (const locale of candidates) {
    const matched = matchLocaleToLanguage(locale);
    if (matched) {
      return matched;
    }
  }

  return 'en';
}

export function persistLanguagePreference(code: LanguageCode): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  } catch {
    return;
  }
}
