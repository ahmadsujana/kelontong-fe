import { useState, useEffect } from 'react';
import { api, endpoints } from '@/lib/api';
import { User } from '@/types/api';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      if (typeof window === 'undefined') {
        setLoading(false);
        return;
      }
      
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await api.get(endpoints.auth.profile);
      setUser(response.data);
    } catch (error) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    console.log('Login attempt:', { username, endpoint: endpoints.auth.login });
    
    try {
      const response = await api.post(endpoints.auth.login, {
        username,
        password,
      });

      console.log('Login response:', response.data);

      if (response.data.token && typeof window !== 'undefined') {
        localStorage.setItem('token', response.data.token);
        setUser(response.data.user);
      }

      return response.data;
    } catch (error: any) {
      console.error('Login error:', {
        status: error.response?.status,
        data: error.response?.data,
        headers: error.response?.headers,
        config: error.config
      });
      throw error;
    }
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    setUser(null);
  };

  return {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
  };
}