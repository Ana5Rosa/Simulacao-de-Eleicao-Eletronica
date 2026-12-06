import React, { useEffect, useRef, useState } from 'react';
import { IonIcon } from '@ionic/react';
import { chevronDownOutline, chevronUpOutline } from 'ionicons/icons';
import './CustomSelect.css';

export interface SelectOption {
    label: string;
    value: string;
}

interface CustomSelectProps {
    value: string;
    options: SelectOption[];
    onChange: (novoValor: string) => void;
    placeholder?: string;
    variant?: 'form' | 'compact';
    disabled?: boolean;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
    value,
    options,
    onChange,
    placeholder = 'Selecione',
    variant = 'form',
    disabled = false,
}) => {
    const [aberto, setAberto] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const opcaoAtual = options.find((o) => o.value === value);

    useEffect(() => {
        const handleClickFora = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setAberto(false);
            }
        };

        if (aberto) {
            document.addEventListener('mousedown', handleClickFora);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickFora);
        };
    }, [aberto]);

    return (
        <div
            ref={containerRef}
            className={`cselect-container cselect-${variant} ${aberto ? 'aberto' : ''} ${disabled ? 'desabilitado' : ''
                }`}
        >
            <button
                type="button"
                className="cselect-trigger"
                disabled={disabled}
                onClick={() => !disabled && setAberto((prev) => !prev)}
            >
                <span className={opcaoAtual ? 'cselect-valor' : 'cselect-placeholder'}>
                    {opcaoAtual ? opcaoAtual.label : placeholder}
                </span>
                <IonIcon
                    icon={aberto ? chevronUpOutline : chevronDownOutline}
                    className="cselect-icon"
                />
            </button>

            {aberto && (
                <div className="cselect-menu">
                    {options.map((opcao) => {
                        const selecionada = opcao.value === value;
                        return (
                            <button
                                key={opcao.value}
                                type="button"
                                className={`cselect-option ${selecionada ? 'selecionada' : ''}`}
                                onClick={() => {
                                    onChange(opcao.value);
                                    setAberto(false);
                                }}
                            >
                                {opcao.label}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CustomSelect;