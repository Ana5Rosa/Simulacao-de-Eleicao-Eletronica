import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useAuth } from '../contexts/AuthContext';
import type { PerfilUsuario } from '../types/models';

import RotaProtegida from './RotaProtegida';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

const renderComRota = (rotaInicial: string, perfisPermitidos?: PerfilUsuario[]) =>
  render(
    <MemoryRouter initialEntries={[rotaInicial]}>
      <Routes>
        <Route path="/login" element={<div>Página de Login</div>} />
        <Route path="/chefe" element={<div>Painel Chefe</div>} />
        <Route path="/eleitor" element={<div>Painel Eleitor</div>} />
        <Route path="/candidato" element={<div>Painel Candidato</div>} />
        <Route
          path="/protegida"
          element={
            <RotaProtegida perfisPermitidos={perfisPermitidos}>
              <div>Conteúdo Protegido</div>
            </RotaProtegida>
          }
        />
      </Routes>
    </MemoryRouter>,
  );

describe('RotaProtegida', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('redireciona usuário não autenticado para /login', () => {
    mockedUseAuth.mockReturnValue({
      usuario: null,
      login: vi.fn(),
      logout: vi.fn(),
    });

    renderComRota('/protegida');
    expect(screen.getByText('Página de Login')).toBeInTheDocument();
  });

  test('redireciona usuário com perfil não autorizado para o painel do próprio perfil', () => {
    mockedUseAuth.mockReturnValue({
      usuario: {
        id: 'el-1',
        nome: 'Maria Eleitora',
        email: 'maria@eleitor.com',
        perfil: 'Eleitor',
      },
      login: vi.fn(),
      logout: vi.fn(),
    });

    renderComRota('/protegida', ['ChefeSecao']);
    expect(screen.getByText('Painel Eleitor')).toBeInTheDocument();
  });

  test('renderiza conteúdo quando usuário autenticado possui perfil permitido', () => {
    mockedUseAuth.mockReturnValue({
      usuario: {
        id: 'cand-1',
        nome: 'João Candidato',
        email: 'joao@candidato.com',
        perfil: 'Candidato',
      },
      login: vi.fn(),
      logout: vi.fn(),
    });

    renderComRota('/protegida', ['Candidato']);
    expect(screen.getByText('Conteúdo Protegido')).toBeInTheDocument();
  });
});
