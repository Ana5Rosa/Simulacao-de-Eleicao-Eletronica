import React, { useState } from 'react';
import { IonContent, IonIcon, IonPage, IonSpinner, IonToast } from '@ionic/react';
import { arrowBackOutline, eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AppFooter from '../components/AppFooter';
import './Login.css';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!email.trim() || !senha.trim()) {
      setErro('Informe seu e-mail e sua senha.');
      return;
    }

    setCarregando(true);
    try {
      const usuario = await login(email.trim(), senha);

      if (usuario.perfil === 'ChefeSecao') navigate('/chefe', { replace: true });
      else if (usuario.perfil === 'Eleitor') navigate('/eleitor', { replace: true });
      else navigate('/candidato', { replace: true });
    } catch (err: any) {
      if (!err.response) {
        setErro('Não foi possível conectar ao servidor. Verifique sua conexão.');
      } else {
        setErro(err.response?.data?.erro || 'E-mail ou senha inválidos.');
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="login-content">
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

            <h1 className="page-title">Entrar</h1>
            <p className="page-subtitle">
              Informe seus dados para acessar sua conta com segurança.
            </p>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  E-mail:
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="Digite seu email aqui"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="senha">
                  Senha:
                </label>
                <div className="password-wrapper">
                  <input
                    id="senha"
                    type={mostrarSenha ? 'text' : 'password'}
                    className="form-input password-input"
                    placeholder="Digite sua senha aqui"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="eye-button"
                    onClick={() => setMostrarSenha((prev) => !prev)}
                    aria-label="Mostrar ou ocultar senha"
                  >
                    <IonIcon icon={mostrarSenha ? eyeOutline : eyeOffOutline} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-entrar-verde login-submit"
                disabled={carregando}
              >
                {carregando ? <IonSpinner name="crescent" color="light" /> : 'Entrar'}
              </button>
            </form>
          </div>

          <AppFooter />
        </div>

        <IonToast
          isOpen={!!erro}
          message={erro || ''}
          duration={3500}
          color="danger"
          position="top"
          onDidDismiss={() => setErro(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;