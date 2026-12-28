import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Check, CornerDownLeft, FastForward } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCharacterAutocomplete } from '../hooks/useCharacterAutocomplete';
import type { CharacterSummary } from '../types/api';

interface GuessComposerProps {
  roster: CharacterSummary[];
  disabled: boolean;
  onSubmitGuess: (characterName: string) => Promise<void>;
  onSkipGuess: () => Promise<void>;
}

export function GuessComposer({
  roster,
  disabled,
  onSubmitGuess,
  onSkipGuess,
}: GuessComposerProps) {
  const { t, translateCategory } = useLanguage();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  const { suggestions, inlineCompletion, exactMatch } = useCharacterAutocomplete(roster, query);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const highlightedCharacter = suggestions[selectedIndex] ?? suggestions[0] ?? null;

  const ghostSuffix =
    query.length > 0 &&
    inlineCompletion &&
    inlineCompletion.toLowerCase().startsWith(query.toLowerCase())
      ? inlineCompletion.slice(query.length)
      : '';

  const applySuggestion = (character: CharacterSummary) => {
    setQuery(character.name);
    setValidationError(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Tab') {
      if (highlightedCharacter) {
        event.preventDefault();
        applySuggestion(highlightedCharacter);
      }
      return;
    }

    if (event.key === 'ArrowDown' && suggestions.length > 0) {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % suggestions.length);
      return;
    }

    if (event.key === 'ArrowUp' && suggestions.length > 0) {
      event.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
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

    if (!exactMatch) {
      setValidationError(t.guessInvalidError(trimmed));
      return;
    }

    setValidationError(null);
    setQuery('');
    await onSubmitGuess(exactMatch.name);
  };

  return (
    <div className="space-y-2.5">
      {suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {t.tabToComplete}
          </span>
          {suggestions.map((character, index) => {
            const isHighlighted = index === selectedIndex;
            return (
              <button
                key={character.id}
                type="button"
                disabled={disabled}
                onClick={() => applySuggestion(character)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  isHighlighted
                    ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>{character.name}</span>
                <span className="text-[10px] text-slate-400">
                  {translateCategory(character.category)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          {ghostSuffix && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre px-4 py-3 text-sm"
            >
              <span className="invisible">{query}</span>
              <span className="text-slate-500">{ghostSuffix}</span>
            </div>
          )}

          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (validationError) {
                setValidationError(null);
              }
            }}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            autoFocus
            autoComplete="off"
            placeholder={t.guessPlaceholder}
            className="w-full rounded-xl border border-violet-500/50 bg-slate-950/90 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none ring-violet-500/35 transition focus:border-violet-400 focus:ring-2 disabled:opacity-50"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={disabled || query.trim().length === 0}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            {exactMatch ? <Check className="h-4 w-4" /> : <CornerDownLeft className="h-4 w-4" />}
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
