import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flag, Loader2, PlusCircle, Sparkles } from 'lucide-react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  askSessionQuestion,
  fetchCharacterRoster,
  fetchGameSession,
  fetchMediaCategories,
  giveUpSession,
  skipSessionGuess,
  startNewGameSession,
  submitSessionGuess,
} from '../api/gameApi';
import { ApiError } from '../api/httpClient';
import { ChatMessageList } from '../components/ChatMessageList';
import { GuessComposer } from '../components/GuessComposer';
import { MatchSetupCard } from '../components/MatchSetupCard';
import { QuestionComposer } from '../components/QuestionComposer';
import { UsernameSetupModal } from '../components/UsernameSetupModal';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  loadLastActiveSessionId,
  loadSessionTranscript,
  saveLastActiveSessionId,
  saveSessionTranscript,
} from '../storage/transcriptStorage';
import { formatCharacterLabel } from '../hooks/useCharacterAutocomplete';
import type { CategorySummary, CharacterSummary, ChatMessage, GameSession } from '../types/api';

const PREFERRED_CATEGORIES_KEY = 'gtc_preferred_categories_v1';

function formatRevealedCharacter(
  name: string | null,
  franchise: string | null | undefined,
): string {
  const cleanName = name?.trim() ?? '';
  const cleanFranchise = franchise?.trim() ?? '';
  if (!cleanName) {
    return '';
  }

  return cleanFranchise ? `${cleanName} (${cleanFranchise})` : cleanName;
}

function createMessage(
  role: ChatMessage['role'],
  content: string,
  kind: ChatMessage['kind'] = 'info',
): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    role,
    content,
    kind,
    timestamp: new Date().toISOString(),
  };
}

function loadPreferredCategories(available: CategorySummary[]): string[] {
  const validNames = new Set(available.map((c) => c.name));
  try {
    const raw = localStorage.getItem(PREFERRED_CATEGORIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as string[];
      if (Array.isArray(parsed)) {
        const filtered = parsed.filter((name) => validNames.has(name));
        if (filtered.length > 0) {
          return filtered;
        }
      }
    }
  } catch {
    return available.map((c) => c.name);
  }

  return available.map((c) => c.name);
}

function savePreferredCategories(categories: string[]): void {
  try {
    localStorage.setItem(PREFERRED_CATEGORIES_KEY, JSON.stringify(categories));
  } catch {
    return;
  }
}

export function GamePage() {
  const { user, isLoading } = useAuth();
  const { language, t, translateCategory } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const startFreshFromNav = Boolean((location.state as { startFresh?: boolean } | null)?.startFresh);

  const [roster, setRoster] = useState<CharacterSummary[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showMatchSetup, setShowMatchSetup] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [session, setSession] = useState<GameSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [isOracleThinking, setIsOracleThinking] = useState(false);
  const initializedRef = useRef(false);

  const persistMessages = useCallback((sessionId: string, updated: ChatMessage[]) => {
    setMessages(updated);
    saveSessionTranscript(sessionId, updated);
  }, []);

  const appendMessages = useCallback((sessionId: string, additions: ChatMessage[]) => {
    setMessages((prev) => {
      const next = [...prev, ...additions];
      saveSessionTranscript(sessionId, next);
      return next;
    });
  }, []);

  const startConfiguredMatch = useCallback(async () => {
    if (selectedCategories.length === 0) {
      setSetupError(t.selectAtLeastOne);
      return;
    }

    setSetupError(null);
    setIsBusy(true);
    savePreferredCategories(selectedCategories);

    try {
      const created = await startNewGameSession(selectedCategories);
      const initialMessages = [createMessage('oracle', t.oracleGreeting, 'greeting')];
      setSession(created);
      setShowMatchSetup(false);
      persistMessages(created.sessionId, initialMessages);
      saveLastActiveSessionId(created.sessionId);
      setSearchParams({ session: created.sessionId }, { replace: true });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : t.genericStartError;
      setSetupError(message);
    } finally {
      setIsBusy(false);
    }
  }, [selectedCategories, persistMessages, setSearchParams, t]);

  const openMatchSetup = useCallback(() => {
    setSetupError(null);
    setSession(null);
    setMessages([]);
    setShowMatchSetup(true);
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  useEffect(() => {
    if (!user || initializedRef.current) {
      return;
    }

    initializedRef.current = true;

    const bootstrap = async () => {
      setIsInitializing(true);
      try {
        const [characters, availableCategories] = await Promise.all([
          fetchCharacterRoster(),
          fetchMediaCategories(),
        ]);
        setRoster(characters);
        setCategories(availableCategories);
        setSelectedCategories(loadPreferredCategories(availableCategories));

        const requestedSessionId =
          searchParams.get('session') ?? (!startFreshFromNav ? loadLastActiveSessionId() : null);

        if (requestedSessionId) {
          try {
            const existing = await fetchGameSession(requestedSessionId);
            if (existing.status === 'Active') {
              const storedTranscript = loadSessionTranscript(existing.sessionId);
              const restored =
                storedTranscript.length > 0
                  ? storedTranscript
                  : [createMessage('oracle', existing.initialGreeting, 'greeting')];
              setSession(existing);
              setShowMatchSetup(false);
              persistMessages(existing.sessionId, restored);
              saveLastActiveSessionId(existing.sessionId);
              setSearchParams({ session: existing.sessionId }, { replace: true });
              setIsInitializing(false);
              return;
            }
          } catch {
            saveLastActiveSessionId(null);
          }
        }

        setShowMatchSetup(true);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : t.genericInitError;
        setMessages([createMessage('error', message)]);
      } finally {
        setIsInitializing(false);
      }
    };

    void bootstrap();
  }, [user, searchParams, startFreshFromNav, persistMessages, setSearchParams, t.genericInitError]);

  const filteredRoster = useMemo(() => {
    if (!session || session.categories.length === 0) {
      return roster;
    }

    const allowed = new Set(session.categories.map((c) => c.toLowerCase()));
    return roster.filter((character) => allowed.has(character.category.toLowerCase()));
  }, [roster, session]);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleToggleCategory = (categoryName: string) => {
    setSetupError(null);
    setSelectedCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((item) => item !== categoryName)
        : [...prev, categoryName],
    );
  };

  const handleSelectAllCategories = () => {
    setSetupError(null);
    setSelectedCategories(categories.map((c) => c.name));
  };

  const handleClearAllCategories = () => {
    setSetupError(null);
    setSelectedCategories([]);
  };

  const handleAskQuestion = async (question: string) => {
    if (!session || isBusy) {
      return;
    }

    setIsBusy(true);
    setIsOracleThinking(true);
    appendMessages(session.sessionId, [createMessage('player', question, 'question')]);

    try {
      const result = await askSessionQuestion(session.sessionId, question, language);
      setSession((prev) =>
        prev
          ? {
              ...prev,
              phase: result.phase,
              questionCount: result.questionCount,
            }
          : prev,
      );
      appendMessages(session.sessionId, [createMessage('oracle', result.answer, 'answer')]);
    } catch (err) {
      const errorText = err instanceof ApiError ? err.message : t.genericOracleError;
      appendMessages(session.sessionId, [createMessage('error', errorText)]);
    } finally {
      setIsOracleThinking(false);
      setIsBusy(false);
    }
  };

  const handleSubmitGuess = async (character: CharacterSummary) => {
    if (!session || isBusy) {
      return;
    }

    const displayLabel = formatCharacterLabel(character);
    setIsBusy(true);
    appendMessages(session.sessionId, [createMessage('player', displayLabel, 'guess')]);

    try {
      const result = await submitSessionGuess(session.sessionId, character.name, character.id);
      setSession((prev) =>
        prev
          ? {
              ...prev,
              phase: result.phase,
              status: result.status,
              guessCount: result.guessCount,
              revealedCharacterName: result.revealedCharacterName,
              revealedCharacterFranchise: result.revealedCharacterFranchise,
            }
          : prev,
      );

      if (result.isCorrect) {
        saveLastActiveSessionId(null);
        const revealedLabel = formatRevealedCharacter(
          result.revealedCharacterName,
          result.revealedCharacterFranchise,
        );
        appendMessages(session.sessionId, [
          createMessage('system', t.victoryMessage(revealedLabel), 'victory'),
        ]);
      } else {
        appendMessages(session.sessionId, [
          createMessage('oracle', t.wrongGuessMessage(result.guessedCharacterName), 'info'),
        ]);
      }
    } catch (err) {
      const errorText = err instanceof ApiError ? err.message : t.genericGuessError;
      appendMessages(session.sessionId, [createMessage('error', errorText)]);
    } finally {
      setIsBusy(false);
    }
  };

  const handleSkipGuess = async () => {
    if (!session || isBusy) {
      return;
    }

    setIsBusy(true);
    try {
      const result = await skipSessionGuess(session.sessionId);
      setSession((prev) => (prev ? { ...prev, phase: result.phase } : prev));
      appendMessages(session.sessionId, [createMessage('system', t.skippedGuessMessage, 'info')]);
    } catch (err) {
      const errorText = err instanceof ApiError ? err.message : t.genericSkipError;
      appendMessages(session.sessionId, [createMessage('error', errorText)]);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGiveUp = async () => {
    if (!session || isBusy || session.status !== 'Active') {
      return;
    }

    setIsBusy(true);
    try {
      const result = await giveUpSession(session.sessionId);
      setSession((prev) =>
        prev
          ? {
              ...prev,
              phase: result.phase,
              status: result.status,
              revealedCharacterName: result.revealedCharacterName,
              revealedCharacterFranchise: result.revealedCharacterFranchise,
            }
          : prev,
      );
      saveLastActiveSessionId(null);
      const revealedLabel = formatRevealedCharacter(
        result.revealedCharacterName,
        result.revealedCharacterFranchise,
      );
      appendMessages(session.sessionId, [
        createMessage('system', t.giveUpMessage(revealedLabel), 'give-up'),
      ]);
    } catch (err) {
      const errorText = err instanceof ApiError ? err.message : t.genericGiveUpError;
      appendMessages(session.sessionId, [createMessage('error', errorText)]);
    } finally {
      setIsBusy(false);
    }
  };

  const isGameEnded = session !== null && session.status !== 'Active';

  return (
    <main className="mx-auto flex h-[calc(100vh-4rem)] max-w-4xl flex-col px-3 py-4 sm:px-6">
      <UsernameSetupModal />

      <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/75 shadow-2xl backdrop-blur-sm">
        {!showMatchSetup && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/60 px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  session?.status === 'Won'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : session?.status === 'GivenUp'
                      ? 'bg-amber-500/20 text-amber-300'
                      : session?.phase === 'AwaitingGuess'
                        ? 'bg-violet-500/20 text-violet-300'
                        : 'bg-indigo-500/20 text-indigo-300'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {session?.status === 'Won'
                  ? t.statusSolved
                  : session?.status === 'GivenUp'
                    ? t.statusRevealed
                    : session?.phase === 'AwaitingGuess'
                      ? t.statusGuessOrSkip
                      : t.statusAskQuestion}
              </span>

              {session && (
                <span className="text-xs text-slate-400">
                  {t.questionsLabel}:{' '}
                  <strong className="text-slate-200">{session.questionCount}</strong> ·{' '}
                  {t.guessesLabel}: <strong className="text-slate-200">{session.guessCount}</strong>
                </span>
              )}

              {session && session.categories.length > 0 && (
                <div className="hidden flex-wrap items-center gap-1 md:flex">
                  {session.categories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                    >
                      {translateCategory(cat)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {session && session.status === 'Active' && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleGiveUp()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-40"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{t.giveUp}</span>
                </button>
              )}

              <button
                type="button"
                disabled={isBusy || isInitializing}
                onClick={openMatchSetup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25 disabled:opacity-40"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>{t.newGame}</span>
              </button>
            </div>
          </div>
        )}

        {isInitializing ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
            <p className="text-sm">{t.loadingRoster}</p>
          </div>
        ) : showMatchSetup ? (
          <MatchSetupCard
            categories={categories}
            selectedCategories={selectedCategories}
            isStarting={isBusy}
            errorMessage={setupError}
            onToggleCategory={handleToggleCategory}
            onSelectAll={handleSelectAllCategories}
            onClearAll={handleClearAllCategories}
            onStartMatch={startConfiguredMatch}
          />
        ) : (
          <ChatMessageList messages={messages} isOracleThinking={isOracleThinking} />
        )}

        {!showMatchSetup && (
          <div className="border-t border-slate-800 bg-slate-950/70 p-4 sm:px-6">
            {isGameEnded ? (
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <div className="text-sm text-slate-200">
                  {t.secretCharacterLabel}{' '}
                  <strong className="text-base font-bold text-white">
                    {formatRevealedCharacter(
                      session.revealedCharacterName,
                      session.revealedCharacterFranchise,
                    )}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={openMatchSetup}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>{t.playAgain}</span>
                </button>
              </div>
            ) : session?.phase === 'AwaitingGuess' ? (
              <GuessComposer
                roster={filteredRoster}
                disabled={isBusy || isInitializing}
                onSubmitGuess={handleSubmitGuess}
                onSkipGuess={handleSkipGuess}
              />
            ) : (
              <QuestionComposer
                disabled={isBusy || isInitializing || !session}
                onSubmitQuestion={handleAskQuestion}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
