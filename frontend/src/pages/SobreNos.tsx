import React from 'react';
import { IonContent, IonIcon, IonPage } from '@ionic/react';
import { arrowBackOutline, checkmarkOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import AppFooter from '../components/AppFooter';
import './SobreNos.css';

const INTEGRANTES = [
  'Ana Claudia Pedrosa Rosa',
  'Paula',
  'Maria Paula',
  'Rayanne',
];

const SobreNos: React.FC = () => {
  const navigate = useNavigate();

  return (
    <IonPage>
      <IonContent fullscreen className="sobre-content">
        <div className="page-wrapper">
          <div>
            <button
              type="button"
              className="back-button"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
            >
              <IonIcon icon={arrowBackOutline} />
            </button>

            <h1 className="page-title">Sobre Nós</h1>

            <p className="sobre-descricao">
              Este aplicativo é um trabalho para a disciplina Engenharia de Software 2 do
              Bacharelado em Sistemas de Informação da UNIRIO e foi realizado pelas alunas:
            </p>

            <div className="integrantes-lista">
              {INTEGRANTES.map((nome) => (
                <div key={nome} className="integrante-card">
                  <IonIcon icon={checkmarkOutline} className="integrante-check" />
                  <span className="integrante-nome">{nome}</span>
                </div>
              ))}
            </div>
          </div>

          <AppFooter mostrarUnirio />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default SobreNos;