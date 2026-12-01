import { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { DEMO_PERSONAS } from '../data/aktuInstitutions.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'edutrack_session';

function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);
  const [inspectInstitution, setInspectInstitution] = useState(null);

  const persistSession = (nextSession) => {
    setSession(nextSession);
    if (nextSession) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = async ({ institutionSlug, email, password }) => {
    const payload = { email, password };
    if (institutionSlug?.trim()) {
      payload.institutionSlug = institutionSlug.trim().toLowerCase();
    }
    const data = await apiRequest('/auth/login', { method: 'POST', body: payload });
    setInspectInstitution(null);
    persistSession({
      ...data,
      institutionSlug: payload.institutionSlug || null,
    });
    return data.user;
  };

  const switchDemoPersona = async (personaId) => {
    const persona = DEMO_PERSONAS.find((p) => p.id === personaId);
    if (!persona) {
      throw new Error('Unknown demo persona');
    }
    const user = await login({
      institutionSlug: persona.institutionSlug,
      email: persona.email,
      password: persona.password,
    });
    return { user, route: persona.route };
  };

  const logout = async () => {
    if (session?.refreshToken) {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: { refreshToken: session.refreshToken },
      }).catch(() => {});
    }
    setInspectInstitution(null);
    persistSession(null);
  };

  const value = useMemo(
    () => ({
      user: session?.user || null,
      accessToken: session?.accessToken || null,
      institutionSlug: session?.institutionSlug || null,
      inspectInstitution,
      setInspectInstitution,
      isAuthenticated: Boolean(session?.accessToken),
      login,
      switchDemoPersona,
      logout,
    }),
    [session, inspectInstitution]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
