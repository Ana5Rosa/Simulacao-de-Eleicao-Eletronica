import { IonIcon } from '@ionic/react';
import { arrowBackOutline } from 'ionicons/icons';
import React from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';
import { obterRotuloPerfil } from '../utils/eleicao';

import './PainelHeader.css';

interface PainelHeaderProps {
  titulo: string;
  subtitulo?: string;
  mostrarVoltar?: boolean;
  onVoltar?: () => void;
  mostrarSair?: boolean;
  mostrarPerfil?: boolean;
  acaoDireita?: React.ReactNode;
}

const PainelHeader: React.FC<PainelHeaderProps> = ({
  titulo,
  subtitulo,
  mostrarVoltar = false,
  onVoltar,
  mostrarSair = true,
  mostrarPerfil = true,
  acaoDireita,
}) => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();

  const handleSair = () => {
    logout();
    navigate('/home', { replace: true });
  };

  const handleVoltar = () => {
    if (onVoltar) {
      onVoltar();
      return;
    }
    navigate(-1);
  };

  return (
    <header className="painel-header">
      <div className="painel-topbar">
        <div className="painel-topbar-left">
          {mostrarVoltar && (
            <button type="button" className="painel-back-btn" onClick={handleVoltar} aria-label="Voltar">
              <IonIcon icon={arrowBackOutline} />
              <span>Voltar</span>
            </button>
          )}
        </div>

        <div className="painel-topbar-right">
          {acaoDireita}
          {mostrarSair && (
            <button type="button" className="painel-sair-btn" onClick={handleSair}>
              <img src="/assets/logout.png" alt="Sair" className="painel-sair-icon" />
              <span>Sair</span>
            </button>
          )}
        </div>
      </div>

      <div className="painel-titulo-row">
        <h1 className="painel-titulo">{titulo}</h1>
        {mostrarPerfil && usuario && <span className="painel-perfil-badge">{obterRotuloPerfil(usuario.perfil)}</span>}
      </div>

      {subtitulo && <p className="painel-subtitulo">{subtitulo}</p>}
    </header>
  );
};

export default PainelHeader;
