import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { loginUser, registerUser, fetchCurrentUser } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = window.localStorage.getItem('authToken');
    const storedUser = window.localStorage.getItem('authUser');
    if (storedToken) {
      setToken(storedToken);
    }
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // Corrupted data — clear it
        window.localStorage.removeItem('authToken');
        window.localStorage.removeItem('authUser');
      }
    }
    setLoading(false);
  }, []);

  const syncUser = useCallback(async () => {
    try {
      const response = await fetchCurrentUser();
      setUser(response.user);
      window.localStorage.setItem('authUser', JSON.stringify(response.user));
    } catch {
      // ignore — token may have expired
    }
  }, []);

  const handleLogin = async (credentials) => {
    const response = await loginUser(credentials);
    setToken(response.token);
    setUser(response.user);
    window.localStorage.setItem('authToken', response.token);
    window.localStorage.setItem('authUser', JSON.stringify(response.user));
  };

  const handleRegister = async (data) => {
    const response = await registerUser(data);
    setToken(response.token);
    setUser(response.user);
    window.localStorage.setItem('authToken', response.token);
    window.localStorage.setItem('authUser', JSON.stringify(response.user));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    window.localStorage.removeItem('authToken');
    window.localStorage.removeItem('authUser');
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      login: handleLogin,
      register: handleRegister,
      logout: handleLogout,
      syncUser,
      isAuthenticated: Boolean(token),
    }),
    [token, user, loading, syncUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
