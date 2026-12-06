import React, { useCallback, useEffect, useState } from 'react';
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
  createOutline,
  ellipsisVertical,
  lockClosedOutline,
  lockOpenOutline,
  logOutOutline,
  searchOutline,
  trashOutline,
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AppFooter from '../components/AppFooter';
import ChefeModais, {
  TipoModalChefe,
  formatarTituloEleicao,
} from '../components/ChefeModais';
import { Candidato, Eleicao, Eleitor, StatusEleicao } from '../types/models';
import './PainelChefe.css';

interface AcaoConfirmacao {
  titulo: string;
  mensagem: string;
  textoBotao: string;
  executar: () => Promise<void>;
}

const formatarDataBR = (data: string): string => {
  if (!data) return '-';
  if (data.includes('-')) {
    const [ano, mes, dia] = data.split('-');
    if (ano && mes && dia) return `${dia}/${mes}/${ano}`;
  }
  return data;
};

const formatarStatus = (status: StatusEleicao): string => {
  if (status === 'ABERTA') return 'Aberta';
  if (status === 'AGENDADA') return 'Agendada';
  return 'Encerrada';
};

const classeBarraEleicao = (status: StatusEleicao): string => {
  if (status === 'ABERTA') return 'barra-verde';
  if (status === 'AGENDADA') return 'barra-ambar';
  return 'barra-cinza';
};

const PainelChefe: React.FC = () => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();

  const [eleicoes, setEleicoes] = useState<Eleicao[]>([]);
  const [eleitores, setEleitores] = useState<Eleitor[]>([]);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Controle de busca local por seção
  const [buscaAberta, setBuscaAberta] = useState<Record<string, boolean>>({});
  const [termoEleicao, setTermoEleicao] = useState('');
  const [termoEleitor, setTermoEleitor] = useState('');
  const [termoCandidato, setTermoCandidato] = useState('');
  const [termoAcompanhamento, setTermoAcompanhamento] = useState('');

  // Menu de ações (⋮) aberto no card
  const [cardMenuAberto, setCardMenuAberto] = useState<string | null>(null);

  // Modais e feedbacks
  const [modalAtivo, setModalAtivo] = useState<TipoModalChefe>(null);
  const [confirmacao, setConfirmacao] = useState<AcaoConfirmacao | null>(null);
  const [toast, setToast] = useState<{ mensagem: string; cor: 'success' | 'danger' } | null>(
    null
  );

  const carregarDados = useCallback(async () => {
    try {
      const [resEleicoes, resEleitores, resCandidatos] = await Promise.all([
        api.get<Eleicao[]>('/eleicoes'),
        api.get<Eleitor[]>('/eleitores'),
        api.get<Candidato[]>('/candidatos'),
      ]);
      setEleicoes(resEleicoes.data);
      setEleitores(resEleitores.data);
      setCandidatos(resCandidatos.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setToast({
        mensagem:
          err.response?.data?.erro || 'Não foi possível carregar os dados do servidor.',
        cor: 'danger',
      });
    } finally {
      setCarregando(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const handleRefresh = async (e: CustomEvent) => {
    await carregarDados();
    e.detail.complete();
  };

  const handleSair = () => {
    logout();
    navigate('/home', { replace: true });
  };

  const alternarBusca = (secao: string) => {
    setBuscaAberta((prev) => ({ ...prev, [secao]: !prev[secao] }));
  };

  const alternarMenuCard = (chave: string) => {
    setCardMenuAberto((prev) => (prev === chave ? null : chave));
  };

  const obterNomeEleicao = (id: string): string => {
    const encontrada = eleicoes.find((e) => e.id === id);
    return encontrada ? formatarTituloEleicao(encontrada) : 'Eleição não encontrada';
  };

  // Ações da API
  const solicitarAberturaEleicao = (eleicao: Eleicao) => {
    setCardMenuAberto(null);
    setConfirmacao({
      titulo: 'Abrir Votação',
      mensagem: `Deseja abrir a votação para ${formatarTituloEleicao(eleicao)}?`,
      textoBotao: 'Abrir',
      executar: async () => {
        await api.patch(`/eleicoes/${eleicao.id}/abrir`);
        setToast({ mensagem: 'Votação aberta com sucesso!', cor: 'success' });
        await carregarDados();
      },
    });
  };

  const solicitarEncerramentoEleicao = (eleicao: Eleicao) => {
    setCardMenuAberto(null);
    setConfirmacao({
      titulo: 'Encerrar Votação',
      mensagem: `Deseja encerrar a votação de ${formatarTituloEleicao(eleicao)}? Novos votos serão bloqueados.`,
      textoBotao: 'Encerrar',
      executar: async () => {
        await api.patch(`/eleicoes/${eleicao.id}/encerrar`);
        setToast({ mensagem: 'Votação encerrada com sucesso!', cor: 'success' });
        await carregarDados();
      },
    });
  };

  const solicitarExclusaoEleitor = (eleitor: Eleitor) => {
    setCardMenuAberto(null);
    setConfirmacao({
      titulo: 'Excluir Eleitor',
      mensagem: `Tem certeza que deseja excluir o eleitor ${eleitor.nome}?`,
      textoBotao: 'Excluir',
      executar: async () => {
        await api.delete(`/eleitores/${eleitor.id}`);
        setToast({ mensagem: 'Eleitor excluído com sucesso!', cor: 'success' });
        await carregarDados();
      },
    });
  };

  const solicitarExclusaoCandidato = (candidato: Candidato) => {
    setCardMenuAberto(null);
    setConfirmacao({
      titulo: 'Excluir Candidato',
      mensagem: `Tem certeza que deseja excluir o candidato ${candidato.nome}?`,
      textoBotao: 'Excluir',
      executar: async () => {
        await api.delete(`/candidatos/${candidato.id}`);
        setToast({ mensagem: 'Candidato excluído com sucesso!', cor: 'success' });
        await carregarDados();
      },
    });
  };

  // Listas filtradas localmente a partir dos dados reais da API
  const eleicoesFiltradas = eleicoes.filter((e) => {
    const t = termoEleicao.trim().toLowerCase();
    if (!t) return true;
    return (
      formatarTituloEleicao(e).toLowerCase().includes(t) ||
      e.status.toLowerCase().includes(t) ||
      formatarDataBR(e.data).includes(t)
    );
  });

  const eleitoresFiltrados = eleitores.filter((el) => {
    const t = termoEleitor.trim().toLowerCase();
    if (!t) return true;
    return (
      el.nome.toLowerCase().includes(t) ||
      el.email.toLowerCase().includes(t) ||
      (el.tituloEleitor || '').toLowerCase().includes(t)
    );
  });

  const candidatosFiltrados = candidatos.filter((c) => {
    const t = termoCandidato.trim().toLowerCase();
    if (!t) return true;
    return (
      c.nome.toLowerCase().includes(t) ||
      c.numeroEleitoral.toLowerCase().includes(t) ||
      c.partido.toLowerCase().includes(t) ||
      c.cargo.toLowerCase().includes(t) ||
      obterNomeEleicao(c.eleicaoId).toLowerCase().includes(t)
    );
  });

  // Acompanhamento e Resultado: apenas eleições ABERTA ou ENCERRADA
  const eleicoesAcompanhamento = eleicoes.filter((e) => {
    if (e.status === 'AGENDADA') return false;
    const t = termoAcompanhamento.trim().toLowerCase();
    if (!t) return true;
    return (
      formatarTituloEleicao(e).toLowerCase().includes(t) ||
      e.status.toLowerCase().includes(t)
    );
  });

  const primeiroNome = usuario?.nome ? usuario.nome.split(' ')[0] : 'Chefe';

  return (
    <IonPage>
      <IonContent fullscreen className="chefe-content">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="chefe-wrapper" onClick={() => cardMenuAberto && setCardMenuAberto(null)}>
          <div>
            <div className="chefe-topbar">
              <button type="button" className="btn-sair" onClick={handleSair}>
                <img src="/assets/logout.png" alt="Sair" className="btn-sair-icon" />
                <span>Sair</span>
              </button>
            </div>

            <h1 className="chefe-greeting">Olá, {primeiroNome}</h1>

            {carregando ? (
              <div className="chefe-loading">
                <IonSpinner name="crescent" color="primary" />
              </div>
            ) : (
              <div className="chefe-secoes">
                {/* 1. GERENCIAR ELEIÇÃO */}
                <section className="chefe-secao">
                  <div className="secao-header">
                    <h2 className="secao-titulo">Gerenciar Eleição</h2>
                    <button
                      type="button"
                      className="btn-cadastrar-link"
                      onClick={() => setModalAtivo({ tipo: 'eleicao' })}
                    >
                      + Cadastrar Eleição
                    </button>
                  </div>

                  <div className="secao-box">
                    {eleicoes.length === 0 ? (
                      <p className="empty-text">Não há eleições cadastradas</p>
                    ) : (
                      <>
                        <div className="busca-bar">
                          <button
                            type="button"
                            className="btn-buscar-toggle"
                            onClick={() => alternarBusca('eleicao')}
                          >
                            <IonIcon icon={searchOutline} />
                            <span>Buscar Eleição</span>
                          </button>
                          {buscaAberta.eleicao && (
                            <input
                              type="text"
                              className="busca-input"
                              placeholder="Filtrar por ano, turno ou status..."
                              value={termoEleicao}
                              onChange={(e) => setTermoEleicao(e.target.value)}
                            />
                          )}
                        </div>

                        {eleicoesFiltradas.length === 0 ? (
                          <p className="empty-text">Nenhuma eleição encontrada</p>
                        ) : (
                          <div className="cards-carrossel">
                            {eleicoesFiltradas.map((el) => {
                              const chave = `eleicao-${el.id}`;
                              const aberto = cardMenuAberto === chave;
                              return (
                                <div key={el.id} className="item-card">
                                  <div className={`card-barra ${classeBarraEleicao(el.status)}`} />
                                  <div className="card-corpo">
                                    <div className="card-topo">
                                      <h3 className="card-titulo">
                                        {formatarTituloEleicao(el)}
                                      </h3>
                                      {el.status !== 'ENCERRADA' && (
                                        <button
                                          type="button"
                                          className="card-menu-btn"
                                          aria-label="Ações da eleição"
                                          onClick={(ev) => {
                                            ev.stopPropagation();
                                            alternarMenuCard(chave);
                                          }}
                                        >
                                          <IonIcon icon={ellipsisVertical} />
                                        </button>
                                      )}
                                    </div>
                                    <p className="card-linha">
                                      <strong>Status:</strong> {formatarStatus(el.status)}
                                    </p>
                                    <p className="card-linha">
                                      <strong>Data:</strong> {formatarDataBR(el.data)}
                                    </p>
                                    <p className="card-linha">
                                      <strong>Horário:</strong> {el.horarioAbertura} às{' '}
                                      {el.horarioEncerramento}
                                    </p>
                                  </div>

                                  {aberto && el.status === 'AGENDADA' && (
                                    <div
                                      className="card-acoes-overlay"
                                      onClick={(ev) => ev.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        className="acao-btn acao-abrir"
                                        onClick={() => solicitarAberturaEleicao(el)}
                                      >
                                        <IonIcon icon={lockOpenOutline} />
                                        <span>Abrir</span>
                                      </button>
                                    </div>
                                  )}

                                  {aberto && el.status === 'ABERTA' && (
                                    <div
                                      className="card-acoes-overlay"
                                      onClick={(ev) => ev.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        className="acao-btn acao-excluir"
                                        onClick={() => solicitarEncerramentoEleicao(el)}
                                      >
                                        <IonIcon icon={lockClosedOutline} />
                                        <span>Encerrar</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </section>

                {/* 2. GERENCIAR ELEITORES */}
                <section className="chefe-secao">
                  <div className="secao-header">
                    <h2 className="secao-titulo">Gerenciar Eleitores</h2>
                    <button
                      type="button"
                      className="btn-cadastrar-link"
                      onClick={() => setModalAtivo({ tipo: 'eleitor' })}
                    >
                      + Cadastrar Eleitor
                    </button>
                  </div>

                  <div className="secao-box">
                    {eleitores.length === 0 ? (
                      <p className="empty-text">Não há eleitores cadastrados</p>
                    ) : (
                      <>
                        <div className="busca-bar">
                          <button
                            type="button"
                            className="btn-buscar-toggle"
                            onClick={() => alternarBusca('eleitor')}
                          >
                            <IonIcon icon={searchOutline} />
                            <span>Buscar Eleitor</span>
                          </button>
                          {buscaAberta.eleitor && (
                            <input
                              type="text"
                              className="busca-input"
                              placeholder="Filtrar por nome, e-mail ou título..."
                              value={termoEleitor}
                              onChange={(e) => setTermoEleitor(e.target.value)}
                            />
                          )}
                        </div>

                        {eleitoresFiltrados.length === 0 ? (
                          <p className="empty-text">Nenhum eleitor encontrado</p>
                        ) : (
                          <div className="cards-carrossel">
                            {eleitoresFiltrados.map((el) => {
                              const chave = `eleitor-${el.id}`;
                              const aberto = cardMenuAberto === chave;
                              return (
                                <div key={el.id} className="item-card">
                                  <div className="card-barra barra-azul" />
                                  <div className="card-corpo">
                                    <div className="card-topo">
                                      <h3 className="card-titulo">{el.nome}</h3>
                                      <button
                                        type="button"
                                        className="card-menu-btn"
                                        aria-label="Ações do eleitor"
                                        onClick={(ev) => {
                                          ev.stopPropagation();
                                          alternarMenuCard(chave);
                                        }}
                                      >
                                        <IonIcon icon={ellipsisVertical} />
                                      </button>
                                    </div>
                                    <p className="card-linha">
                                      <strong>E-mail:</strong> {el.email}
                                    </p>
                                    <p className="card-linha">
                                      <strong>Título:</strong>{' '}
                                      {el.tituloEleitor?.trim()
                                        ? el.tituloEleitor
                                        : 'Não informado'}
                                    </p>
                                  </div>

                                  {aberto && (
                                    <div
                                      className="card-acoes-overlay"
                                      onClick={(ev) => ev.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        className="acao-btn acao-editar"
                                        aria-label="Editar eleitor"
                                        onClick={() => {
                                          setCardMenuAberto(null);
                                          setModalAtivo({ tipo: 'eleitor', item: el });
                                        }}
                                      >
                                        <IonIcon icon={createOutline} />
                                      </button>
                                      <button
                                        type="button"
                                        className="acao-btn acao-excluir"
                                        aria-label="Excluir eleitor"
                                        onClick={() => solicitarExclusaoEleitor(el)}
                                      >
                                        <IonIcon icon={trashOutline} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </section>

                {/* 3. GERENCIAR CANDIDATOS */}
                <section className="chefe-secao">
                  <div className="secao-header">
                    <h2 className="secao-titulo">Gerenciar Candidatos</h2>
                    <button
                      type="button"
                      className="btn-cadastrar-link"
                      onClick={() => setModalAtivo({ tipo: 'candidato' })}
                    >
                      + Cadastrar Candidato
                    </button>
                  </div>

                  <div className="secao-box">
                    {candidatos.length === 0 ? (
                      <p className="empty-text">Não há candidatos cadastrados</p>
                    ) : (
                      <>
                        <div className="busca-bar">
                          <button
                            type="button"
                            className="btn-buscar-toggle"
                            onClick={() => alternarBusca('candidato')}
                          >
                            <IonIcon icon={searchOutline} />
                            <span>Buscar Candidatos</span>
                          </button>
                          {buscaAberta.candidato && (
                            <input
                              type="text"
                              className="busca-input"
                              placeholder="Filtrar por nome, número, partido ou cargo..."
                              value={termoCandidato}
                              onChange={(e) => setTermoCandidato(e.target.value)}
                            />
                          )}
                        </div>

                        {candidatosFiltrados.length === 0 ? (
                          <p className="empty-text">Nenhum candidato encontrado</p>
                        ) : (
                          <div className="cards-carrossel">
                            {candidatosFiltrados.map((cand) => {
                              const chave = `candidato-${cand.id}`;
                              const aberto = cardMenuAberto === chave;
                              return (
                                <div key={cand.id} className="item-card">
                                  <div className="card-barra barra-azul" />
                                  <div className="card-corpo">
                                    <div className="card-topo">
                                      <h3 className="card-titulo">{cand.nome}</h3>
                                      <button
                                        type="button"
                                        className="card-menu-btn"
                                        aria-label="Ações do candidato"
                                        onClick={(ev) => {
                                          ev.stopPropagation();
                                          alternarMenuCard(chave);
                                        }}
                                      >
                                        <IonIcon icon={ellipsisVertical} />
                                      </button>
                                    </div>
                                    <p className="card-linha">
                                      <strong>Número Eleitoral:</strong> {cand.numeroEleitoral}
                                    </p>
                                    <p className="card-linha">
                                      <strong>Partido:</strong> {cand.partido}
                                    </p>
                                    <p className="card-linha">
                                      <strong>Cargo:</strong> {cand.cargo}
                                    </p>
                                    <p className="card-linha">
                                      <strong>Eleição:</strong> {obterNomeEleicao(cand.eleicaoId)}
                                    </p>
                                  </div>

                                  {aberto && (
                                    <div
                                      className="card-acoes-overlay"
                                      onClick={(ev) => ev.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        className="acao-btn acao-editar"
                                        aria-label="Editar candidato"
                                        onClick={() => {
                                          setCardMenuAberto(null);
                                          setModalAtivo({ tipo: 'candidato', item: cand });
                                        }}
                                      >
                                        <IonIcon icon={createOutline} />
                                      </button>
                                      <button
                                        type="button"
                                        className="acao-btn acao-excluir"
                                        aria-label="Excluir candidato"
                                        onClick={() => solicitarExclusaoCandidato(cand)}
                                      >
                                        <IonIcon icon={trashOutline} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </section>

                {/* 4. ACOMPANHAMENTO E RESULTADOS */}
                <section className="chefe-secao">
                  <div className="secao-header">
                    <h2 className="secao-titulo">Acompanhamento e Resultados</h2>
                  </div>

                  <div className="secao-box">
                    {eleicoes.filter((e) => e.status !== 'AGENDADA').length === 0 ? (
                      <p className="empty-text">
                        Nenhuma eleição aberta ou encerrada no momento
                      </p>
                    ) : (
                      <>
                        <div className="busca-bar">
                          <button
                            type="button"
                            className="btn-buscar-toggle"
                            onClick={() => alternarBusca('acompanhamento')}
                          >
                            <IonIcon icon={searchOutline} />
                            <span>Buscar Eleição</span>
                          </button>
                          {buscaAberta.acompanhamento && (
                            <input
                              type="text"
                              className="busca-input"
                              placeholder="Filtrar eleição..."
                              value={termoAcompanhamento}
                              onChange={(e) => setTermoAcompanhamento(e.target.value)}
                            />
                          )}
                        </div>

                        {eleicoesAcompanhamento.length === 0 ? (
                          <p className="empty-text">Nenhuma eleição encontrada</p>
                        ) : (
                          <div className="cards-carrossel">
                            {eleicoesAcompanhamento.map((el) => (
                              <button
                                key={el.id}
                                type="button"
                                className="item-card item-card-clicavel"
                                onClick={() =>
                                  navigate(
                                    el.status === 'ABERTA'
                                      ? `/acompanhamento/${el.id}`
                                      : `/resultado/${el.id}`
                                  )
                                }
                              >
                                <div className={`card-barra ${classeBarraEleicao(el.status)}`} />
                                <div className="card-corpo">
                                  <h3 className="card-titulo">{formatarTituloEleicao(el)}</h3>
                                  <p className="card-linha">
                                    <strong>Status:</strong> {formatarStatus(el.status)}
                                  </p>
                                  <p className="card-linha">
                                    <strong>Data:</strong> {formatarDataBR(el.data)}
                                  </p>
                                  <p className="card-linha">
                                    <strong>Horário:</strong> {el.horarioAbertura} às{' '}
                                    {el.horarioEncerramento}
                                  </p>
                                  <span
                                    className={`card-acao-rodape ${el.status === 'ABERTA' ? 'rodape-verde' : 'rodape-azul'
                                      }`}
                                  >
                                    {el.status === 'ABERTA'
                                      ? 'Ver parcial →'
                                      : 'Ver resultado final →'}
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </section>
              </div>
            )}
          </div>

          <AppFooter />
        </div>

        {/* Modais de Cadastro e Edição */}
        <ChefeModais
          modal={modalAtivo}
          eleicoes={eleicoes}
          onFechar={() => setModalAtivo(null)}
          onSucesso={(mensagem) => {
            setToast({ mensagem, cor: 'success' });
            carregarDados();
          }}
          onErro={(mensagem) => setToast({ mensagem, cor: 'danger' })}
        />

        {/* Alerta de confirmação (Abrir, Encerrar, Excluir) */}
        <IonAlert
          isOpen={!!confirmacao}
          header={confirmacao?.titulo}
          message={confirmacao?.mensagem}
          onDidDismiss={() => setConfirmacao(null)}
          buttons={[
            { text: 'Cancelar', role: 'cancel' },
            {
              text: confirmacao?.textoBotao || 'Confirmar',
              handler: () => {
                confirmacao?.executar().catch((err: any) => {
                  setToast({
                    mensagem: err.response?.data?.erro || 'Erro ao executar operação.',
                    cor: 'danger',
                  });
                });
              },
            },
          ]}
        />

        {/* Toast de feedback */}
        <IonToast
          isOpen={!!toast}
          message={toast?.mensagem || ''}
          duration={3000}
          color={toast?.cor || 'primary'}
          position="top"
          onDidDismiss={() => setToast(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default PainelChefe;