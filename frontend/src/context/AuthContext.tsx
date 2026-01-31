/**
 * Authentication context providing login, logout, and user state management.
 */
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User, UserCreate, UserLogin } from '../types';
import * as api from '../api/client';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: UserLogin) => Promise<void>;
  register: (userData: UserCreate) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Check for existing token on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = api.getAuthToken();

      if (token) {
        try {
          const userData = await api.getCurrentUser();
          setUser(userData);
        } catch (err) {
          // Invalid or expired token
          api.clearAuthToken();
        }
      }

      setIsLoading(false);
    };

    initAuth();
  }, []);

  // Listen for unauthorized events
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      navigate('/login', { replace: true });
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [navigate]);

  const login = async (credentials: UserLogin) => {
    try {
      setError(null);
      const tokenData = await api.login(credentials);
      api.setAuthToken(tokenData.access_token);

      const userData = await api.getCurrentUser();
      setUser(userData);
      navigate('/', { replace: true });
    } catch (err) {
      const message = err instanceof api.APIError ? err.message : 'Login failed';
      setError(message);
      throw err;
    }
  };

  const register = async (userData: UserCreate) => {
    try {
      setError(null);
      const tokenData = await api.register(userData);
      api.setAuthToken(tokenData.access_token);

      const user = await api.getCurrentUser();
      setUser(user);
      navigate('/', { replace: true });
    } catch (err) {
      const message = err instanceof api.APIError ? err.message : 'Registration failed';
      setError(message);
      throw err;
    }
  };

  const logout = () => {
    api.clearAuthToken();
    setUser(null);
    navigate('/login', { replace: true });
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, error, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
