import { useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, Mail, Users } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { requestOtpCode } from '../api/authApi';
import { ApiError } from '../api/httpClient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function LoginPage() {
  const { user, completeOtpLogin, continueAsGuest } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [remainSignedIn, setRemainSignedIn] = useState(true);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  if (user) {
    return <Navigate to="/play" replace />;
  }

  const handleRequestOtp = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setIsBusy(true);

    try {
      const response = await requestOtpCode(email.trim());
      setInfoMessage(response.message);
      setStep('code');
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : t.loginSendError);
    } finally {
      setIsBusy(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsBusy(true);

    try {
      await completeOtpLogin(email.trim(), code.trim(), remainSignedIn);
      navigate('/play', { replace: true });
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : t.loginVerifyError);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGuestPlay = async () => {
    setErrorMessage(null);
    setIsBusy(true);
    try {
      await continueAsGuest();
      navigate('/play', { replace: true });
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : t.loginGuestError);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
            {step === 'email' ? <Mail className="h-6 w-6" /> : <KeyRound className="h-6 w-6" />}
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
            {step === 'email' ? t.loginEmailTitle : t.loginCodeTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {step === 'email' ? t.loginEmailSubtitle : t.loginCodeSubtitle(email.trim())}
          </p>
        </div>

        {step === 'email' ? (
          <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-300">
                {t.emailLabel}
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-3 text-sm text-white placeholder-slate-500 outline-none ring-indigo-500/40 transition focus:border-indigo-500 focus:ring-2"
              />
            </div>

            {errorMessage && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy || !email.trim()}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBusy ? t.sendingCode : t.sendCodeButton}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            {infoMessage && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                {infoMessage}
              </div>
            )}

            <div>
              <label htmlFor="login-otp" className="block text-xs font-medium text-slate-300">
                {t.codeLabel}
              </label>
              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                autoFocus
                placeholder="000000"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-3 text-center font-mono text-xl tracking-[0.4em] text-white placeholder-slate-600 outline-none ring-indigo-500/40 transition focus:border-indigo-500 focus:ring-2"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={remainSignedIn}
                onChange={(e) => setRemainSignedIn(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-indigo-500 focus:ring-indigo-500"
              />
              <span>{t.remainSignedIn}</span>
            </label>

            {errorMessage && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy || code.length !== 6}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBusy ? t.verifying : t.verifyAndPlay}
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                setStep('email');
                setCode('');
                setErrorMessage(null);
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.useDifferentEmail}</span>
            </button>
          </form>
        )}

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-800" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {t.orDivider}
          </span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={handleGuestPlay}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-amber-500/40 hover:bg-slate-800/80 hover:text-white disabled:opacity-50"
        >
          <Users className="h-4 w-4 text-amber-400" />
          <span>{t.playAsGuest}</span>
        </button>

        <p className="mt-2.5 text-center text-[11px] leading-relaxed text-slate-500">
          {t.guestNotice}
        </p>
      </div>
    </main>
  );
}
