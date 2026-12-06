import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useAuth } from '../contexts/AuthContext';
import { listarCandidatos, listarEleicoes } from '../services/eleicaoService';
import type { Candidato, Eleicao } from '../types/models';

import PainelCandidato from './PainelCandidato';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../services/eleicaoService', () => ({
  listarEleicoes: vi.fn(),
  listarCandidatos: vi.fn(),
}));

describe('PainelCandidato', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      usuario: {
        id: 'cand-1',
        nome: 'João Souza',
        email: 'joao@candidato.com',
        perfil: 'Candidato',
      },
      login: vi.fn(),
      logout: vi.fn(),
    });
  });

  test('exibe os dados da candidatura vinculada e os botões de acompanhamento e resultado', async () => {
    const eleicoes: Eleicao[] = [
      {
        id: 'el-1',
        data: '2026-10-04',
        turno: '1º Turno',
        horarioAbertura: '08:00',
        horarioEncerramento: '17:00',
        status: 'ENCERRADA',
      },
    ];
    const candidatos: Candidato[] = [
      {
        id: 'cand-1',
        nome: 'João Souza',
        email: 'joao@candidato.com',
        numeroEleitoral: '13',
        partido: 'Partido Exemplo',
        cargo: 'Presidente da República',
        eleicaoId: 'el-1',
      },
    ];

    vi.mocked(listarEleicoes).mockResolvedValue(eleicoes);
    vi.mocked(listarCandidatos).mockResolvedValue(candidatos);

    render(
      <MemoryRouter>
        <PainelCandidato />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Olá, João')).toBeInTheDocument();
    expect(screen.getByText('Nº 13')).toBeInTheDocument();
    expect(screen.getByText('Partido Exemplo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Acompanhar meu cargo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver resultado final/i })).toBeInTheDocument();
  });

  test('exibe estado vazio quando não há candidatura associada ao usuário', async () => {
    vi.mocked(listarEleicoes).mockResolvedValue([]);
    vi.mocked(listarCandidatos).mockResolvedValue([]);

    render(
      <MemoryRouter>
        <PainelCandidato />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Nenhuma candidatura encontrada')).toBeInTheDocument();
  });
});
