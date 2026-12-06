import { IonContent, IonIcon, IonPage, IonRefresher, IonRefresherContent, IonSpinner } from '@ionic/react';
import { statsChartOutline, trophyOutline } from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import EleicaoCard from '../components/EleicaoCard';
import EstadoMensagem from '../components/EstadoMensagem';
import PainelHeader from '../components/PainelHeader';
import { useAuth } from '../contexts/AuthContext';
import { listarCandidatos, listarEleicoes } from '../services/eleicaoService';
import type { Candidato, Eleicao } from '../types/models';
import {
  ehErroAutenticacao,
  extrairMensagemErroApi,
  formatarDataBR,
  formatarStatusEleicao,
  formatarTituloEleicao,
} from '../utils/eleicao';

import '../styles/painel.css';
import './PainelCandidato.css';

const PainelCandidato: React.FC = () => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();

  const [eleicoes, setEleicoes] = useState<Eleicao[]>([]);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarDados = async () => {
    setErro(null);
    try {
      const [listaEleicoes, listaCandidatos] = await Promise.all([listarEleicoes(), listarCandidatos()]);
      setEleicoes(listaEleicoes);
      setCandidatos(listaCandidatos);
    } catch (err: unknown) {
      if (ehErroAutenticacao(err)) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setErro(extrairMensagemErroApi(err, 'Não foi possível carregar os dados do candidato.'));
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    let ativo = true;

    const inicializar = async () => {
      try {
        const [listaEleicoes, listaCandidatos] = await Promise.all([listarEleicoes(), listarCandidatos()]);
        if (!ativo) return;
        setEleicoes(listaEleicoes);
        setCandidatos(listaCandidatos);
      } catch (err: unknown) {
        if (!ativo) return;
        if (ehErroAutenticacao(err)) {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        setErro(extrairMensagemErroApi(err, 'Não foi possível carregar os dados do candidato.'));
      } finally {
        if (ativo) setCarregando(false);
      }
    };

    void inicializar();

    return () => {
      ativo = false;
    };
  }, [logout, navigate]);

  const handleRefresh = async (e: CustomEvent) => {
    await carregarDados();
    e.detail.complete();
  };

  const minhasCandidaturas = candidatos.filter(
    (c) => c.id === usuario?.id || (!!usuario?.email && c.email === usuario.email),
  );
  const idsEleicoesParticipando = new Set(minhasCandidaturas.map((c) => c.eleicaoId));
  const outrasEleicoesEncerradas = eleicoes.filter(
    (e) => e.status === 'ENCERRADA' && !idsEleicoesParticipando.has(e.id),
  );

  const primeiroNome = usuario?.nome ? usuario.nome.split(' ')[0] : 'Candidato';

  return (
    <IonPage>
      <IonContent fullscreen className="painel-content">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="painel-wrapper">
          <div>
            <PainelHeader
              titulo={`Olá, ${primeiroNome}`}
              subtitulo="Acompanhe a evolução da votação do seu cargo e consulte resultados."
            />

            {carregando ? (
              <div className="painel-loading">
                <IonSpinner name="crescent" color="primary" />
                <span>Carregando candidatura...</span>
              </div>
            ) : erro ? (
              <EstadoMensagem
                tipo="erro"
                titulo="Falha ao carregar dados"
                descricao={erro}
                acoes={
                  <button
                    type="button"
                    className="btn-acao-azul"
                    onClick={() => {
                      setCarregando(true);
                      void carregarDados();
                    }}
                  >
                    Tentar novamente
                  </button>
                }
              />
            ) : (
              <div className="painel-secoes">
                <section>
                  <h2 className="painel-secao-titulo">Minha Candidatura</h2>
                  <div className="painel-secao-box">
                    {minhasCandidaturas.length === 0 ? (
                      <EstadoMensagem
                        tipo="info"
                        titulo="Nenhuma candidatura encontrada"
                        descricao="Seu usuário ainda não está associado a nenhuma eleição cadastrada."
                      />
                    ) : (
                      minhasCandidaturas.map((cand) => {
                        const eleicao = eleicoes.find((e) => e.id === cand.eleicaoId);
                        return (
                          <div key={cand.id} className="candidatura-card">
                            <div className="candidatura-topo">
                              <h3 className="candidatura-cargo">{cand.cargo}</h3>
                              <span className="candidatura-numero">Nº {cand.numeroEleitoral}</span>
                            </div>

                            <p className="candidatura-linha">
                              <strong>Nome:</strong> {cand.nome}
                            </p>
                            <p className="candidatura-linha">
                              <strong>Partido:</strong> {cand.partido}
                            </p>
                            {eleicao ? (
                              <>
                                <p className="candidatura-linha">
                                  <strong>Eleição:</strong> {formatarTituloEleicao(eleicao)} (
                                  {formatarStatusEleicao(eleicao.status)})
                                </p>
                                <p className="candidatura-linha">
                                  <strong>Data e horário:</strong> {formatarDataBR(eleicao.data)} —{' '}
                                  {eleicao.horarioAbertura} às {eleicao.horarioEncerramento}
                                </p>
                              </>
                            ) : (
                              <p className="candidatura-linha">
                                <strong>Eleição:</strong> Dados da eleição não encontrados
                              </p>
                            )}

                            <div className="candidatura-aviso-restricao">
                              O acompanhamento em tempo real para candidatos exibe apenas a contagem do cargo de{' '}
                              <strong>{cand.cargo}</strong>.
                            </div>

                            {eleicao && (
                              <div className="candidatura-acoes">
                                {eleicao.status === 'AGENDADA' && (
                                  <span className="eleicao-fechada-nota">
                                    Acompanhamento disponível após a abertura da eleição.
                                  </span>
                                )}

                                {eleicao.status !== 'AGENDADA' && (
                                  <button
                                    type="button"
                                    className="btn-acao-verde"
                                    onClick={() => navigate(`/acompanhamento/${eleicao.id}`)}
                                  >
                                    <IonIcon icon={statsChartOutline} />
                                    <span>Acompanhar meu cargo</span>
                                  </button>
                                )}

                                {eleicao.status === 'ENCERRADA' && (
                                  <button
                                    type="button"
                                    className="btn-acao-azul"
                                    onClick={() => navigate(`/resultado/${eleicao.id}`)}
                                  >
                                    <IonIcon icon={trophyOutline} />
                                    <span>Ver resultado final</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>

                {outrasEleicoesEncerradas.length > 0 && (
                  <section>
                    <h2 className="painel-secao-titulo">Outras Eleições Encerradas</h2>
                    <div className="painel-secao-box">
                      <div className="candidato-eleicoes-lista">
                        {outrasEleicoesEncerradas.map((el) => (
                          <EleicaoCard
                            key={el.id}
                            eleicao={el}
                            acoes={
                              <button
                                type="button"
                                className="btn-acao-azul"
                                onClick={() => navigate(`/resultado/${el.id}`)}
                              >
                                <IonIcon icon={trophyOutline} />
                                <span>Ver resultado final</span>
                              </button>
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>

          <AppFooter />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default PainelCandidato;
