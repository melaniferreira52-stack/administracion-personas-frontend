import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, clearToken, getToken, onUnauthorized, setToken } from './api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

function expiracion(token) {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(b64)).exp * 1000;
  } catch {
    return 0;
  }
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => {
    const t = getToken();
    if (t && expiracion(t) > Date.now()) return t;
    clearToken();
    return null;
  });
  const [cuenta, setCuenta] = useState(null);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    setCuenta(null);
  }, []);

  const login = useCallback((t) => {
    setToken(t);
    setTokenState(t);
  }, []);

  useEffect(() => { onUnauthorized(logout); }, [logout]);

  useEffect(() => {
    if (!token) return undefined;
    const restante = Math.min(Math.max(expiracion(token) - Date.now(), 0), 2 ** 31 - 1);
    const timer = setTimeout(logout, restante);
    let vivo = true;
    authApi.perfil().then((c) => vivo && setCuenta(c)).catch(() => {});
    return () => { vivo = false; clearTimeout(timer); };
  }, [token, logout]);

  const value = useMemo(() => ({ token, cuenta, login, logout }), [token, cuenta, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
