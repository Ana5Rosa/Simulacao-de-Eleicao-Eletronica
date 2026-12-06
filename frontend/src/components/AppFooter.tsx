import React from 'react';
import { useNavigate } from 'react-router-dom';
import './AppFooter.css';

interface AppFooterProps {
  mostrarUnirio?: boolean;
}

const AppFooter: React.FC<AppFooterProps> = ({ mostrarUnirio = false }) => {
  const navigate = useNavigate();

  return (
    <footer className="app-footer">
      <img src="/assets/logo-govbr.png" alt="gov.br" className="footer-gov-logo" />

      {mostrarUnirio ? (
        <img src="/assets/logo-unirio.png" alt="UNIRIO" className="footer-unirio-logo" />
      ) : (
        <button
          type="button"
          className="footer-sobre-link"
          onClick={() => navigate('/sobre')}
        >
          Sobre Nós
        </button>
      )}
    </footer>
  );
};

export default AppFooter;