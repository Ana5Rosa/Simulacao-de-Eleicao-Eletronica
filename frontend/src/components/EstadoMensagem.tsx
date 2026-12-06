import { IonIcon } from '@ionic/react';
import { alertCircleOutline, informationCircleOutline, warningOutline } from 'ionicons/icons';
import React from 'react';

import './EstadoMensagem.css';

interface EstadoMensagemProps {
  tipo?: 'info' | 'aviso' | 'erro';
  titulo: string;
  descricao: string;
  acoes?: React.ReactNode;
}

const EstadoMensagem: React.FC<EstadoMensagemProps> = ({ tipo = 'info', titulo, descricao, acoes }) => {
  const icone = tipo === 'erro' ? alertCircleOutline : tipo === 'aviso' ? warningOutline : informationCircleOutline;

  return (
    <div className={`estado-card estado-${tipo}`} role="status">
      <IonIcon icon={icone} className="estado-icone" />
      <h2 className="estado-titulo">{titulo}</h2>
      <p className="estado-descricao">{descricao}</p>
      {acoes && <div className="estado-acoes">{acoes}</div>}
    </div>
  );
};

export default EstadoMensagem;
