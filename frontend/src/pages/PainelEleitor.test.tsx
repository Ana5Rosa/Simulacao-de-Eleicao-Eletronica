import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useAuth } from '../contexts/AuthContext';
import {
  consultarMeusStatusVotacao,
  listarCandidatos,
  listarEleicoes,
  registrarVoto,
} from '../services/eleicaoService';
import type { Candidato, Eleicao } from '../types/models';

import PainelEleitor from './PainelEleitor';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../services/eleicaoService', () => ({
  listarEleicoes: vi.fn(),
  listarCandidatos: vi.fn(),
  consultarMeusStatusVotacao: vi.fn(),
  registrarVoto: vi.fn(),
}));

const eleicaoAberta: Eleicao = {
  id: 'el-aberta',
  data: '2026-10-04',
  turno: '1º Turno',
  horarioAbertura: '08:00',
  horarioEncerramento: '17:00',
  status: 'ABERTA',
};

const candidatoEstadual: Candidato = {
  id: 'cand-1',
  nome: 'Carlos Silva',
  email: 'carlos@cand.com',
  numeroEleitoral: '10123',
  partido: 'Partido A',
  cargo: 'Deputado Estadual',
  eleicaoId: 'el-aberta',
};

describe('PainelEleitor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      usuario: {
        id: 'eleitor-1',
        nome: 'Rayanne Eleitora',
        email: 'ray@eleitor.com',
        perfil: 'Eleitor',
      },
      login: vi.fn(),
      logout: vi.fn(),
    });
  });

  test('exibe eleição aberta, candidatos do cargo e confirma voto via API', async () => {
    vi.mocked(listarEleicoes).mockResolvedValue([eleicaoAberta]);
    vi.mocked(listarCandidatos).mockResolvedValue([candidatoEstadual]);
    vi.mocked(consultarMeusStatusVotacao)
      .mockResolvedValueOnce({
        eleicaoId: 'el-aberta',
        cargosVotados: [],
      })
      .mockResolvedValueOnce({
        eleicaoId: 'el-aberta',
        cargosVotados: ['Deputado Estadual'],
      });
    vi.mocked(registrarVoto).mockResolvedValue({
      mensagem: 'Voto confirmado com sucesso!',
      cargo: 'Deputado Estadual',
    });

    render(
      <MemoryRouter>
        <PainelEleitor />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Olá, Rayanne')).toBeInTheDocument();
    expect(await screen.findByText('Carlos Silva')).toBeInTheDocument();
    expect(screen.getByText('Progresso nesta eleição: 0 de 1 cargo(s) votado(s)')).toBeInTheDocument();

    const botaoConfirmar = screen.getByRole('button', { name: 'Confirmar Voto' });
    expect(botaoConfirmar).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Carlos Silva/i }));
    expect(botaoConfirmar).toBeEnabled();

    fireEvent.click(botaoConfirmar);

    const botaoAlertConfirmar = await screen.findByRole('button', { name: 'Confirmar' });
    fireEvent.click(botaoAlertConfirmar);

    await waitFor(() => {
      expect(registrarVoto).toHaveBeenCalledWith('el-aberta', 'cand-1');
    });
    expect(await screen.findByText('Voto já registrado para Deputado Estadual')).toBeInTheDocument();
  });

  test('trata erro quando eleição é encerrada antes da confirmação do voto', async () => {
    vi.mocked(listarEleicoes)
      .mockResolvedValueOnce([eleicaoAberta])
      .mockResolvedValueOnce([{ ...eleicaoAberta, status: 'ENCERRADA' }]);
    vi.mocked(listarCandidatos).mockResolvedValue([candidatoEstadual]);
    vi.mocked(consultarMeusStatusVotacao).mockResolvedValue({
      eleicaoId: 'el-aberta',
      cargosVotados: [],
    });
    vi.mocked(registrarVoto).mockRejectedValue({
      response: {
        status: 400,
        data: { erro: 'Votação não permitida. A eleição está atualmente ENCERRADA.' },
      },
    });

    render(
      <MemoryRouter>
        <PainelEleitor />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Carlos Silva')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Carlos Silva/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Voto' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));

    await waitFor(() => {
      expect(registrarVoto).toHaveBeenCalledWith('el-aberta', 'cand-1');
    });
    expect(await screen.findByText('Nenhuma eleição aberta para votação')).toBeInTheDocument();
  });

  test('bloqueia nova votação quando o eleitor já votou no cargo', async () => {
    vi.mocked(listarEleicoes).mockResolvedValue([eleicaoAberta]);
    vi.mocked(listarCandidatos).mockResolvedValue([candidatoEstadual]);
    vi.mocked(consultarMeusStatusVotacao).mockResolvedValue({
      eleicaoId: 'el-aberta',
      cargosVotados: ['Deputado Estadual'],
    });

    render(
      <MemoryRouter>
        <PainelEleitor />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Voto já registrado para Deputado Estadual')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar Voto' })).not.toBeInTheDocument();
  });

  test('informa quando não há eleição aberta e exibe acesso ao resultado de eleição encerrada', async () => {
    vi.mocked(listarEleicoes).mockResolvedValue([
      {
        ...eleicaoAberta,
        id: 'el-encerrada',
        status: 'ENCERRADA',
      },
    ]);

    render(
      <MemoryRouter>
        <PainelEleitor />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Nenhuma eleição aberta para votação')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver resultado final/i })).toBeInTheDocument();
  });

  test('exibe erro amigável quando há falha de comunicação com a API', async () => {
    vi.mocked(listarEleicoes).mockRejectedValue(new Error('Network Error'));

    render(
      <MemoryRouter>
        <PainelEleitor />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Falha ao carregar dados')).toBeInTheDocument();
    expect(screen.getByText(/Não foi possível conectar ao servidor/i)).toBeInTheDocument();
  });

  test('seleciona automaticamente cargo com candidato e permite filtrar por busca', async () => {
    vi.mocked(listarEleicoes).mockResolvedValue([eleicaoAberta]);
    vi.mocked(listarCandidatos).mockResolvedValue([
      {
        ...candidatoEstadual,
        id: 'cand-pres',
        nome: 'Helena Presidente',
        numeroEleitoral: '99',
        cargo: 'Presidente da República',
      },
    ]);
    vi.mocked(consultarMeusStatusVotacao).mockResolvedValue({
      eleicaoId: 'el-aberta',
      cargosVotados: [],
    });

    render(
      <MemoryRouter>
        <PainelEleitor />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Helena Presidente')).toBeInTheDocument();

    const campoBusca = screen.getByLabelText('Buscar candidato');
    fireEvent.change(campoBusca, { target: { value: 'inexistente' } });

    expect(screen.getByText('Nenhum candidato encontrado')).toBeInTheDocument();
  });
});
