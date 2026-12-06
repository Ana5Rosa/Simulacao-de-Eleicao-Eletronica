import React, { createContext, useContext, useState } from 'react';

import api from '../services/api';
import type { PerfilUsuario } from '../types/models';

export type { PerfilUsuario };

export interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
}

interface AuthContextData {
  usuario: UsuarioLogado | null;
  login: (email: string, senha: string) => Promise<UsuarioLogado>;
  logout: () => void;
}

const CHAVE_TOKEN = '@eleicao:token';
const CHAVE_USUARIO = '@eleicao:usuario';

const lerUsuarioSalvo = (): UsuarioLogado | null => {
  const token = localStorage.getItem(CHAVE_TOKEN);
  const salvo = localStorage.getItem(CHAVE_USUARIO);
  if (!token || !salvo) return null;

  try {
    return JSON.parse(salvo) as UsuarioLogado;
  } catch {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    return null;
  }
};

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(lerUsuarioSalvo);

  const login = async (email: string, senha: string): Promise<UsuarioLogado> => {
    const { data } = await api.post<{ token: string; usuario: UsuarioLogado }>('/auth/login', {
      email,
      senha,
    });
    localStorage.setItem(CHAVE_TOKEN, data.token);
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  const logout = () => {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    setUsuario(null);
  };

  return <AuthContext.Provider value={{ usuario, login, logout }}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextData => useContext(AuthContext);
