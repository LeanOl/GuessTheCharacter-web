import { LogOut, Sparkles, UserCheck, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

export function TopNavigationBar() {
  const { user, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-100 transition-colors hover:text-indigo-300"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/40">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="truncate text-base font-semibold tracking-tight">{t.brandTitle}</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector />

          {user ? (
            <>
              <div
                className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 sm:flex"
                title={user.isGuest ? t.guestTooltip : user.email ?? undefined}
              >
                {user.isGuest ? (
                  <Users className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                )}
                <span>{user.username}</span>
                {user.isGuest && (
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">
                    {t.guestBadge}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.signOut}</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
            >
              {t.signIn}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
