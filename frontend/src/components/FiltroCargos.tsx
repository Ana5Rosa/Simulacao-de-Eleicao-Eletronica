import React from 'react';

interface FiltroCargosProps {
  cargos: string[];
  cargoAtivo: string;
  onSelecionar: (cargo: string) => void;
}

const FiltroCargos: React.FC<FiltroCargosProps> = ({ cargos, cargoAtivo, onSelecionar }) => {
  if (cargos.length <= 1) return null;

  return (
    <div className="filtros-cargo-row" aria-label="Filtrar por cargo">
      <button
        type="button"
        className={`filtro-cargo-pill ${cargoAtivo === 'TODOS' ? 'ativo' : ''}`}
        onClick={() => onSelecionar('TODOS')}
      >
        Todos os cargos
      </button>
      {cargos.map((cargo) => (
        <button
          key={cargo}
          type="button"
          className={`filtro-cargo-pill ${cargoAtivo === cargo ? 'ativo' : ''}`}
          onClick={() => onSelecionar(cargo)}
        >
          {cargo}
        </button>
      ))}
    </div>
  );
};

export default FiltroCargos;
