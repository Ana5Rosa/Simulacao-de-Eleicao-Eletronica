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