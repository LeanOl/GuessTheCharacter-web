import { apiRequest } from './httpClient';
import type {
  AskQuestionResult,
  CategorySummary,
  CharacterSummary,
  GameSession,
  GiveUpResult,
  SkipGuessResult,
  SubmitGuessResult,
} from '../types/api';

export function fetchCharacterRoster(): Promise<CharacterSummary[]> {
  return apiRequest<CharacterSummary[]>('/api/game/characters', { method: 'GET' });
}

export function fetchMediaCategories(): Promise<CategorySummary[]> {
  return apiRequest<CategorySummary[]>('/api/game/categories', { method: 'GET' });
}

export function fetchActiveSessions(): Promise<GameSession[]> {
  return apiRequest<GameSession[]>('/api/game/sessions', { method: 'GET' });
}

export function startNewGameSession(categories?: string[]): Promise<GameSession> {
  return apiRequest<GameSession>('/api/game/sessions', {
    method: 'POST',
    body: categories ? { categories } : {},
  });
}

export function fetchGameSession(sessionId: string): Promise<GameSession> {
  return apiRequest<GameSession>(`/api/game/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'GET',
  });
}

export function askSessionQuestion(
  sessionId: string,
  question: string,
  language: string,
): Promise<AskQuestionResult> {
  return apiRequest<AskQuestionResult>(
    `/api/game/sessions/${encodeURIComponent(sessionId)}/questions`,
    {
      method: 'POST',
      body: { question, language },
    },
  );
}

export function submitSessionGuess(
  sessionId: string,
  characterName: string,
  characterId?: string,
): Promise<SubmitGuessResult> {
  return apiRequest<SubmitGuessResult>(
    `/api/game/sessions/${encodeURIComponent(sessionId)}/guesses`,
    {
      method: 'POST',
      body: characterId ? { characterName, characterId } : { characterName },
    },
  );
}

export function skipSessionGuess(sessionId: string): Promise<SkipGuessResult> {
  return apiRequest<SkipGuessResult>(
    `/api/game/sessions/${encodeURIComponent(sessionId)}/skip-guess`,
    {
      method: 'POST',
      body: {},
    },
  );
}

export function giveUpSession(sessionId: string): Promise<GiveUpResult> {
  return apiRequest<GiveUpResult>(
    `/api/game/sessions/${encodeURIComponent(sessionId)}/give-up`,
    {
      method: 'POST',
      body: {},
    },
  );
}
