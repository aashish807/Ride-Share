import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(undefined);

function getStoredAuth() {
  if (typeof window === 'undefined') return { token: null, user: null };
  const token = localStorage.getItem('rc_token');
  const user = localStorage.getItem('rc_user');
  return {
    token,
    user: user ? JSON.parse(user) : null,
  };
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [{ token, user }, setAuthState] = useState(getStoredAuth);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    setIsInitializing(false);
  }, []);

  const setSession = (nextToken, nextUser) => {
    setAuthState({ token: nextToken, user: nextUser });
    if (typeof window !== 'undefined') {
      if (nextToken) {
        localStorage.setItem('rc_token', nextToken);
        localStorage.setItem('rc_user', JSON.stringify(nextUser));
      } else {
        localStorage.removeItem('rc_token');
        localStorage.removeItem('rc_user');
      }
    }
  };

  const login = ({ token: nextToken, user: nextUser }) => {
    setSession(nextToken, nextUser);
    navigate(`/${nextUser.role}`);
  };

  const logout = () => {
    setSession(null, null);
    navigate('/login');
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isInitializing,
      login,
      logout,
    }),
    [token, user, isInitializing],
  );

  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        logout();
      }
    } catch (error) {
      logout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
}

