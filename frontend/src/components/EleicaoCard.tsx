import React from 'react';

import type { Eleicao } from '../types/models';
import { classeBarraEleicao, formatarDataBR, formatarStatusEleicao, formatarTituloEleicao } from '../utils/eleicao';

import './EleicaoCard.css';

interface EleicaoCardProps {
  eleicao: Eleicao;
  selecionada?: boolean;
  acoes?: React.ReactNode;
}

const classePillStatus = (status: Eleicao['status']): string => {
  if (status === 'ABERTA') return 'pill-aberta';
  if (status === 'AGENDADA') return 'pill-agendada';
  return 'pill-encerrada';
};

const EleicaoCard: React.FC<EleicaoCardProps> = ({ eleicao, selecionada = false, acoes }) => {
  return (
    <div className={`ecard ${selecionada ? 'ecard-selecionada' : ''}`}>
      <div className={`ecard-barra ${classeBarraEleicao(eleicao.status)}`} />
      <div className="ecard-corpo">
        <div className="ecard-topo">
          <h3 className="ecard-titulo">{formatarTituloEleicao(eleicao)}</h3>
          <span className={`ecard-status-pill ${classePillStatus(eleicao.status)}`}>
            {formatarStatusEleicao(eleicao.status)}
          </span>
        </div>

        <p className="ecard-linha">
          <strong>Data:</strong> {formatarDataBR(eleicao.data)}
        </p>
        <p className="ecard-linha">
          <strong>Horário:</strong> {eleicao.horarioAbertura} às {eleicao.horarioEncerramento}
        </p>

        {acoes && <div className="ecard-acoes">{acoes}</div>}
      </div>
    </div>
  );
};

export default EleicaoCard;
