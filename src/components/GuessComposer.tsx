import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Check, CornerDownLeft, FastForward } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatCharacterLabel, useCharacterAutocomplete } from '../hooks/useCharacterAutocomplete';
import type { CharacterSummary } from '../types/api';

interface GuessComposerProps {
  roster: CharacterSummary[];
  disabled: boolean;
  onSubmitGuess: (character: CharacterSummary) => Promise<void>;
  onSkipGuess: () => Promise<void>;
}

export function GuessComposer({
  roster,
  disabled,
  onSubmitGuess,
  onSkipGuess,
}: GuessComposerProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [cycleAnchorQuery, setCycleAnchorQuery] = useState<string | null>(null);
  const [cycleIndex, setCycleIndex] = useState(0);
  const [lockedCharacter, setLockedCharacter] = useState<CharacterSummary | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const searchTerm = cycleAnchorQuery ?? query;
  const { matches, exactMatch } = useCharacterAutocomplete(roster, searchTerm);

  const activeMatch = matches[cycleIndex] ?? matches[0] ?? null;
  const resolvedExactMatch =
    lockedCharacter && formatCharacterLabel(lockedCharacter).toLowerCase() === query.trim().toLowerCase()
      ? lockedCharacter
      : exactMatch;

  const isCycling = cycleAnchorQuery !== null && matches.length > 0;
  const topLabel = activeMatch ? formatCharacterLabel(activeMatch) : null;

  const showPrefixGhost =
    !isCycling &&
    query.length > 0 &&
    topLabel !== null &&
    topLabel.toLowerCase().startsWith(query.toLowerCase());

  const ghostSuffix = showPrefixGhost && topLabel ? topLabel.slice(query.length) : '';

  const showMediaOrAliasPreview =
    !isCycling && query.trim().length > 0 && topLabel !== null && !showPrefixGhost;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Tab') {
      if (matches.length === 0) {
        return;
      }

      event.preventDefault();
      setValidationError(null);

      if (cycleAnchorQuery === null) {
        const first = matches[0];
        setCycleAnchorQuery(query);
        setCycleIndex(0);
        setLockedCharacter(first);
        setQuery(formatCharacterLabel(first));
        return;
      }

      const direction = event.shiftKey ? -1 : 1;
      const nextIndex = (cycleIndex + direction + matches.length) % matches.length;
      const nextMatch = matches[nextIndex];
      setCycleIndex(nextIndex);
      setLockedCharacter(nextMatch);
      setQuery(formatCharacterLabel(nextMatch));
      return;
    }

    if (event.key === 'Escape' && cycleAnchorQuery !== null) {
      event.preventDefault();
      setQuery(cycleAnchorQuery);
      setCycleAnchorQuery(null);
      setCycleIndex(0);
      setLockedCharacter(null);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (disabled) {
      return;
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setValidationError(t.guessEmptyError);
      return;
    }

    if (!resolvedExactMatch) {
      setValidationError(t.guessInvalidError(trimmed));
      return;
    }

    setValidationError(null);
    setQuery('');
    setCycleAnchorQuery(null);
    setCycleIndex(0);
    setLockedCharacter(null);
    await onSubmitGuess(resolvedExactMatch);
  };

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          {(ghostSuffix || showMediaOrAliasPreview) && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre pl-4 pr-20 py-3 text-sm"
            >
              <span className="invisible">{query}</span>
              {ghostSuffix ? (
                <span className="text-slate-500">{ghostSuffix}</span>
              ) : (
                <span className="truncate pl-2 text-slate-500">→ {topLabel}</span>
              )}
            </div>
          )}

          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCycleAnchorQuery(null);
              setCycleIndex(0);
              setLockedCharacter(null);
              if (validationError) {
                setValidationError(null);
              }
            }}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            autoFocus
            autoComplete="off"
            placeholder={t.guessPlaceholder}
            className="w-full rounded-xl border border-violet-500/50 bg-slate-950/90 py-3 pl-4 pr-20 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/35 transition focus:border-violet-400 focus:ring-2 disabled:opacity-50"
          />

          {matches.length > 0 && query.trim().length > 0 && (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-slate-700/80 bg-slate-900/95 px-1.5 py-0.5 text-[11px] font-medium text-slate-400">
              {isCycling ? `${cycleIndex + 1}/${matches.length}` : `Tab · ${matches.length}`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={disabled || query.trim().length === 0}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            {resolvedExactMatch ? (
              <Check className="h-4 w-4" />
            ) : (
              <CornerDownLeft className="h-4 w-4" />
            )}
            <span>{t.guessButton}</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() => void onSkipGuess()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-3 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white disabled:opacity-40"
          >
            <FastForward className="h-4 w-4" />
            <span>{t.skipButton}</span>
          </button>
        </div>
      </form>

      {validationError ? (
        <p className="px-1 text-xs text-rose-400">{validationError}</p>
      ) : (
        <p className="px-1 text-xs text-slate-400">
          {t.phase2HintPrefix}{' '}
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-200">Tab</kbd>{' '}
          {t.phase2HintSuffix}
        </p>
      )}
    </div>
  );
}
