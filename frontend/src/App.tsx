import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import { AuthProvider } from './contexts/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import SobreNos from './pages/SobreNos';
import PainelChefe from './pages/PainelChefe';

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
            <Route path="/chefe" element={<PainelChefe />} />
            <Route
              path="/eleitor"
              element={<div style={{ padding: 24 }}>Logado como Eleitor!</div>}
            />
            <Route
              path="/candidato"
              element={<div style={{ padding: 24 }}>Logado como Candidato!</div>}
            />
            <Route
              path="/acompanhamento/:eleicaoId"
              element={<div style={{ padding: 24 }}>Tela de Acompanhamento Parcial (em breve)</div>}
            />
            <Route
              path="/resultado/:eleicaoId"
              element={<div style={{ padding: 24 }}>Tela de Resultado Final (em breve)</div>}
            />
            <Route path="/" element={<Navigate to="/home" replace />} />
          </Routes>
        </IonRouterOutlet>
      </IonReactRouter>
    </AuthProvider>
  </IonApp>
);

export default App;