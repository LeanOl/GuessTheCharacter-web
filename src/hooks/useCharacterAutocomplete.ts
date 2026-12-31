import { useMemo } from 'react';
import type { CharacterSummary } from '../types/api';

const MAX_TAB_MATCHES = 50;

interface IndexedCharacter {
  character: CharacterSummary;
  displayLabel: string;
  displayLower: string;
  nameLower: string;
  franchiseLower: string;
  aliasesLower: string[];
}

function normalizeTerm(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function formatCharacterLabel(character: CharacterSummary): string {
  const media = character.franchise.trim();
  return media ? `${character.name} (${media})` : character.name;
}

export interface AutocompleteResult {
  matches: CharacterSummary[];
  exactMatch: CharacterSummary | null;
}

export function useCharacterAutocomplete(
  roster: CharacterSummary[],
  query: string,
): AutocompleteResult {
  const indexed = useMemo<IndexedCharacter[]>(() => {
    return roster.map((character) => {
      const displayLabel = formatCharacterLabel(character);
      return {
        character,
        displayLabel,
        displayLower: normalizeTerm(displayLabel),
        nameLower: normalizeTerm(character.name),
        franchiseLower: normalizeTerm(character.franchise),
        aliasesLower: character.aliases.map(normalizeTerm),
      };
    });
  }, [roster]);

  return useMemo(() => {
    const normalized = normalizeTerm(query);
    if (!normalized) {
      return {
        matches: [],
        exactMatch: null,
      };
    }

    let exactDisplayMatch: CharacterSummary | null = null;
    let exactNameMatch: CharacterSummary | null = null;

    const exactBucket: CharacterSummary[] = [];
    const namePrefixBucket: CharacterSummary[] = [];
    const aliasPrefixBucket: CharacterSummary[] = [];
    const franchisePrefixBucket: CharacterSummary[] = [];
    const nameContainsBucket: CharacterSummary[] = [];
    const franchiseContainsBucket: CharacterSummary[] = [];

    for (const item of indexed) {
      const isExactDisplay = item.displayLower === normalized;
      const isExactName = item.nameLower === normalized;
      const isExactAlias = item.aliasesLower.includes(normalized);

      if (isExactDisplay) {
        exactDisplayMatch ??= item.character;
        exactBucket.push(item.character);
        continue;
      }

      if (isExactName || isExactAlias) {
        exactNameMatch ??= item.character;
        exactBucket.push(item.character);
        continue;
      }

      if (item.nameLower.startsWith(normalized) || item.displayLower.startsWith(normalized)) {
        if (namePrefixBucket.length < MAX_TAB_MATCHES) {
          namePrefixBucket.push(item.character);
        }
        continue;
      }

      if (item.aliasesLower.some((alias) => alias.startsWith(normalized))) {
        if (aliasPrefixBucket.length < MAX_TAB_MATCHES) {
          aliasPrefixBucket.push(item.character);
        }
        continue;
      }

      if (item.franchiseLower.startsWith(normalized)) {
        if (franchisePrefixBucket.length < MAX_TAB_MATCHES) {
          franchisePrefixBucket.push(item.character);
        }
        continue;
      }

      if (
        item.nameLower.includes(normalized) ||
        item.displayLower.includes(normalized) ||
        item.aliasesLower.some((alias) => alias.includes(normalized))
      ) {
        if (nameContainsBucket.length < MAX_TAB_MATCHES) {
          nameContainsBucket.push(item.character);
        }
        continue;
      }

      if (item.franchiseLower.includes(normalized)) {
        if (franchiseContainsBucket.length < MAX_TAB_MATCHES) {
          franchiseContainsBucket.push(item.character);
        }
      }
    }

    const matches = [
      ...exactBucket,
      ...namePrefixBucket,
      ...aliasPrefixBucket,
      ...franchisePrefixBucket,
      ...nameContainsBucket,
      ...franchiseContainsBucket,
    ].slice(0, MAX_TAB_MATCHES);

    return {
      matches,
      exactMatch: exactDisplayMatch ?? exactNameMatch,
    };
  }, [indexed, query]);
}
