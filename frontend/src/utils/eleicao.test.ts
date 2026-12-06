import { describe, expect, test } from 'vitest';

import {
  calcularPercentualVotos,
  ehErroAutenticacao,
  ehErroNaoEncontrado,
  extrairMensagemErroApi,
  formatarDataBR,
  formatarQuantidadeVotos,
  formatarStatusEleicao,
  formatarTituloEleicao,
  normalizarMaisVotados,
  obterRotaPorPerfil,
  obterRotuloPerfil,
} from './eleicao';

describe('utils/eleicao', () => {
  test('formata título, data e status da eleição corretamente', () => {
    expect(formatarTituloEleicao({ data: '2026-10-04', turno: '1º Turno' })).toBe('Eleição 2026 — 1º Turno');
    expect(formatarDataBR('2026-10-04')).toBe('04/10/2026');
    expect(formatarDataBR('')).toBe('-');
    expect(formatarStatusEleicao('AGENDADA')).toBe('Agendada');
    expect(formatarStatusEleicao('ABERTA')).toBe('Aberta');
    expect(formatarStatusEleicao('ENCERRADA')).toBe('Encerrada');
  });

  test('retorna rotas e rótulos corretos por perfil', () => {
    expect(obterRotaPorPerfil('ChefeSecao')).toBe('/chefe');
    expect(obterRotaPorPerfil('Eleitor')).toBe('/eleitor');
    expect(obterRotaPorPerfil('Candidato')).toBe('/candidato');

    expect(obterRotuloPerfil('ChefeSecao')).toBe('Chefe da Seção');
    expect(obterRotuloPerfil('Eleitor')).toBe('Eleitor');
    expect(obterRotuloPerfil('Candidato')).toBe('Candidato');
  });

  test('normaliza maisVotado para lista em cenários de vencedor único, empate ou zero votos', () => {
    const candidato = {
      candidatoId: '1',
      nome: 'Ana',
      numeroEleitoral: '10',
      partido: 'PA',
      cargo: 'Senador',
      totalVotos: 5,
    };

    expect(normalizarMaisVotados(candidato)).toEqual([candidato]);
    expect(normalizarMaisVotados([candidato])).toEqual([candidato]);
    expect(normalizarMaisVotados([])).toEqual([]);
    expect(normalizarMaisVotados(null)).toEqual([]);
  });

  test('calcula percentuais e formata quantidade de votos', () => {
    expect(calcularPercentualVotos(3, 4)).toBe(75);
    expect(calcularPercentualVotos(0, 0)).toBe(0);
    expect(formatarQuantidadeVotos(0)).toBe('0 votos');
    expect(formatarQuantidadeVotos(1)).toBe('1 voto');
    expect(formatarQuantidadeVotos(12)).toBe('12 votos');
  });

  test('identifica e extrai erros HTTP e falhas de comunicação', () => {
    expect(extrairMensagemErroApi({})).toContain('Não foi possível conectar ao servidor');
    expect(extrairMensagemErroApi({ response: { status: 400, data: { erro: 'Eleição fechada.' } } })).toBe(
      'Eleição fechada.',
    );
    expect(extrairMensagemErroApi({ response: { status: 403 } })).toContain('não tem permissão');
    expect(ehErroAutenticacao({ response: { status: 401 } })).toBe(true);
    expect(ehErroNaoEncontrado({ response: { status: 404 } })).toBe(true);
    expect(ehErroNaoEncontrado({ response: { status: 400, data: { erro: 'Eleição não encontrada.' } } })).toBe(true);
  });
});
