import { useEffect, useState } from 'react';
import { HelpCircle, Play, RotateCcw, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchActiveSessions } from '../api/gameApi';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { GameSession } from '../types/api';

export function HomePage() {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeSessions, setActiveSessions] = useState<GameSession[]>([]);

  useEffect(() => {
    if (!user || user.isGuest) {
      setActiveSessions([]);
      return;
    }

    let cancelled = false;
    void fetchActiveSessions()
      .then((sessions) => {
        if (!cancelled) {
          setActiveSessions(sessions);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setActiveSessions([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const handlePlayClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    navigate('/play', { state: { startFresh: true } });
  };

  const handleResumeClick = (sessionId: string) => {
    navigate(`/play?session=${encodeURIComponent(sessionId)}`);
  };

  const latestActiveSession = activeSessions[0] ?? null;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl flex-col items-center justify-center px-4 py-14 text-center sm:px-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
        <Sparkles className="h-3.5 w-3.5" />
        <span>{t.homePill}</span>
      </div>

      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
        {t.homeTitlePrefix}{' '}
        <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
          {t.homeTitleAccent}
        </span>
      </h1>

      <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
        {t.homeSubtitle}
      </p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
        <button
          type="button"
          disabled={isLoading}
          onClick={handlePlayClick}
          className="inline-flex items-center gap-2.5 rounded-2xl bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 hover:shadow-indigo-500/35 disabled:opacity-50"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>{t.playButton}</span>
        </button>

        {latestActiveSession && (
          <button
            type="button"
            onClick={() => handleResumeClick(latestActiveSession.sessionId)}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/90 px-6 py-4 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-4 w-4 text-emerald-400" />
            <span>
              {t.resumeGame(latestActiveSession.questionCount, latestActiveSession.guessCount)}
            </span>
          </button>
        )}
      </div>

      <section className="mt-16 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
          <HelpCircle className="h-5 w-5 text-indigo-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">{t.rule1Title}</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t.rule1Body}</p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
          <Terminal className="h-5 w-5 text-violet-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">{t.rule2Title}</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t.rule2Body}</p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">{t.rule3Title}</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t.rule3Body}</p>
        </div>
      </section>
    </main>
  );
}
