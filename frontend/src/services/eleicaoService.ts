import type {
  Candidato,
  Eleicao,
  RespostaAcompanhamento,
  RespostaResultadoFinal,
  RespostaVoto,
  StatusParticipacaoEleicao,
} from '../types/models';

import api from './api';

export const listarEleicoes = async (): Promise<Eleicao[]> => {
  const { data } = await api.get<Eleicao[]>('/eleicoes');
  return data;
};

export const buscarEleicaoPorId = async (eleicaoId: string): Promise<Eleicao> => {
  const { data } = await api.get<Eleicao>(`/eleicoes/${eleicaoId}`);
  return data;
};

export const listarCandidatos = async (filtros?: { eleicaoId?: string; cargo?: string }): Promise<Candidato[]> => {
  const { data } = await api.get<Candidato[]>('/candidatos', { params: filtros });
  return data;
};

export const consultarMeusStatusVotacao = async (eleicaoId: string): Promise<StatusParticipacaoEleicao> => {
  const { data } = await api.get<StatusParticipacaoEleicao>(`/votacao/meus-status/${eleicaoId}`);
  return data;
};

export const registrarVoto = async (eleicaoId: string, candidatoId: string): Promise<RespostaVoto> => {
  const { data } = await api.post<RespostaVoto>('/votacao', { eleicaoId, candidatoId });
  return data;
};

export const consultarAcompanhamento = async (eleicaoId: string): Promise<RespostaAcompanhamento> => {
  const { data } = await api.get<RespostaAcompanhamento>(`/resultados/${eleicaoId}/acompanhamento`);
  return data;
};

export const consultarResultadoFinal = async (eleicaoId: string): Promise<RespostaResultadoFinal> => {
  const { data } = await api.get<RespostaResultadoFinal>(`/resultados/${eleicaoId}/final`);
  return data;
};
