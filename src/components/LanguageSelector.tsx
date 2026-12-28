import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../i18n/languages';

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="relative flex items-center">
      <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
      <select
        aria-label={t.languageLabel}
        value={language}
        onChange={(event) => setLanguage(event.target.value as LanguageCode)}
        className="cursor-pointer appearance-none rounded-lg border border-slate-800 bg-slate-900/90 py-1.5 pl-8 pr-6 text-xs font-medium text-slate-200 outline-none transition hover:border-slate-700 hover:text-white focus:border-indigo-500"
      >
        {SUPPORTED_LANGUAGES.map((option) => (
          <option key={option.code} value={option.code} className="bg-slate-900 text-slate-100">
            {option.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}
