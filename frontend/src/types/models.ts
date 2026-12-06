export type PerfilUsuario = 'ChefeSecao' | 'Eleitor' | 'Candidato';

export type StatusEleicao = 'AGENDADA' | 'ABERTA' | 'ENCERRADA';

export const CARGOS_OFICIAIS = [
  'Deputado Estadual',
  'Deputado Federal',
  'Senador',
  'Governador',
  'Presidente da República',
] as const;

export interface Eleicao {
  id: string;
  data: string;
  turno: string;
  horarioAbertura: string;
  horarioEncerramento: string;
  status: StatusEleicao;
}

export interface Eleitor {
  id: string;
  nome: string;
  email: string;
  tituloEleitor?: string;
}

export interface Candidato {
  id: string;
  nome: string;
  email: string;
  numeroEleitoral: string;
  partido: string;
  cargo: string;
  eleicaoId: string;
}

export interface StatusParticipacaoEleicao {
  eleicaoId: string;
  cargosVotados: string[];
}

export interface RespostaVoto {
  mensagem: string;
  cargo: string;
}

export interface CandidatoApurado {
  candidatoId: string;
  nome: string;
  numeroEleitoral: string;
  partido: string;
  cargo: string;
  totalVotos: number;
}

export interface ResultadoPorCargo {
  cargo: string;
  candidatos: CandidatoApurado[];
}

export interface RespostaAcompanhamento {
  eleicaoId: string;
  situacao: StatusEleicao;
  restritoAoCargo: string | null;
  resultados: ResultadoPorCargo[];
}

export interface ResultadoCargoFinal {
  cargo: string;
  maisVotado: CandidatoApurado | CandidatoApurado[];
  candidatos: CandidatoApurado[];
}

export interface RespostaResultadoFinal {
  eleicaoId: string;
  situacao: StatusEleicao;
  resultadoFinal: ResultadoCargoFinal[];
}
