import { useMemo } from 'react';
import type { CharacterSummary } from '../types/api';

function normalizeTerm(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export interface AutocompleteResult {
  suggestions: CharacterSummary[];
  inlineCompletion: string | null;
  exactMatch: CharacterSummary | null;
}

export function useCharacterAutocomplete(
  roster: CharacterSummary[],
  query: string,
): AutocompleteResult {
  return useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return {
        suggestions: roster.slice(0, 6),
        inlineCompletion: null,
        exactMatch: null,
      };
    }

    const normalized = normalizeTerm(trimmed);

    const exactMatch =
      roster.find(
        (character) =>
          normalizeTerm(character.name) === normalized ||
          character.aliases.some((alias) => normalizeTerm(alias) === normalized),
      ) ?? null;

    const prefixMatches: CharacterSummary[] = [];
    const containsMatches: CharacterSummary[] = [];

    for (const character of roster) {
      const nameLower = character.name.toLowerCase();
      const aliasPrefix = character.aliases.some((a) => a.toLowerCase().startsWith(normalized));
      const aliasContains = character.aliases.some((a) => a.toLowerCase().includes(normalized));

      if (nameLower.startsWith(normalized) || aliasPrefix) {
        prefixMatches.push(character);
      } else if (nameLower.includes(normalized) || aliasContains) {
        containsMatches.push(character);
      }
    }

    const suggestions = [...prefixMatches, ...containsMatches].slice(0, 7);
    const topMatch = prefixMatches[0] ?? suggestions[0] ?? null;
    const inlineCompletion =
      topMatch && topMatch.name.toLowerCase().startsWith(trimmed.toLowerCase())
        ? topMatch.name
        : topMatch?.name ?? null;

    return {
      suggestions,
      inlineCompletion,
      exactMatch,
    };
  }, [roster, query]);
}
