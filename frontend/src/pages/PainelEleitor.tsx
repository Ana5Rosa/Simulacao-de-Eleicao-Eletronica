import {
  IonAlert,
  IonContent,
  IonIcon,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  checkboxOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  radioButtonOffOutline,
  searchOutline,
  statsChartOutline,
  trophyOutline,
} from 'ionicons/icons';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import EleicaoCard from '../components/EleicaoCard';
import EstadoMensagem from '../components/EstadoMensagem';
import PainelHeader from '../components/PainelHeader';
import { useAuth } from '../contexts/AuthContext';
import {
  consultarMeusStatusVotacao,
  listarCandidatos,
  listarEleicoes,
  registrarVoto,
} from '../services/eleicaoService';
import type { Candidato, Eleicao } from '../types/models';
import { CARGOS_OFICIAIS } from '../types/models';
import { ehErroAutenticacao, extrairMensagemErroApi, formatarTituloEleicao } from '../utils/eleicao';

import '../styles/painel.css';
import './PainelEleitor.css';

const escolherCargoInicial = (listaCandidatos: Candidato[], jaVotados: string[]): string => {
  const primeiroPendente = CARGOS_OFICIAIS.find(
    (cargo) => !jaVotados.includes(cargo) && listaCandidatos.some((c) => c.cargo === cargo),
  );
  if (primeiroPendente) return primeiroPendente;

  const primeiroComCandidato = CARGOS_OFICIAIS.find((cargo) => listaCandidatos.some((c) => c.cargo === cargo));
  return primeiroComCandidato || CARGOS_OFICIAIS[0];
};

const PainelEleitor: React.FC = () => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();

  const [eleicoes, setEleicoes] = useState<Eleicao[]>([]);
  const [eleicaoSelecionadaId, setEleicaoSelecionadaId] = useState<string>('');
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [cargosVotados, setCargosVotados] = useState<string[]>([]);
  const [cargoSelecionado, setCargoSelecionado] = useState<string>(CARGOS_OFICIAIS[0]);
  const [candidatoSelecionado, setCandidatoSelecionado] = useState<Candidato | null>(null);
  const [termoBusca, setTermoBusca] = useState('');

  const [carregando, setCarregando] = useState(true);
  const [carregandoUrna, setCarregandoUrna] = useState(false);
  const [votando, setVotando] = useState(false);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [erroUrna, setErroUrna] = useState<string | null>(null);
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false);
  const [toast, setToast] = useState<{ mensagem: string; cor: 'success' | 'danger' } | null>(null);

  const carregarUrna = async (eleicaoId: string) => {
    setCarregandoUrna(true);
    setErroUrna(null);
    setCandidatoSelecionado(null);

    try {
      const [listaCandidatos, statusVotacao] = await Promise.all([
        listarCandidatos({ eleicaoId }),
        consultarMeusStatusVotacao(eleicaoId),
      ]);
      setCandidatos(listaCandidatos);
      setCargosVotados(statusVotacao.cargosVotados);
      if (!listaCandidatos.some((c) => c.cargo === cargoSelecionado)) {
        setCargoSelecionado(escolherCargoInicial(listaCandidatos, statusVotacao.cargosVotados));
      }
    } catch (err: unknown) {
      if (ehErroAutenticacao(err)) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setErroUrna(extrairMensagemErroApi(err, 'Não foi possível carregar os dados da votação.'));
    } finally {
      setCarregandoUrna(false);
    }
  };

  const carregarEleicoes = async (preservarSelecao = true) => {
    setErroCarga(null);
    try {
      const lista = await listarEleicoes();
      setEleicoes(lista);

      const abertas = lista.filter((e) => e.status === 'ABERTA');
      const idAtualValido =
        preservarSelecao && abertas.some((e) => e.id === eleicaoSelecionadaId)
          ? eleicaoSelecionadaId
          : abertas[0]?.id || '';

      setEleicaoSelecionadaId(idAtualValido);

      if (idAtualValido) {
        await carregarUrna(idAtualValido);
      } else {
        setCandidatos([]);
        setCargosVotados([]);
      }
    } catch (err: unknown) {
      if (ehErroAutenticacao(err)) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setErroCarga(extrairMensagemErroApi(err, 'Não foi possível carregar as eleições.'));
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    let ativo = true;

    const inicializar = async () => {
      try {
        const lista = await listarEleicoes();
        if (!ativo) return;

        setEleicoes(lista);
        const primeiraAberta = lista.find((e) => e.status === 'ABERTA');
        if (primeiraAberta) {
          setEleicaoSelecionadaId(primeiraAberta.id);
          const [listaCandidatos, statusVotacao] = await Promise.all([
            listarCandidatos({ eleicaoId: primeiraAberta.id }),
            consultarMeusStatusVotacao(primeiraAberta.id),
          ]);
          if (!ativo) return;
          setCandidatos(listaCandidatos);
          setCargosVotados(statusVotacao.cargosVotados);
          setCargoSelecionado(escolherCargoInicial(listaCandidatos, statusVotacao.cargosVotados));
        }
      } catch (err: unknown) {
        if (!ativo) return;
        if (ehErroAutenticacao(err)) {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        setErroCarga(extrairMensagemErroApi(err, 'Não foi possível carregar as eleições.'));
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
    await carregarEleicoes(true);
    e.detail.complete();
  };

  const handleSelecionarEleicao = async (eleicaoId: string) => {
    setEleicaoSelecionadaId(eleicaoId);
    await carregarUrna(eleicaoId);
  };

  const handleSelecionarCargo = (cargo: string) => {
    setCargoSelecionado(cargo);
    setCandidatoSelecionado(null);
    setTermoBusca('');
  };

  const confirmarVoto = async () => {
    if (!eleicaoSelecionadaId || !candidatoSelecionado) return;

    setVotando(true);
    try {
      const resposta = await registrarVoto(eleicaoSelecionadaId, candidatoSelecionado.id);

      setToast({
        mensagem: resposta.mensagem || `Voto confirmado para ${resposta.cargo}!`,
        cor: 'success',
      });
      setCandidatoSelecionado(null);

      await carregarUrna(eleicaoSelecionadaId);
    } catch (err: unknown) {
      if (ehErroAutenticacao(err)) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setToast({
        mensagem: extrairMensagemErroApi(err, 'Não foi possível registrar seu voto.'),
        cor: 'danger',
      });
      // Re-sincroniza com o servidor caso a eleição tenha sido encerrada ou o cargo já votado
      await carregarEleicoes(true);
    } finally {
      setVotando(false);
    }
  };

  const eleicoesAbertas = eleicoes.filter((e) => e.status === 'ABERTA');
  const outrasEleicoes = eleicoes.filter((e) => e.status !== 'ABERTA');
  const eleicaoAtiva = eleicoesAbertas.find((e) => e.id === eleicaoSelecionadaId) || null;

  const cargosComCandidatos = CARGOS_OFICIAIS.filter((cargo) => candidatos.some((c) => c.cargo === cargo));
  const totalCargosDisponiveis = cargosComCandidatos.length;
  const totalVotadosDisponiveis = cargosComCandidatos.filter((cargo) => cargosVotados.includes(cargo)).length;
  const percentualProgresso =
    totalCargosDisponiveis > 0 ? Math.round((totalVotadosDisponiveis / totalCargosDisponiveis) * 100) : 0;

  const candidatosDoCargo = candidatos.filter((c) => c.cargo === cargoSelecionado);
  const termoLimpo = termoBusca.trim().toLowerCase();
  const candidatosFiltrados = termoLimpo
    ? candidatosDoCargo.filter(
        (c) =>
          c.nome.toLowerCase().includes(termoLimpo) ||
          c.numeroEleitoral.toLowerCase().includes(termoLimpo) ||
          c.partido.toLowerCase().includes(termoLimpo),
      )
    : candidatosDoCargo;
  const jaVotouNoCargo = cargosVotados.includes(cargoSelecionado);
  const proximoCargoPendente = cargosComCandidatos.find(
    (cargo) => cargo !== cargoSelecionado && !cargosVotados.includes(cargo),
  );

  const primeiroNome = usuario?.nome ? usuario.nome.split(' ')[0] : 'Eleitor';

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
              subtitulo="Acompanhe as eleições, registre seu voto sigiloso e consulte os resultados."
            />

            {carregando ? (
              <div className="painel-loading">
                <IonSpinner name="crescent" color="primary" />
                <span>Carregando eleições...</span>
              </div>
            ) : erroCarga ? (
              <EstadoMensagem
                tipo="erro"
                titulo="Falha ao carregar dados"
                descricao={erroCarga}
                acoes={
                  <button
                    type="button"
                    className="btn-acao-azul"
                    onClick={() => {
                      setCarregando(true);
                      void carregarEleicoes(false);
                    }}
                  >
                    Tentar novamente
                  </button>
                }
              />
            ) : eleicoes.length === 0 ? (
              <EstadoMensagem
                tipo="info"
                titulo="Nenhuma eleição disponível"
                descricao="Ainda não há eleições cadastradas no sistema."
              />
            ) : (
              <div className="painel-secoes">
                {/* 1. ELEIÇÕES ABERTAS E URNA DE VOTAÇÃO */}
                <section>
                  <h2 className="painel-secao-titulo">Votação em Andamento</h2>

                  <div className="painel-secao-box">
                    {eleicoesAbertas.length === 0 ? (
                      <EstadoMensagem
                        tipo="aviso"
                        titulo="Nenhuma eleição aberta para votação"
                        descricao="A votação só pode ser realizada enquanto uma eleição estiver com situação ABERTA pelo Chefe da Seção."
                      />
                    ) : (
                      <>
                        <div className="eleitor-lista-eleicoes">
                          {eleicoesAbertas.map((el) => {
                            const selecionada = el.id === eleicaoSelecionadaId;
                            return (
                              <EleicaoCard
                                key={el.id}
                                eleicao={el}
                                selecionada={selecionada}
                                acoes={
                                  <>
                                    {eleicoesAbertas.length > 1 && (
                                      <button
                                        type="button"
                                        className={selecionada ? 'btn-acao-azul' : 'btn-acao-outline'}
                                        onClick={() => void handleSelecionarEleicao(el.id)}
                                      >
                                        <IonIcon icon={checkboxOutline} />
                                        <span>{selecionada ? 'Urna selecionada' : 'Votar nesta'}</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      className="btn-acao-outline"
                                      onClick={() => navigate(`/acompanhamento/${el.id}`)}
                                    >
                                      <IonIcon icon={statsChartOutline} />
                                      <span>Acompanhar votação</span>
                                    </button>
                                  </>
                                }
                              />
                            );
                          })}
                        </div>

                        {eleicaoAtiva && (
                          <>
                            {carregandoUrna ? (
                              <div className="painel-loading">
                                <IonSpinner name="crescent" color="primary" />
                                <span>Carregando urna de {formatarTituloEleicao(eleicaoAtiva)}...</span>
                              </div>
                            ) : erroUrna ? (
                              <EstadoMensagem
                                tipo="erro"
                                titulo="Erro ao carregar candidatos"
                                descricao={erroUrna}
                                acoes={
                                  <button
                                    type="button"
                                    className="btn-acao-azul"
                                    onClick={() => void carregarUrna(eleicaoAtiva.id)}
                                  >
                                    Tentar novamente
                                  </button>
                                }
                              />
                            ) : (
                              <>
                                {totalCargosDisponiveis > 0 && (
                                  <div className="eleitor-progresso-card">
                                    <p className="eleitor-progresso-texto">
                                      Progresso nesta eleição: {totalVotadosDisponiveis} de {totalCargosDisponiveis}{' '}
                                      cargo(s) votado(s)
                                    </p>
                                    <div className="eleitor-progresso-barra-bg">
                                      <div
                                        className="eleitor-progresso-barra-fill"
                                        style={{ width: `${percentualProgresso}%` }}
                                      />
                                    </div>
                                  </div>
                                )}

                                <div className="cargos-tabs" role="tablist" aria-label="Cargos da eleição">
                                  {CARGOS_OFICIAIS.map((cargo) => {
                                    const ativo = cargo === cargoSelecionado;
                                    const votado = cargosVotados.includes(cargo);
                                    return (
                                      <button
                                        key={cargo}
                                        type="button"
                                        role="tab"
                                        aria-selected={ativo}
                                        className={`cargo-chip ${ativo ? 'ativo' : ''} ${votado ? 'votado' : ''}`}
                                        onClick={() => handleSelecionarCargo(cargo)}
                                      >
                                        <IonIcon icon={votado ? checkmarkCircle : checkmarkCircleOutline} />
                                        <span>{cargo}</span>
                                      </button>
                                    );
                                  })}
                                </div>

                                <div className="urna-box">
                                  <h3 className="urna-cargo-titulo">{cargoSelecionado}</h3>

                                  {jaVotouNoCargo ? (
                                    <div className="voto-confirmado-box">
                                      <div className="voto-confirmado-topo">
                                        <IonIcon icon={checkmarkCircle} />
                                        <span>Voto já registrado para {cargoSelecionado}</span>
                                      </div>
                                      <p className="voto-confirmado-texto">
                                        Seu voto foi confirmado com sigilo e não pode ser alterado ou consultado
                                        novamente.
                                      </p>
                                      {proximoCargoPendente && (
                                        <div>
                                          <button
                                            type="button"
                                            className="btn-acao-azul"
                                            onClick={() => handleSelecionarCargo(proximoCargoPendente)}
                                          >
                                            Votar em {proximoCargoPendente} →
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  ) : candidatosDoCargo.length === 0 ? (
                                    <EstadoMensagem
                                      tipo="info"
                                      titulo="Sem candidatos cadastrados"
                                      descricao={`Não há candidatos concorrendo ao cargo de ${cargoSelecionado} nesta eleição.`}
                                    />
                                  ) : (
                                    <>
                                      <p className="urna-instrucao">
                                        Selecione um candidato abaixo e confirme seu voto:
                                      </p>

                                      <div className="urna-busca-wrapper">
                                        <IonIcon icon={searchOutline} className="urna-busca-icon" />
                                        <input
                                          type="text"
                                          className="urna-busca-input"
                                          placeholder="Buscar candidato por nome, número ou partido..."
                                          aria-label="Buscar candidato"
                                          value={termoBusca}
                                          onChange={(e) => setTermoBusca(e.target.value)}
                                        />
                                      </div>

                                      {candidatosFiltrados.length === 0 ? (
                                        <EstadoMensagem
                                          tipo="info"
                                          titulo="Nenhum candidato encontrado"
                                          descricao={`Nenhum candidato corresponde à busca "${termoBusca.trim()}".`}
                                        />
                                      ) : (
                                        <div className="candidatos-urna-lista">
                                          {candidatosFiltrados.map((cand) => {
                                            const selecionado = candidatoSelecionado?.id === cand.id;
                                            return (
                                              <button
                                                key={cand.id}
                                                type="button"
                                                aria-pressed={selecionado}
                                                className={`candidato-urna-card ${selecionado ? 'selecionado' : ''}`}
                                                onClick={() => setCandidatoSelecionado(cand)}
                                              >
                                                <span className="candidato-numero-badge">{cand.numeroEleitoral}</span>
                                                <div className="candidato-urna-info">
                                                  <p className="candidato-urna-nome">{cand.nome}</p>
                                                  <p className="candidato-urna-partido">Partido: {cand.partido}</p>
                                                </div>
                                                <IonIcon
                                                  icon={selecionado ? checkmarkCircle : radioButtonOffOutline}
                                                  className="candidato-check-icon"
                                                />
                                              </button>
                                            );
                                          })}
                                        </div>
                                      )}

                                      <button
                                        type="button"
                                        className="btn-confirmar-voto"
                                        disabled={!candidatoSelecionado || votando}
                                        onClick={() => setConfirmacaoAberta(true)}
                                      >
                                        {votando ? <IonSpinner name="crescent" color="light" /> : 'Confirmar Voto'}
                                      </button>
                                    </>
                                  )}
                                </div>
                              </>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                </section>

                {/* 2. OUTRAS ELEIÇÕES E RESULTADOS */}
                {outrasEleicoes.length > 0 && (
                  <section>
                    <h2 className="painel-secao-titulo">Outras Eleições e Resultados</h2>
                    <div className="painel-secao-box">
                      <div className="eleitor-lista-eleicoes">
                        {outrasEleicoes.map((el) => (
                          <EleicaoCard
                            key={el.id}
                            eleicao={el}
                            acoes={
                              el.status === 'ENCERRADA' ? (
                                <>
                                  <button
                                    type="button"
                                    className="btn-acao-azul"
                                    onClick={() => navigate(`/resultado/${el.id}`)}
                                  >
                                    <IonIcon icon={trophyOutline} />
                                    <span>Ver resultado final</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-acao-outline"
                                    onClick={() => navigate(`/acompanhamento/${el.id}`)}
                                  >
                                    <IonIcon icon={statsChartOutline} />
                                    <span>Acompanhamento</span>
                                  </button>
                                </>
                              ) : (
                                <p className="eleicao-fechada-nota">
                                  Eleição agendada — votação e acompanhamento disponíveis após a abertura.
                                </p>
                              )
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

        <IonAlert
          isOpen={confirmacaoAberta && !!candidatoSelecionado}
          header="Confirmar Voto"
          message={
            candidatoSelecionado
              ? `Confirma seu voto para ${cargoSelecionado} em ${candidatoSelecionado.nome} (nº ${candidatoSelecionado.numeroEleitoral} — ${candidatoSelecionado.partido})? Após a confirmação, o voto não poderá ser alterado.`
              : ''
          }
          onDidDismiss={() => setConfirmacaoAberta(false)}
          buttons={[
            { text: 'Corrigir', role: 'cancel' },
            {
              text: 'Confirmar',
              handler: () => {
                void confirmarVoto();
              },
            },
          ]}
        />

        <IonToast
          isOpen={!!toast}
          message={toast?.mensagem || ''}
          duration={3500}
          color={toast?.cor || 'primary'}
          position="top"
          onDidDismiss={() => setToast(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default PainelEleitor;
