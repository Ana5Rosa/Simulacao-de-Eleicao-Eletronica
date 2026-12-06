import React from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import AppFooter from '../components/AppFooter';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <IonPage>
      <IonContent fullscreen className="home-content">
        <div className="home-container">
          <div className="home-illustration-wrapper">
            <img
              src="/assets/ilustracao-home.png"
              alt="Ilustração de votação"
              className="home-illustration"
            />
          </div>

          <div className="home-body">
            <h1 className="home-title">
              Eleição
              <br />
              Online
            </h1>

            <p className="home-subtitle">
              Acesse com segurança para registrar seu voto.
            </p>

            <button
              type="button"
              className="btn-entrar-verde"
              onClick={() => navigate('/login')}
            >
              Entrar
            </button>

            <AppFooter />
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;