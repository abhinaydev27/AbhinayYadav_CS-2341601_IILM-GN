import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fetchCurrentUser, loginUser, registerUser, googleLogin as googleLoginService } from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('qm_token'));
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = Boolean(token && user);

  // On mount, verify stored token and load user
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('qm_token');
      if (!storedToken) { setIsLoading(false); return; }
      try {
        const data = await fetchCurrentUser();
        setUser(data.user || data);
      } catch {
        localStorage.removeItem('qm_token');
        localStorage.removeItem('qm_user');
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    const { token: newToken, user: newUser } = data;
    localStorage.setItem('qm_token', newToken);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const register = useCallback(async (userData) => {
    const data = await registerUser(userData);
    const { token: newToken, user: newUser } = data;
    localStorage.setItem('qm_token', newToken);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const googleLogin = useCallback(async (googleToken) => {
    const data = await googleLoginService(googleToken);
    const { token: newToken, user: newUser } = data;
    localStorage.setItem('qm_token', newToken);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('qm_token');
    localStorage.removeItem('qm_user');
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => ({ ...prev, ...updates }));
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAuthenticated, login, register, logout, googleLogin, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
