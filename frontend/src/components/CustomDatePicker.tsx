import React, { useMemo, useState } from 'react';
import { IonIcon } from '@ionic/react';
import {
    calendarOutline,
    chevronBackOutline,
    chevronForwardOutline,
} from 'ionicons/icons';
import CustomSelect from './CustomSelect';
import './CustomDatePicker.css';

interface CustomDatePickerProps {
    value: string; // formato YYYY-MM-DD
    onChange: (novaData: string) => void;
    placeholder?: string;
}

const MESES = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const parseData = (iso: string): Date => {
    if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
        const [ano, mes, dia] = iso.split('-').map(Number);
        return new Date(ano, mes - 1, dia);
    }
    return new Date();
};

const formatarISO = (d: Date): string => {
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
};

const formatarBR = (iso: string): string => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
};

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
    value,
    onChange,
    placeholder = 'dd/mm/aaaa',
}) => {
    const [aberto, setAberto] = useState(false);

    const dataInicial = parseData(value);
    const [mesVisivel, setMesVisivel] = useState(dataInicial.getMonth());
    const [anoVisivel, setAnoVisivel] = useState(dataInicial.getFullYear());
    const [selecaoTemp, setSelecaoTemp] = useState<string>(value || formatarISO(new Date()));

    const anosDisponiveis = useMemo(() => {
        const anoAtual = new Date().getFullYear();
        const lista: number[] = [];
        for (let a = anoAtual - 5; a <= anoAtual + 10; a++) {
            lista.push(a);
        }
        return lista;
    }, []);

    const abrirCalendario = () => {
        const base = parseData(value);
        setMesVisivel(base.getMonth());
        setAnoVisivel(base.getFullYear());
        setSelecaoTemp(value || formatarISO(base));
        setAberto(true);
    };

    const mudarMes = (delta: number) => {
        let novoMes = mesVisivel + delta;
        let novoAno = anoVisivel;
        if (novoMes < 0) {
            novoMes = 11;
            novoAno -= 1;
        } else if (novoMes > 11) {
            novoMes = 0;
            novoAno += 1;
        }
        setMesVisivel(novoMes);
        setAnoVisivel(novoAno);
    };

    const mudarAno = (delta: number) => {
        setAnoVisivel((prev) => prev + delta);
    };

    const celulas = useMemo(() => {
        const primeiroDiaSemana = new Date(anoVisivel, mesVisivel, 1).getDay();
        const diasNoMes = new Date(anoVisivel, mesVisivel + 1, 0).getDate();
        const diasMesAnterior = new Date(anoVisivel, mesVisivel, 0).getDate();

        const lista: { dataISO: string; dia: number; outroMes: boolean }[] = [];

        for (let i = primeiroDiaSemana - 1; i >= 0; i--) {
            const dia = diasMesAnterior - i;
            const d = new Date(anoVisivel, mesVisivel - 1, dia);
            lista.push({ dataISO: formatarISO(d), dia, outroMes: true });
        }

        for (let dia = 1; dia <= diasNoMes; dia++) {
            const d = new Date(anoVisivel, mesVisivel, dia);
            lista.push({ dataISO: formatarISO(d), dia, outroMes: false });
        }

        let proxDia = 1;
        while (lista.length < 42) {
            const d = new Date(anoVisivel, mesVisivel + 1, proxDia);
            lista.push({ dataISO: formatarISO(d), dia: proxDia, outroMes: true });
            proxDia++;
        }

        return lista;
    }, [anoVisivel, mesVisivel]);

    const confirmar = () => {
        onChange(selecaoTemp);
        setAberto(false);
    };

    return (
        <>
            <button
                type="button"
                className="datepicker-trigger form-input"
                onClick={abrirCalendario}
            >
                <span className={value ? 'datepicker-valor' : 'datepicker-placeholder'}>
                    {value ? formatarBR(value) : placeholder}
                </span>
                <IonIcon icon={calendarOutline} className="datepicker-icon" />
            </button>

            {aberto && (
                <div className="datepicker-backdrop" onClick={() => setAberto(false)}>
                    <div className="datepicker-card" onClick={(e) => e.stopPropagation()}>
                        {/* Cabeçalho Mês e Ano */}
                        <div className="datepicker-header">
                            <div className="datepicker-nav-group">
                                <button
                                    type="button"
                                    className="datepicker-arrow"
                                    onClick={() => mudarMes(-1)}
                                    aria-label="Mês anterior"
                                >
                                    <IonIcon icon={chevronBackOutline} />
                                </button>
                                <CustomSelect
                                    variant="compact"
                                    value={String(mesVisivel)}
                                    options={MESES.map((m, idx) => ({ label: m, value: String(idx) }))}
                                    onChange={(v) => setMesVisivel(Number(v))}
                                />
                                <button
                                    type="button"
                                    className="datepicker-arrow"
                                    onClick={() => mudarMes(1)}
                                    aria-label="Próximo mês"
                                >
                                    <IonIcon icon={chevronForwardOutline} />
                                </button>
                            </div>

                            <div className="datepicker-nav-group">
                                <button
                                    type="button"
                                    className="datepicker-arrow"
                                    onClick={() => mudarAno(-1)}
                                    aria-label="Ano anterior"
                                >
                                    <IonIcon icon={chevronBackOutline} />
                                </button>
                                <CustomSelect
                                    variant="compact"
                                    value={String(anoVisivel)}
                                    options={anosDisponiveis.map((a) => ({ label: String(a), value: String(a) }))}
                                    onChange={(v) => setAnoVisivel(Number(v))}
                                />
                                <button
                                    type="button"
                                    className="datepicker-arrow"
                                    onClick={() => mudarAno(1)}
                                    aria-label="Próximo ano"
                                >
                                    <IonIcon icon={chevronForwardOutline} />
                                </button>
                            </div>
                        </div>

                        {/* Dias da semana */}
                        <div className="datepicker-weekdays">
                            {DIAS_SEMANA.map((d, i) => (
                                <span key={i} className="datepicker-weekday">
                                    {d}
                                </span>
                            ))}
                        </div>

                        {/* Grade de dias */}
                        <div className="datepicker-grid">
                            {celulas.map((cel) => {
                                const selecionado = cel.dataISO === selecaoTemp;
                                return (
                                    <button
                                        key={cel.dataISO}
                                        type="button"
                                        className={`datepicker-day ${cel.outroMes ? 'outro-mes' : ''} ${selecionado ? 'selecionado' : ''
                                            }`}
                                        onClick={() => {
                                            setSelecaoTemp(cel.dataISO);
                                            if (cel.outroMes) {
                                                const nova = parseData(cel.dataISO);
                                                setMesVisivel(nova.getMonth());
                                                setAnoVisivel(nova.getFullYear());
                                            }
                                        }}
                                    >
                                        {cel.dia}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Rodapé Cancelar / OK */}
                        <div className="datepicker-footer">
                            <button
                                type="button"
                                className="datepicker-action"
                                onClick={() => setAberto(false)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="datepicker-action"
                                onClick={confirmar}
                            >
                                OK
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default CustomDatePicker;