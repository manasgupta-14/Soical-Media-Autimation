import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setSessionEndHandler } from '../services/api.js';
import * as auth from '../services/authService.js';
import { getSystem } from '../services/dashboardService.js';
import { browserTimezone } from '../utils/dates.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [system, setSystem] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const me = await auth.getMe();
      setSystem(await getSystem());
      setUser(me);
      setStatus('ready');
    } catch (problem) {
      setUser(null);
      setError(problem);
      setStatus(problem.status === 401 ? 'ready' : 'error');
    }
  }, []);

  useEffect(() => {
    setSessionEndHandler(() => setUser(null));
    load();
  }, [load]);

  const value = useMemo(
    () => ({
      user,
      system,
      status,
      error,
      reload: load,
      setUser,
      isDemo: system?.mode !== 'live',
      timezone: user?.preferences.timezone || browserTimezone(),
      async signIn(values) {
        const me = await auth.login(values);
        setSystem(await getSystem());
        setUser(me);
      },
      async signOut() {
        await auth.logout().catch(() => {});
        sessionStorage.removeItem('sf-selection');
        setUser(null);
      },
    }),
    [user, system, status, error, load]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
