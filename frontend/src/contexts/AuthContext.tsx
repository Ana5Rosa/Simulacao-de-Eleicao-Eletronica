import React, { createContext, useContext, useState } from 'react';
import api from '../services/api';

export type PerfilUsuario = 'ChefeSecao' | 'Eleitor' | 'Candidato';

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

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(() => {
    const salvo = localStorage.getItem('@eleicao:usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const login = async (email: string, senha: string): Promise<UsuarioLogado> => {
    const { data } = await api.post('/auth/login', { email, senha });
    localStorage.setItem('@eleicao:token', data.token);
    localStorage.setItem('@eleicao:usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  const logout = () => {
    localStorage.removeItem('@eleicao:token');
    localStorage.removeItem('@eleicao:usuario');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);