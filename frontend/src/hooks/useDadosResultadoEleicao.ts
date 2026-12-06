import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';
import { buscarEleicaoPorId } from '../services/eleicaoService';
import type { Eleicao } from '../types/models';
import { ehErroAutenticacao, ehErroNaoEncontrado, extrairMensagemErroApi } from '../utils/eleicao';

export interface ErroFatalResultado {
  tipo: 'erro' | 'aviso';
  titulo: string;
  texto: string;
}

interface EstadoResultado<T> {
  eleicao: Eleicao | null;
  dados: T | null;
  erroFatal: ErroFatalResultado | null;
  erroSecundario: string | null;
}

export interface RetornoResultadoEleicao<T> {
  eleicao: Eleicao | null;
  dados: T | null;
  carregando: boolean;
  erroFatal: ErroFatalResultado | null;
  erroSecundario: string | null;
  recarregar: (mostrarSpinner?: boolean) => Promise<void>;
}

const buscarEstadoResultado = async <T>(
  eleicaoId: string | undefined,
  buscarDados: (id: string) => Promise<T>,
  mensagemFallback: string,
  mensagemNaoInformada: string,
): Promise<{ autenticado: boolean; estado: EstadoResultado<T> }> => {
  if (!eleicaoId) {
    return {
      autenticado: true,
      estado: {
        eleicao: null,
        dados: null,
        erroFatal: {
          tipo: 'aviso',
          titulo: 'Eleição não informada',
          texto: mensagemNaoInformada,
        },
        erroSecundario: null,
      },
    };
  }

  const [resEleicao, resDados] = await Promise.allSettled([buscarEleicaoPorId(eleicaoId), buscarDados(eleicaoId)]);

  if (
    (resEleicao.status === 'rejected' && ehErroAutenticacao(resEleicao.reason)) ||
    (resDados.status === 'rejected' && ehErroAutenticacao(resDados.reason))
  ) {
    return {
      autenticado: false,
      estado: {
        eleicao: null,
        dados: null,
        erroFatal: null,
        erroSecundario: null,
      },
    };
  }

  if (resEleicao.status === 'rejected') {
    const motivo = resEleicao.reason;
    return {
      autenticado: true,
      estado: {
        eleicao: null,
        dados: null,
        erroFatal: {
          tipo: ehErroNaoEncontrado(motivo) ? 'aviso' : 'erro',
          titulo: ehErroNaoEncontrado(motivo) ? 'Eleição não encontrada' : 'Falha ao carregar eleição',
          texto: extrairMensagemErroApi(motivo, 'Não foi possível localizar a eleição informada.'),
        },
        erroSecundario: null,
      },
    };
  }

  if (resDados.status === 'rejected') {
    return {
      autenticado: true,
      estado: {
        eleicao: resEleicao.value,
        dados: null,
        erroFatal: null,
        erroSecundario: extrairMensagemErroApi(resDados.reason, mensagemFallback),
      },
    };
  }

  return {
    autenticado: true,
    estado: {
      eleicao: resEleicao.value,
      dados: resDados.value,
      erroFatal: null,
      erroSecundario: null,
    },
  };
};

export const useDadosResultadoEleicao = <T>(
  eleicaoId: string | undefined,
  buscarDados: (id: string) => Promise<T>,
  mensagemFallback: string,
  mensagemNaoInformada: string,
): RetornoResultadoEleicao<T> => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [eleicao, setEleicao] = useState<Eleicao | null>(null);
  const [dados, setDados] = useState<T | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroFatal, setErroFatal] = useState<ErroFatalResultado | null>(null);
  const [erroSecundario, setErroSecundario] = useState<string | null>(null);

  const aplicarResultado = useCallback((estado: EstadoResultado<T>) => {
    setEleicao(estado.eleicao);
    setDados(estado.dados);
    setErroFatal(estado.erroFatal);
    setErroSecundario(estado.erroSecundario);
    setCarregando(false);
  }, []);

  useEffect(() => {
    let ativo = true;

    const carregarInicial = async () => {
      const resultado = await buscarEstadoResultado(eleicaoId, buscarDados, mensagemFallback, mensagemNaoInformada);
      if (!ativo) return;

      if (!resultado.autenticado) {
        logout();
        navigate('/login', { replace: true });
        return;
      }

      aplicarResultado(resultado.estado);
    };

    void carregarInicial();

    return () => {
      ativo = false;
    };
  }, [eleicaoId, buscarDados, mensagemFallback, mensagemNaoInformada, logout, navigate, aplicarResultado]);

  const recarregar = async (mostrarSpinner = false) => {
    if (mostrarSpinner) setCarregando(true);
    const resultado = await buscarEstadoResultado(eleicaoId, buscarDados, mensagemFallback, mensagemNaoInformada);

    if (!resultado.autenticado) {
      logout();
      navigate('/login', { replace: true });
      return;
    }

    aplicarResultado(resultado.estado);
  };

  return {
    eleicao,
    dados,
    carregando,
    erroFatal,
    erroSecundario,
    recarregar,
  };
};
