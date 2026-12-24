import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { googleLogout } from '@react-oauth/google';
import api, { setCsrfToken } from '../api/axios';

const AuthContext = createContext();

function clearLegacyLocalTokens() {
  try {
    localStorage.removeItem('kens_auth_session');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('adminLoggedIn');
  } catch { /* silent */ }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  // Restore server-managed HttpOnly session on app startup
  const refreshSession = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      if (data?.success && data?.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    clearLegacyLocalTokens();
    // Ensure CSRF token exists (works same-origin and cross-origin), then restore session
    api.get('/auth/csrf')
      .then(({ data }) => {
        if (data?.csrfToken) setCsrfToken(data.csrfToken);
      })
      .catch(() => {})
      .finally(() => {
        refreshSession();
      });
  }, [refreshSession]);

  // Listen for global 401 expiry events from axios interceptor
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
    };
    window.addEventListener('kens:auth-expired', onExpired);
    return () => window.removeEventListener('kens:auth-expired', onExpired);
  }, []);

  // Cross-tab login/logout sync via BroadcastChannel (no tokens stored in web storage!)
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('kens_auth_channel');
    channel.onmessage = (event) => {
      if (event.data?.type === 'LOGOUT') {
        setUser(null);
      } else if (event.data?.type === 'LOGIN') {
        refreshSession();
      }
    };
    return () => channel.close();
  }, [refreshSession]);

  const broadcast = (type) => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('kens_auth_channel');
        channel.postMessage({ type });
        channel.close();
      }
    } catch { /* silent */ }
  };

  const loginWithGoogle = useCallback(async (credential) => {
    setLoading(true);
    try {
      if (!credential || typeof credential !== 'string') {
        return { success: false, message: 'Google did not return a valid credential.' };
      }

      const attempt = () => api.post('/auth/google', { credential });
      let res;
      try {
        res = await attempt();
      } catch (firstErr) {
        // Retry once if the server was asleep (Render free-tier cold start / network hiccup)
        if (!firstErr.response) {
          await new Promise((r) => setTimeout(r, 1500));
          res = await attempt();
        } else {
          throw firstErr;
        }
      }

      const { data } = res;
      if (data?.success && data?.user) {
        if (data.csrfToken) setCsrfToken(data.csrfToken);
        setUser(data.user);
        broadcast('LOGIN');
        return { success: true, user: data.user };
      }
      return { success: false, message: data?.message || 'Google sign-in failed.' };
    } catch (err) {
      if (!err.response) {
        return {
          success: false,
          message: 'Server is waking up or unreachable. Please wait a few seconds and try again.',
        };
      }
      return {
        success: false,
        message: err.response?.data?.message || 'Could not verify Google sign-in with the server. Please try again.',
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Restricted admin/staff legacy login (also sets HttpOnly session cookie server-side)
  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data?.success && data?.user) {
        if (data.csrfToken) setCsrfToken(data.csrfToken);
        setUser(data.user);
        broadcast('LOGIN');
        return { success: true, user: data.user };
      }
      return { success: false, message: 'Invalid credentials' };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Invalid credentials' };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async ({ name, phone }) => {
    const { data } = await api.put('/auth/profile', { name, phone });
    if (data?.success && data?.user) {
      setUser(data.user);
      return { success: true, user: data.user };
    }
    return { success: false };
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch { /* proceed with client clear */ }
    try {
      googleLogout();
    } catch { /* silent */ }
    clearLegacyLocalTokens();
    setUser(null);
    broadcast('LOGOUT');
  }, []);

  const deactivateAccount = useCallback(async () => {
    await api.delete('/auth/account');
    try {
      googleLogout();
    } catch { /* silent */ }
    clearLegacyLocalTokens();
    setUser(null);
    broadcast('LOGOUT');
  }, []);

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isSuperAdmin = user?.role === 'super_admin';
  const isLoggedIn = Boolean(user?.id);

  return (
    <AuthContext.Provider
      value={{
        user,
        token: null, // No tokens exposed to frontend JS / localStorage
        loading,
        authLoading,
        login,
        loginWithGoogle,
        updateProfile,
        deactivateAccount,
        logout,
        refreshSession,
        isAdmin,
        isSuperAdmin,
        isLoggedIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
