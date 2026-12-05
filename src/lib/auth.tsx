import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { login as apiLogin, logoutRequest, type AuthUser } from "../api/auth";
import { setAuthToken } from "../api/client";

const KEY = "apl.session.v1";
interface Ctx { user: AuthUser | null; ready: boolean; login: (email: string, password: string, remember: boolean) => Promise<AuthUser>; logout: () => Promise<void> }
const AuthCtx = createContext<Ctx>({ user: null, ready: false, login: async () => { throw new Error("AuthProvider missing"); }, logout: async () => {} });

function read(): { token: string; user: AuthUser } | null {
  try { const raw = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const s = read();
    if (s) { setAuthToken(s.token); setUser(s.user); }
    setReady(true);
  }, []);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const s = await apiLogin(email, password);
    setAuthToken(s.token);
    localStorage.removeItem(KEY); sessionStorage.removeItem(KEY);
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(s));
    setUser(s.user);
    return s.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setAuthToken(null);
    localStorage.removeItem(KEY); sessionStorage.removeItem(KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
