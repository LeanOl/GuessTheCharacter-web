export type GamePhase = 'AwaitingQuestion' | 'AwaitingGuess' | 'Completed';

export type GameStatus = 'Active' | 'Won' | 'GivenUp';

export interface AuthenticatedUser {
  id: string;
  username: string;
  email: string | null;
  isGuest: boolean;
  requiresUsernameSetup: boolean;
  unfinishedSessionIds: string[];
}

export interface AuthSessionPayload {
  user: AuthenticatedUser;
  csrfToken: string;
  accessTokenExpiresAtUtc?: string;
}

export interface CharacterSummary {
  id: string;
  name: string;
  aliases: string[];
  franchise: string;
  category: string;
}

export interface CategorySummary {
  name: string;
  characterCount: number;
}

export interface GameSession {
  sessionId: string;
  phase: GamePhase;
  status: GameStatus;
  questionCount: number;
  guessCount: number;
  initialGreeting: string;
  revealedCharacterName: string | null;
  revealedCharacterFranchise: string | null;
  categories: string[];
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface AskQuestionResult {
  sessionId: string;
  question: string;
  answer: string;
  phase: GamePhase;
  questionCount: number;
}

export interface SubmitGuessResult {
  sessionId: string;
  guessedCharacterName: string;
  isCorrect: boolean;
  phase: GamePhase;
  status: GameStatus;
  guessCount: number;
  revealedCharacterName: string | null;
  revealedCharacterFranchise: string | null;
}

export interface SkipGuessResult {
  sessionId: string;
  phase: GamePhase;
}

export interface GiveUpResult {
  sessionId: string;
  phase: GamePhase;
  status: GameStatus;
  revealedCharacterName: string;
  revealedCharacterFranchise: string | null;
}

export type ChatMessageRole = 'oracle' | 'player' | 'system' | 'error';

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  kind?: 'greeting' | 'question' | 'answer' | 'guess' | 'victory' | 'give-up' | 'info';
  timestamp: string;
}
