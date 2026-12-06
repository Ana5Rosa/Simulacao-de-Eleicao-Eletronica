import type { CandidatoApurado, Eleicao, PerfilUsuario, StatusEleicao } from '../types/models';

export const formatarTituloEleicao = (e: Pick<Eleicao, 'data' | 'turno'>): string => {
  const ano = e.data?.includes('-') ? e.data.split('-')[0] : e.data?.includes('/') ? e.data.split('/')[2] : '';
  return ano ? `Eleição ${ano} — ${e.turno}` : `Eleição — ${e.turno}`;
};

export const formatarDataBR = (data: string): string => {
  if (!data) return '-';
  if (data.includes('-')) {
    const [ano, mes, dia] = data.split('-');
    if (ano && mes && dia) return `${dia}/${mes}/${ano}`;
  }
  return data;
};

export const formatarStatusEleicao = (status: StatusEleicao): string => {
  if (status === 'ABERTA') return 'Aberta';
  if (status === 'AGENDADA') return 'Agendada';
  return 'Encerrada';
};

export const classeBarraEleicao = (status: StatusEleicao): string => {
  if (status === 'ABERTA') return 'barra-verde';
  if (status === 'AGENDADA') return 'barra-ambar';
  return 'barra-cinza';
};

export const obterRotaPorPerfil = (perfil: PerfilUsuario): string => {
  if (perfil === 'ChefeSecao') return '/chefe';
  if (perfil === 'Eleitor') return '/eleitor';
  return '/candidato';
};

export const obterRotuloPerfil = (perfil: PerfilUsuario): string => {
  if (perfil === 'ChefeSecao') return 'Chefe da Seção';
  if (perfil === 'Eleitor') return 'Eleitor';
  return 'Candidato';
};

export const normalizarMaisVotados = (
  maisVotado: CandidatoApurado | CandidatoApurado[] | null | undefined,
): CandidatoApurado[] => {
  if (!maisVotado) return [];
  return Array.isArray(maisVotado) ? maisVotado : [maisVotado];
};

export const calcularPercentualVotos = (votos: number, totalCargo: number): number => {
  if (totalCargo <= 0 || votos <= 0) return 0;
  return Number(((votos / totalCargo) * 100).toFixed(1));
};

export const formatarQuantidadeVotos = (total: number): string => {
  return total === 1 ? '1 voto' : `${total} votos`;
};

interface ErroHttpParcial {
  response?: {
    status?: number;
    data?: {
      erro?: string;
    };
  };
}

export const ehErroAutenticacao = (err: unknown): boolean => {
  const erro = err as ErroHttpParcial | null | undefined;
  return erro?.response?.status === 401;
};

export const ehErroNaoEncontrado = (err: unknown): boolean => {
  const erro = err as ErroHttpParcial | null | undefined;
  if (erro?.response?.status === 404) return true;
  const msg = erro?.response?.data?.erro?.toLowerCase() || '';
  return msg.includes('não encontrada') || msg.includes('não encontrado');
};

export const extrairMensagemErroApi = (err: unknown, fallback = 'Não foi possível concluir a operação.'): string => {
  const erro = err as ErroHttpParcial | null | undefined;
  if (!erro?.response) {
    return 'Não foi possível conectar ao servidor. Verifique sua conexão ou a URL da API.';
  }

  const mensagemServidor = erro.response.data?.erro;
  if (mensagemServidor) {
    return mensagemServidor;
  }

  if (erro.response.status === 401) {
    return 'Sua sessão expirou ou suas credenciais são inválidas.';
  }
  if (erro.response.status === 403) {
    return 'Você não tem permissão para realizar esta ação.';
  }
  if (erro.response.status === 404) {
    return 'Os dados solicitados não foram encontrados.';
  }

  return fallback;
};
