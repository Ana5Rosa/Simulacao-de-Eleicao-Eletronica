import { IonIcon } from '@ionic/react';
import { ribbonOutline, trophyOutline } from 'ionicons/icons';
import React from 'react';

import type { CandidatoApurado } from '../types/models';
import { calcularPercentualVotos, formatarQuantidadeVotos } from '../utils/eleicao';

import './CargoApuracaoCard.css';

interface CargoApuracaoCardProps {
  cargo: string;
  candidatos: CandidatoApurado[];
  modo: 'acompanhamento' | 'final';
  maisVotados?: CandidatoApurado[];
}

const CargoApuracaoCard: React.FC<CargoApuracaoCardProps> = ({ cargo, candidatos, modo, maisVotados = [] }) => {
  const totalVotosCargo = candidatos.reduce((soma, c) => soma + c.totalVotos, 0);
  const idsMaisVotados = new Set(maisVotados.map((c) => c.candidatoId));

  return (
    <article className="apuracao-card">
      <div className="apuracao-header">
        <h3 className="apuracao-cargo">{cargo}</h3>
        <span className="apuracao-total-badge">{formatarQuantidadeVotos(totalVotosCargo)}</span>
      </div>

      {modo === 'final' && (
        <>
          {maisVotados.length === 1 && (
            <div className="vencedor-banner">
              <IonIcon icon={trophyOutline} className="vencedor-icone" />
              <div>
                <p className="vencedor-label">Mais votado</p>
                <p className="vencedor-texto">
                  {maisVotados[0].nome} (nº {maisVotados[0].numeroEleitoral} — {maisVotados[0].partido}) com{' '}
                  {formatarQuantidadeVotos(maisVotados[0].totalVotos)}
                </p>
              </div>
            </div>
          )}

          {maisVotados.length > 1 && (
            <div className="vencedor-banner empate">
              <IonIcon icon={ribbonOutline} className="vencedor-icone" />
              <div>
                <p className="vencedor-label">Empate na 1ª colocação</p>
                <p className="vencedor-texto">
                  {maisVotados.map((c) => `${c.nome} (nº ${c.numeroEleitoral} — ${c.partido})`).join(' e ')} com{' '}
                  {formatarQuantidadeVotos(maisVotados[0].totalVotos)} cada
                </p>
              </div>
            </div>
          )}

          {maisVotados.length === 0 && (
            <div className="vencedor-banner sem-votos">
              <p className="apuracao-vazia">Nenhum voto registrado para este cargo.</p>
            </div>
          )}
        </>
      )}

      {candidatos.length === 0 ? (
        <p className="apuracao-vazia">Nenhum candidato cadastrado neste cargo.</p>
      ) : (
        <div className="apuracao-lista">
          {candidatos.map((cand, index) => {
            const percentual = calcularPercentualVotos(cand.totalVotos, totalVotosCargo);
            const ehDestaque =
              modo === 'final' ? idsMaisVotados.has(cand.candidatoId) : index === 0 && cand.totalVotos > 0;

            return (
              <div key={cand.candidatoId} className={`apuracao-item ${ehDestaque ? 'destaque' : ''}`}>
                <div className="apuracao-item-topo">
                  <div className="apuracao-identidade">
                    <span className="apuracao-posicao">{index + 1}º</span>
                    <span className="apuracao-numero">{cand.numeroEleitoral}</span>
                    <div className="apuracao-nome-grupo">
                      <p className="apuracao-nome">{cand.nome}</p>
                      <p className="apuracao-partido">{cand.partido}</p>
                    </div>
                  </div>

                  <div className="apuracao-votos-info">
                    <p className="apuracao-votos-qtd">{formatarQuantidadeVotos(cand.totalVotos)}</p>
                    <p className="apuracao-votos-pct">{percentual}%</p>
                  </div>
                </div>

                <div className="apuracao-barra-bg">
                  <div className="apuracao-barra-fill" style={{ width: `${percentual}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
};

export default CargoApuracaoCard;
