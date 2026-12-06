import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useAuth } from '../contexts/AuthContext';
import { buscarEleicaoPorId, consultarAcompanhamento, consultarResultadoFinal } from '../services/eleicaoService';
import type { Eleicao } from '../types/models';

import Acompanhamento from './Acompanhamento';
import ResultadoFinal from './ResultadoFinal';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../services/eleicaoService', () => ({
  buscarEleicaoPorId: vi.fn(),
  consultarAcompanhamento: vi.fn(),
  consultarResultadoFinal: vi.fn(),
}));

const eleicaoBase: Eleicao = {
  id: 'el-1',
  data: '2026-10-04',
  turno: '1º Turno',
  horarioAbertura: '08:00',
  horarioEncerramento: '17:00',
  status: 'ABERTA',
};

describe('Acompanhamento e ResultadoFinal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      usuario: {
        id: 'user-1',
        nome: 'Ana',
        email: 'ana@teste.com',
        perfil: 'Eleitor',
      },
      login: vi.fn(),
      logout: vi.fn(),
    });
  });

  test('Acompanhamento exibe aviso de restrição para Candidato', async () => {
    vi.mocked(useAuth).mockReturnValue({
      usuario: {
        id: 'cand-1',
        nome: 'Pedro',
        email: 'pedro@cand.com',
        perfil: 'Candidato',
      },
      login: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(buscarEleicaoPorId).mockResolvedValue(eleicaoBase);
    vi.mocked(consultarAcompanhamento).mockResolvedValue({
      eleicaoId: 'el-1',
      situacao: 'ABERTA',
      restritoAoCargo: 'Governador',
      resultados: [
        {
          cargo: 'Governador',
          candidatos: [
            {
              candidatoId: 'cand-1',
              nome: 'Pedro',
              numeroEleitoral: '45',
              partido: 'P1',
              cargo: 'Governador',
              totalVotos: 7,
            },
          ],
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/acompanhamento/el-1']}>
        <Routes>
          <Route path="/acompanhamento/:eleicaoId" element={<Acompanhamento />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/Visualização restrita ao cargo da sua candidatura/i)).toBeInTheDocument();
    expect(screen.getByText('Pedro')).toBeInTheDocument();
    expect(screen.getAllByText('7 votos').length).toBeGreaterThan(0);
  });

  test('Acompanhamento exibe estado de eleição não encontrada em erro 404', async () => {
    vi.mocked(buscarEleicaoPorId).mockRejectedValue({
      response: { status: 404, data: { erro: 'Eleição não encontrada.' } },
    });
    vi.mocked(consultarAcompanhamento).mockRejectedValue({
      response: { status: 400, data: { erro: 'Eleição não encontrada.' } },
    });

    render(
      <MemoryRouter initialEntries={['/acompanhamento/inexistente']}>
        <Routes>
          <Route path="/acompanhamento/:eleicaoId" element={<Acompanhamento />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Eleição não encontrada')).toBeInTheDocument();
  });

  test('ResultadoFinal trata vencedor único, empate e cargo sem votos', async () => {
    vi.mocked(buscarEleicaoPorId).mockResolvedValue({
      ...eleicaoBase,
      status: 'ENCERRADA',
    });
    vi.mocked(consultarResultadoFinal).mockResolvedValue({
      eleicaoId: 'el-1',
      situacao: 'ENCERRADA',
      resultadoFinal: [
        {
          cargo: 'Presidente da República',
          maisVotado: {
            candidatoId: 'c1',
            nome: 'Maria',
            numeroEleitoral: '10',
            partido: 'PA',
            cargo: 'Presidente da República',
            totalVotos: 10,
          },
          candidatos: [
            {
              candidatoId: 'c1',
              nome: 'Maria',
              numeroEleitoral: '10',
              partido: 'PA',
              cargo: 'Presidente da República',
              totalVotos: 10,
            },
          ],
        },
        {
          cargo: 'Senador',
          maisVotado: [
            {
              candidatoId: 'c2',
              nome: 'Lucas',
              numeroEleitoral: '200',
              partido: 'PB',
              cargo: 'Senador',
              totalVotos: 4,
            },
            {
              candidatoId: 'c3',
              nome: 'Carla',
              numeroEleitoral: '300',
              partido: 'PC',
              cargo: 'Senador',
              totalVotos: 4,
            },
          ],
          candidatos: [
            {
              candidatoId: 'c2',
              nome: 'Lucas',
              numeroEleitoral: '200',
              partido: 'PB',
              cargo: 'Senador',
              totalVotos: 4,
            },
            {
              candidatoId: 'c3',
              nome: 'Carla',
              numeroEleitoral: '300',
              partido: 'PC',
              cargo: 'Senador',
              totalVotos: 4,
            },
          ],
        },
        {
          cargo: 'Governador',
          maisVotado: [],
          candidatos: [],
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/resultado/el-1']}>
        <Routes>
          <Route path="/resultado/:eleicaoId" element={<ResultadoFinal />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Mais votado')).toBeInTheDocument();
    expect(screen.getByText('Empate na 1ª colocação')).toBeInTheDocument();
    expect(screen.getByText('Nenhum voto registrado para este cargo.')).toBeInTheDocument();
  });

  test('ResultadoFinal oferece link para acompanhamento quando eleição ainda está aberta', async () => {
    vi.mocked(buscarEleicaoPorId).mockResolvedValue(eleicaoBase);
    vi.mocked(consultarResultadoFinal).mockRejectedValue({
      response: {
        status: 400,
        data: {
          erro: 'O resultado final só pode ser consultado após o encerramento da votação (situação atual: ABERTA).',
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/resultado/el-1']}>
        <Routes>
          <Route path="/resultado/:eleicaoId" element={<ResultadoFinal />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Resultado final indisponível')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver acompanhamento parcial/i })).toBeInTheDocument();
  });
});
