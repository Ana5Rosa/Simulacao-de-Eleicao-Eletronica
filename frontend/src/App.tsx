import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import '@ionic/react/css/core.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/typography.css';

import RotaProtegida from './components/RotaProtegida';
import { AuthProvider } from './contexts/AuthContext';
import Acompanhamento from './pages/Acompanhamento';
import Home from './pages/Home';
import Login from './pages/Login';
import PainelCandidato from './pages/PainelCandidato';
import PainelChefe from './pages/PainelChefe';
import PainelEleitor from './pages/PainelEleitor';
import ResultadoFinal from './pages/ResultadoFinal';
import SobreNos from './pages/SobreNos';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <AuthProvider>
      <IonReactRouter>
        <IonRouterOutlet>
          <Routes>
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/sobre" element={<SobreNos />} />

            <Route
              path="/chefe"
              element={
                <RotaProtegida perfisPermitidos={['ChefeSecao']}>
                  <PainelChefe />
                </RotaProtegida>
              }
            />
            <Route
              path="/eleitor"
              element={
                <RotaProtegida perfisPermitidos={['Eleitor']}>
                  <PainelEleitor />
                </RotaProtegida>
              }
            />
            <Route
              path="/candidato"
              element={
                <RotaProtegida perfisPermitidos={['Candidato']}>
                  <PainelCandidato />
                </RotaProtegida>
              }
            />
            <Route
              path="/acompanhamento/:eleicaoId"
              element={
                <RotaProtegida>
                  <Acompanhamento />
                </RotaProtegida>
              }
            />
            <Route
              path="/resultado/:eleicaoId"
              element={
                <RotaProtegida>
                  <ResultadoFinal />
                </RotaProtegida>
              }
            />

            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </IonRouterOutlet>
      </IonReactRouter>
    </AuthProvider>
  </IonApp>
);

export default App;
