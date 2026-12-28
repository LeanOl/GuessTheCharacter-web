import {
  BookOpen,
  Check,
  Film,
  Gamepad2,
  Play,
  SlidersHorizontal,
  Sparkles,
  Tv,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { CategorySummary } from '../types/api';

interface MatchSetupCardProps {
  categories: CategorySummary[];
  selectedCategories: string[];
  isStarting: boolean;
  errorMessage: string | null;
  onToggleCategory: (categoryName: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onStartMatch: () => Promise<void>;
}

function renderCategoryIcon(categoryName: string) {
  const lower = categoryName.toLowerCase();
  if (lower.includes('anime') || lower.includes('manga')) {
    return <Sparkles className="h-4 w-4" />;
  }
  if (lower.includes('game')) {
    return <Gamepad2 className="h-4 w-4" />;
  }
  if (lower.includes('movie')) {
    return <Film className="h-4 w-4" />;
  }
  if (lower.includes('comic')) {
    return <Zap className="h-4 w-4" />;
  }
  if (lower.includes('tv')) {
    return <Tv className="h-4 w-4" />;
  }
  return <BookOpen className="h-4 w-4" />;
}

export function MatchSetupCard({
  categories,
  selectedCategories,
  isStarting,
  errorMessage,
  onToggleCategory,
  onSelectAll,
  onClearAll,
  onStartMatch,
}: MatchSetupCardProps) {
  const { t, translateCategory } = useLanguage();
  const selectedSet = new Set(selectedCategories);
  const totalSelectedCharacters = categories
    .filter((c) => selectedSet.has(c.name))
    .reduce((sum, c) => sum + c.characterCount, 0);

  const canStart = selectedCategories.length > 0 && !isStarting;

  return (
    <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8 sm:px-8">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t.matchSetupBadge}</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {t.matchSetupTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">{t.matchSetupSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-300">
            {t.poolSummary(totalSelectedCharacters, selectedCategories.length, categories.length)}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isStarting}
              onClick={onSelectAll}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white disabled:opacity-50"
            >
              {t.selectAll}
            </button>
            <button
              type="button"
              disabled={isStarting}
              onClick={onClearAll}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-400 transition hover:border-slate-700 hover:text-slate-200 disabled:opacity-50"
            >
              {t.clearAll}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const isSelected = selectedSet.has(category.name);
            return (
              <button
                key={category.name}
                type="button"
                disabled={isStarting}
                onClick={() => onToggleCategory(category.name)}
                aria-pressed={isSelected}
                className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-indigo-500/60 bg-indigo-500/15 text-white shadow-sm shadow-indigo-500/10'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                      isSelected
                        ? 'bg-indigo-500/25 text-indigo-300'
                        : 'bg-slate-900 text-slate-500 group-hover:text-slate-300'
                    }`}
                  >
                    {renderCategoryIcon(category.name)}
                  </span>
                  <div>
                    <div className="text-sm font-semibold">{translateCategory(category.name)}</div>
                    <div className="text-xs text-slate-400">
                      {t.charactersCount(category.characterCount)}
                    </div>
                  </div>
                </div>

                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    isSelected
                      ? 'border-indigo-400 bg-indigo-500 text-white'
                      : 'border-slate-700 bg-slate-900'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-center text-xs text-rose-200">
            {errorMessage}
          </div>
        )}

        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            type="button"
            disabled={!canStart}
            onClick={() => void onStartMatch()}
            className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{isStarting ? t.startingMatch : t.startMatch}</span>
          </button>

          {selectedCategories.length === 0 && (
            <p className="text-xs text-amber-300">{t.selectAtLeastOne}</p>
          )}
        </div>
      </div>
    </div>
  );
}
