import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatar?: string;
  phone?: string;
  bio?: string;
  goals?: string[];
  savedCourses?: string[];
  learningStreak?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string) => Promise<void>; // we will generate standard passwords or register user
  googleLogin: (name: string, email: string, googleId: string, avatar?: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updatedData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize from local storage
  useEffect(() => {
    const savedToken = localStorage.getItem('edumaster_token');
    const savedUser = localStorage.getItem('edumaster_user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);

    // Session logouts handler
    const handleLogoutEvent = () => {
      logout();
    };

    window.addEventListener('auth_logout', handleLogoutEvent);
    return () => window.removeEventListener('auth_logout', handleLogoutEvent);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/login', { email, password });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('edumaster_token', data.token);
      localStorage.setItem('edumaster_user', JSON.stringify(data.user));
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string) => {
    setLoading(true);
    try {
      // Create account with a default password for simplicity, backend will hash it
      const data = await api.post('/auth/register', { name, email, password: 'password123' });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('edumaster_token', data.token);
      localStorage.setItem('edumaster_user', JSON.stringify(data.user));
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (name: string, email: string, googleId: string, avatar?: string) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/google', { name, email, googleId, avatar });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('edumaster_token', data.token);
      localStorage.setItem('edumaster_user', JSON.stringify(data.user));
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('edumaster_token');
    localStorage.removeItem('edumaster_user');
  };

  const updateProfile = async (updatedData: Partial<User>) => {
    try {
      const data = await api.put('/user/profile', updatedData);
      setUser(data.user);
      localStorage.setItem('edumaster_user', JSON.stringify(data.user));
    } catch (err: any) {
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        googleLogin,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
