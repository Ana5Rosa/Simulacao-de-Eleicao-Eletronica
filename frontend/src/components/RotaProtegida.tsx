import React from 'react';
import { Navigate } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';
import type { PerfilUsuario } from '../types/models';
import { obterRotaPorPerfil } from '../utils/eleicao';

interface RotaProtegidaProps {
  perfisPermitidos?: PerfilUsuario[];
  children: React.ReactElement;
}

const RotaProtegida: React.FC<RotaProtegidaProps> = ({ perfisPermitidos, children }) => {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (perfisPermitidos && !perfisPermitidos.includes(usuario.perfil)) {
    return <Navigate to={obterRotaPorPerfil(usuario.perfil)} replace />;
  }

  return children;
};

export default RotaProtegida;
