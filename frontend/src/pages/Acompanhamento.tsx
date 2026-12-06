import { IonContent, IonIcon, IonPage, IonRefresher, IonRefresherContent, IonSpinner } from '@ionic/react';
import { refreshOutline, trophyOutline } from 'ionicons/icons';
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import AppFooter from '../components/AppFooter';
import CargoApuracaoCard from '../components/CargoApuracaoCard';
import EleicaoCard from '../components/EleicaoCard';
import EstadoMensagem from '../components/EstadoMensagem';
import FiltroCargos from '../components/FiltroCargos';
import PainelHeader from '../components/PainelHeader';
import { useAuth } from '../contexts/AuthContext';
import { useDadosResultadoEleicao } from '../hooks/useDadosResultadoEleicao';
import { consultarAcompanhamento } from '../services/eleicaoService';
import { formatarQuantidadeVotos, obterRotaPorPerfil } from '../utils/eleicao';

import '../styles/painel.css';

const Acompanhamento: React.FC = () => {
  const { eleicaoId } = useParams<{ eleicaoId: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [cargoFiltro, setCargoFiltro] = useState<string>('TODOS');

  const {
    eleicao,
    dados: acompanhamento,
    carregando,
    erroFatal,
    erroSecundario: erroAcompanhamento,
    recarregar,
  } = useDadosResultadoEleicao(
    eleicaoId,
    consultarAcompanhamento,
    'Não foi possível obter a contagem parcial da eleição.',
    'Selecione uma eleição válida para acompanhar a votação.',
  );

  const rotaVoltar = usuario ? obterRotaPorPerfil(usuario.perfil) : '/home';

  const handleRefresh = async (e: CustomEvent) => {
    await recarregar(false);
    e.detail.complete();
  };

  const grupos = acompanhamento?.resultados || [];
  const totalGeralVotos = grupos.reduce(
    (soma, grupo) => soma + grupo.candidatos.reduce((acc, cand) => acc + cand.totalVotos, 0),
    0,
  );

  const gruposFiltrados = cargoFiltro === 'TODOS' ? grupos : grupos.filter((g) => g.cargo === cargoFiltro);

  return (
    <IonPage>
      <IonContent fullscreen className="painel-content">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="painel-wrapper">
          <div>
            <PainelHeader
              titulo="Acompanhamento"
              subtitulo="Evolução parcial dos votos computados por candidato e cargo."
              mostrarVoltar
              onVoltar={() => navigate(rotaVoltar)}
              acaoDireita={
                <button
                  type="button"
                  className="btn-atualizar-topo"
                  disabled={carregando}
                  onClick={() => void recarregar(true)}
                >
                  <IonIcon icon={refreshOutline} />
                  <span>Atualizar</span>
                </button>
              }
            />

            {carregando ? (
              <div className="painel-loading">
                <IonSpinner name="crescent" color="primary" />
                <span>Carregando apuração parcial...</span>
              </div>
            ) : erroFatal ? (
              <EstadoMensagem
                tipo={erroFatal.tipo}
                titulo={erroFatal.titulo}
                descricao={erroFatal.texto}
                acoes={
                  <>
                    <button type="button" className="btn-acao-azul" onClick={() => void recarregar(true)}>
                      Tentar novamente
                    </button>
                    <button type="button" className="btn-acao-outline" onClick={() => navigate(rotaVoltar)}>
                      Voltar ao painel
                    </button>
                  </>
                }
              />
            ) : (
              <div className="painel-secoes">
                {eleicao && (
                  <EleicaoCard
                    eleicao={eleicao}
                    acoes={
                      eleicao.status === 'ENCERRADA' ? (
                        <button
                          type="button"
                          className="btn-acao-azul"
                          onClick={() => navigate(`/resultado/${eleicao.id}`)}
                        >
                          <IonIcon icon={trophyOutline} />
                          <span>Ir para resultado final</span>
                        </button>
                      ) : undefined
                    }
                  />
                )}

                {erroAcompanhamento ? (
                  <EstadoMensagem
                    tipo="aviso"
                    titulo="Acompanhamento indisponível"
                    descricao={erroAcompanhamento}
                    acoes={
                      <button type="button" className="btn-acao-azul" onClick={() => void recarregar(true)}>
                        Atualizar situação
                      </button>
                    }
                  />
                ) : (
                  acompanhamento && (
                    <>
                      {acompanhamento.restritoAoCargo ? (
                        <div className="resumo-banner-info">
                          Visualização restrita ao cargo da sua candidatura:{' '}
                          <strong>{acompanhamento.restritoAoCargo}</strong>. Total computado:{' '}
                          <strong>{formatarQuantidadeVotos(totalGeralVotos)}</strong>.
                        </div>
                      ) : (
                        <div className="resumo-banner-info">
                          Total de votos computados nos cargos exibidos:{' '}
                          <strong>{formatarQuantidadeVotos(totalGeralVotos)}</strong>.
                        </div>
                      )}

                      <FiltroCargos
                        cargos={grupos.map((g) => g.cargo)}
                        cargoAtivo={cargoFiltro}
                        onSelecionar={setCargoFiltro}
                      />

                      <div className="painel-secao-box">
                        {gruposFiltrados.length === 0 ? (
                          <EstadoMensagem
                            tipo="info"
                            titulo="Sem candidatos registrados"
                            descricao="Não há candidatos vinculados a esta eleição."
                          />
                        ) : (
                          gruposFiltrados.map((grupo) => (
                            <CargoApuracaoCard
                              key={grupo.cargo}
                              cargo={grupo.cargo}
                              candidatos={grupo.candidatos}
                              modo="acompanhamento"
                            />
                          ))
                        )}
                      </div>
                    </>
                  )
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

export default Acompanhamento;
