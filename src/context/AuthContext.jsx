// DEMO / STANDALONE auth — no backend required.
//
// The admin panel runs entirely on sample data so it can be deployed on its own
// and walked through without the Travellingo backend. "Login" just stores a demo
// staff user in localStorage; there are no network calls, tokens or MFA.
//
// To switch back to real backend auth later, restore the API-backed version of
// this file (login → /auth/login, /me, staff-role gate).
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const AuthContext = createContext(null);
const STORE_KEY = 'tg_admin_demo_user';

// Kept for API compatibility with Login.jsx (never thrown in demo mode).
export class NotStaffError extends Error {
  constructor() {
    super('This account does not have admin access.');
    this.name = 'NotStaffError';
  }
}

const readStored = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStored());
  const [loading] = useState(false); // nothing async to wait for

  // Keep tabs in sync if the demo session is cleared elsewhere.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORE_KEY) setUser(readStored());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Demo login: accept any email/password and sign in as a demo Owner so every
  // nav group is visible for the walkthrough.
  const login = useCallback(async (email) => {
    const name =
      (email || 'admin@travellingo.com').split('@')[0].replace(/[._-]+/g, ' ').trim() || 'Admin';
    const demo = {
      email: email || 'admin@travellingo.com',
      username: name,
      display_name: name.replace(/\b\w/g, (c) => c.toUpperCase()),
      role: 'owner',
    };
    localStorage.setItem(STORE_KEY, JSON.stringify(demo));
    setUser(demo);
    return { mfaRequired: false, user: demo };
  }, []);

  // Not used in demo mode, but kept so the login page import resolves.
  const verifyMfa = useCallback(async () => {
    const demo = readStored();
    return demo;
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem(STORE_KEY);
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    verifyMfa,
    logout,
    reload: () => setUser(readStored()),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
