import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/api';
import { LoginRequest, Usuario } from '@/lib/types';
import { useLocation } from 'wouter';

interface AuthContextType {
  user: Usuario | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Como não há endpoint específico /me, vamos assumir autenticado se tiver token
          // Em uma implementação real, decodificaríamos o JWT ou chamariamos um endpoint de perfil
          setIsAuthenticated(true);
          
          // Tentar recuperar dados do usuário se possível, ou decodificar do token
          // Por enquanto, vamos apenas marcar como autenticado
        } catch (error) {
          console.error('Erro ao verificar autenticação', error);
          localStorage.removeItem('token');
          setIsAuthenticated(false);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (data: LoginRequest) => {
    try {
      const response = await api.post('/auth/login', {
        email: data.email,
        password: data.password || data.senha
      });
      
      const { token } = response.data;
      localStorage.setItem('token', token);
      setIsAuthenticated(true);
      
      // Redirecionar para dashboard
      setLocation('/dashboard');
    } catch (error) {
      console.error('Erro no login', error);
      throw error;
    }
  };

  const register = async (data: any) => {
    try {
      await api.post('/auth/register', data);
      // Após registro, fazer login automático ou redirecionar para login
      await login({ email: data.email, password: data.senha });
    } catch (error) {
      console.error('Erro no registro', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    setLocation('/login');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
