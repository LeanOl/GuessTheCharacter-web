import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchCurrentUser,
  logoutSession,
  refreshAuthSession,
  signInAsGuest,
  updateUsername,
  verifyOtpCode,
} from '../api/authApi';
import type { AuthenticatedUser } from '../types/api';

const TOKEN_REFRESH_INTERVAL_MS = 12 * 60 * 1000;

interface AuthContextValue {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  completeOtpLogin: (email: string, code: string, remainSignedIn: boolean) => Promise<AuthenticatedUser>;
  continueAsGuest: () => Promise<AuthenticatedUser>;
  saveUsername: (username: string) => Promise<AuthenticatedUser>;
  reloadUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const reloadUser = useCallback(async () => {
    try {
      const result = await fetchCurrentUser();
      setUser(result.user);
    } catch {
      try {
        const refreshed = await refreshAuthSession();
        setUser(refreshed.user);
      } catch {
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await reloadUser();
      if (active) {
        setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [reloadUser]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const timer = window.setInterval(() => {
      void refreshAuthSession()
        .then((refreshed) => setUser(refreshed.user))
        .catch(() => setUser(null));
    }, TOKEN_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [user]);

  const completeOtpLogin = useCallback(
    async (email: string, code: string, remainSignedIn: boolean) => {
      const payload = await verifyOtpCode(email, code, remainSignedIn);
      setUser(payload.user);
      return payload.user;
    },
    [],
  );

  const continueAsGuest = useCallback(async () => {
    const payload = await signInAsGuest();
    setUser(payload.user);
    return payload.user;
  }, []);

  const saveUsername = useCallback(async (username: string) => {
    const updated = await updateUsername(username);
    setUser(updated);
    return updated;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logoutSession();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      completeOtpLogin,
      continueAsGuest,
      saveUsername,
      reloadUser,
      signOut,
    }),
    [user, isLoading, completeOtpLogin, continueAsGuest, saveUsername, reloadUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
