import { IonContent, IonIcon, IonPage, IonRefresher, IonRefresherContent, IonSpinner } from '@ionic/react';
import { refreshOutline, statsChartOutline } from 'ionicons/icons';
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
import { consultarResultadoFinal } from '../services/eleicaoService';
import { formatarQuantidadeVotos, normalizarMaisVotados, obterRotaPorPerfil } from '../utils/eleicao';

import '../styles/painel.css';

const ResultadoFinal: React.FC = () => {
  const { eleicaoId } = useParams<{ eleicaoId: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [cargoFiltro, setCargoFiltro] = useState<string>('TODOS');

  const {
    eleicao,
    dados: resultado,
    carregando,
    erroFatal,
    erroSecundario: erroResultado,
    recarregar,
  } = useDadosResultadoEleicao(
    eleicaoId,
    consultarResultadoFinal,
    'Não foi possível obter o resultado final da eleição.',
    'Selecione uma eleição válida para consultar o resultado final.',
  );

  const rotaVoltar = usuario ? obterRotaPorPerfil(usuario.perfil) : '/home';

  const handleRefresh = async (e: CustomEvent) => {
    await recarregar(false);
    e.detail.complete();
  };

  const grupos = resultado?.resultadoFinal || [];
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
              titulo="Resultado Final"
              subtitulo="Apuração oficial com o total de votos e o candidato mais votado por cargo."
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
                <span>Carregando resultado final...</span>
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
                {eleicao && <EleicaoCard eleicao={eleicao} />}

                {erroResultado ? (
                  <EstadoMensagem
                    tipo="aviso"
                    titulo="Resultado final indisponível"
                    descricao={erroResultado}
                    acoes={
                      <>
                        {eleicao?.status === 'ABERTA' && (
                          <button
                            type="button"
                            className="btn-acao-verde"
                            onClick={() => navigate(`/acompanhamento/${eleicao.id}`)}
                          >
                            <IonIcon icon={statsChartOutline} />
                            <span>Ver acompanhamento parcial</span>
                          </button>
                        )}
                        <button type="button" className="btn-acao-azul" onClick={() => void recarregar(true)}>
                          Atualizar situação
                        </button>
                      </>
                    }
                  />
                ) : (
                  resultado && (
                    <>
                      <div className="resumo-banner-info">
                        Apuração encerrada — total de <strong>{formatarQuantidadeVotos(totalGeralVotos)}</strong>{' '}
                        contabilizados em {grupos.length} cargo(s).
                      </div>

                      <FiltroCargos
                        cargos={grupos.map((g) => g.cargo)}
                        cargoAtivo={cargoFiltro}
                        onSelecionar={setCargoFiltro}
                      />

                      <div className="painel-secao-box">
                        {gruposFiltrados.length === 0 ? (
                          <EstadoMensagem
                            tipo="info"
                            titulo="Nenhum cargo apurado"
                            descricao="Não houve candidatos cadastrados nesta eleição."
                          />
                        ) : (
                          gruposFiltrados.map((grupo) => (
                            <CargoApuracaoCard
                              key={grupo.cargo}
                              cargo={grupo.cargo}
                              candidatos={grupo.candidatos}
                              modo="final"
                              maisVotados={normalizarMaisVotados(grupo.maisVotado)}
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

export default ResultadoFinal;
