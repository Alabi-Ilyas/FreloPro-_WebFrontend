'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'freelancer' | 'client';
  businessName?: string;
  isActive: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  // Temporary storage for multi-step signup
  signupData: any;
  setSignupData: (data: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [signupData, setSignupData] = useState<any>({});
  const router = useRouter();

  // Load user on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setIsLoading(false);
        router.push('/auth');
        return;
      }

      try {
        const response = await api.get<{ success: boolean; user: User }>('/auth/me');
        if (response.success) {
          setUser(response.user);
        }
      } catch (error: any) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        router.push('/auth');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post<any>('/auth/login', { email, password });
      if (response.success) {
        localStorage.setItem('access_token', response.accessToken);
        localStorage.setItem('refresh_token', response.refreshToken);
        setUser(response.user);
        setSignupData({}); // Clear temporary signup state
        
        // Redirect based on role
        if (response.user.role === 'freelancer') {
          router.push('/dashboard/freelancer');
        } else {
          router.push('/dashboard/client');
        }
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (finalData: any) => {
    setIsLoading(true);
    try {
      const response = await api.post<any>('/auth/register', finalData);
      if (response.success) {
        localStorage.setItem('access_token', response.accessToken);
        localStorage.setItem('refresh_token', response.refreshToken);
        setUser(response.user);
        setSignupData({}); // Clear temporary signup state
        
        // Redirect based on role
        if (response.user.role === 'freelancer') {
          router.push('/dashboard/freelancer');
        } else {
          router.push('/auth/connect'); // Step 4 for Clients
        }
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    router.push('/auth');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      isAuthenticated: !!user, 
      login, 
      register, 
      logout,
      signupData,
      setSignupData
    }}>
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
