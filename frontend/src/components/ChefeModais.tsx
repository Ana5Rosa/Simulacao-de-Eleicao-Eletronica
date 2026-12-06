import React, { useEffect, useState } from 'react';
import { IonContent, IonIcon, IonModal, IonSpinner } from '@ionic/react';
import { closeOutline } from 'ionicons/icons';
import api from '../services/api';
import { CARGOS_OFICIAIS, Candidato, Eleicao, Eleitor } from '../types/models';
import CustomDatePicker from './CustomDatePicker';
import CustomSelect from './CustomSelect';

export type TipoModalChefe =
    | { tipo: 'eleicao' }
    | { tipo: 'eleitor'; item?: Eleitor }
    | { tipo: 'candidato'; item?: Candidato }
    | null;

interface ChefeModaisProps {
    modal: TipoModalChefe;
    eleicoes: Eleicao[];
    onFechar: () => void;
    onSucesso: (mensagem: string) => void;
    onErro: (mensagem: string) => void;
}

export const formatarTituloEleicao = (e: Eleicao): string => {
    const ano = e.data?.includes('-')
        ? e.data.split('-')[0]
        : e.data?.includes('/')
            ? e.data.split('/')[2]
            : '';
    return ano ? `Eleição ${ano} — ${e.turno}` : `Eleição — ${e.turno}`;
};

const OPCOES_HORARIO = Array.from({ length: 48 }, (_, idx) => {
    const hora = String(Math.floor(idx / 2)).padStart(2, '0');
    const minuto = idx % 2 === 0 ? '00' : '30';
    const valor = `${hora}:${minuto}`;
    return { label: valor, value: valor };
});

const ChefeModais: React.FC<ChefeModaisProps> = ({
    modal,
    eleicoes,
    onFechar,
    onSucesso,
    onErro,
}) => {
    const [salvando, setSalvando] = useState(false);

    // Campos Eleição
    const [data, setData] = useState('');
    const [turno, setTurno] = useState('1º Turno');
    const [horarioAbertura, setHorarioAbertura] = useState('08:00');
    const [horarioEncerramento, setHorarioEncerramento] = useState('17:00');

    // Campos Eleitor / Candidato
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [tituloEleitor, setTituloEleitor] = useState('');

    // Campos extras Candidato
    const [numeroEleitoral, setNumeroEleitoral] = useState('');
    const [partido, setPartido] = useState('');
    const [cargo, setCargo] = useState<string>(CARGOS_OFICIAIS[0]);
    const [eleicaoId, setEleicaoId] = useState('');

    useEffect(() => {
        if (!modal) return;

        if (modal.tipo === 'eleicao') {
            setData('');
            setTurno('1º Turno');
            setHorarioAbertura('08:00');
            setHorarioEncerramento('17:00');
        } else if (modal.tipo === 'eleitor') {
            setNome(modal.item?.nome || '');
            setEmail(modal.item?.email || '');
            setSenha('');
            setTituloEleitor(modal.item?.tituloEleitor || '');
        } else if (modal.tipo === 'candidato') {
            setNome(modal.item?.nome || '');
            setEmail(modal.item?.email || '');
            setSenha('');
            setNumeroEleitoral(modal.item?.numeroEleitoral || '');
            setPartido(modal.item?.partido || '');
            setCargo(modal.item?.cargo || CARGOS_OFICIAIS[0]);
            setEleicaoId(modal.item?.eleicaoId || eleicoes[0]?.id || '');
        }
    }, [modal, eleicoes]);

    const handleSalvar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!modal) return;

        setSalvando(true);
        try {
            if (modal.tipo === 'eleicao') {
                if (!data || !turno || !horarioAbertura || !horarioEncerramento) {
                    onErro('Preencha todos os campos da eleição.');
                    return;
                }
                await api.post('/eleicoes', {
                    data,
                    turno,
                    horarioAbertura,
                    horarioEncerramento,
                });
                onSucesso('Eleição cadastrada com sucesso!');
            } else if (modal.tipo === 'eleitor') {
                const editando = !!modal.item;
                if (!nome.trim() || !email.trim() || (!editando && !senha.trim())) {
                    onErro('Preencha nome, e-mail e senha.');
                    return;
                }
                if (senha.trim() && (senha.length < 8 || senha.length > 72)) {
                    onErro('A senha precisa ter entre 8 e 72 caracteres.');
                    return;
                }
                const payload: Record<string, string | undefined> = {
                    nome: nome.trim(),
                    email: email.trim(),
                    tituloEleitor: tituloEleitor.trim() || undefined,
                };
                if (senha.trim()) payload.senha = senha;

                if (editando) {
                    await api.put(`/eleitores/${modal.item!.id}`, payload);
                    onSucesso('Eleitor atualizado com sucesso!');
                } else {
                    await api.post('/eleitores', payload);
                    onSucesso('Eleitor cadastrado com sucesso!');
                }
            } else if (modal.tipo === 'candidato') {
                const editando = !!modal.item;
                if (
                    !nome.trim() ||
                    !email.trim() ||
                    (!editando && !senha.trim()) ||
                    !numeroEleitoral.trim() ||
                    !partido.trim() ||
                    !cargo ||
                    !eleicaoId
                ) {
                    onErro('Preencha todos os campos obrigatórios do candidato.');
                    return;
                }
                if (senha.trim() && (senha.length < 8 || senha.length > 72)) {
                    onErro('A senha precisa ter entre 8 e 72 caracteres.');
                    return;
                }
                const payload: Record<string, string> = {
                    nome: nome.trim(),
                    email: email.trim(),
                    numeroEleitoral: numeroEleitoral.trim(),
                    partido: partido.trim(),
                    cargo,
                    eleicaoId,
                };
                if (senha.trim()) payload.senha = senha;

                if (editando) {
                    await api.put(`/candidatos/${modal.item!.id}`, payload);
                    onSucesso('Candidato atualizado com sucesso!');
                } else {
                    await api.post('/candidatos', payload);
                    onSucesso('Candidato cadastrado com sucesso!');
                }
            }

            onFechar();
        } catch (err: any) {
            if (!err.response) {
                onErro('Falha de comunicação com o servidor.');
            } else {
                onErro(err.response?.data?.erro || 'Erro ao salvar os dados.');
            }
        } finally {
            setSalvando(false);
        }
    };

    const obterTitulo = () => {
        if (!modal) return '';
        if (modal.tipo === 'eleicao') return 'Cadastrar Eleição';
        if (modal.tipo === 'eleitor') {
            return modal.item ? 'Editar Eleitor' : 'Cadastrar Eleitor';
        }
        return modal.item ? 'Editar Candidato' : 'Cadastrar Candidato';
    };

    return (
        <IonModal isOpen={!!modal} onDidDismiss={onFechar}>
            <IonContent className="chefe-modal-content">
                <div className="chefe-modal-wrapper">
                    <div className="chefe-modal-header">
                        <h2 className="chefe-modal-title">{obterTitulo()}</h2>
                        <button
                            type="button"
                            className="chefe-modal-close"
                            onClick={onFechar}
                            aria-label="Fechar"
                        >
                            <IonIcon icon={closeOutline} />
                        </button>
                    </div>

                    <form onSubmit={handleSalvar} className="login-form">
                        {modal?.tipo === 'eleicao' && (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Data:</label>
                                    <CustomDatePicker value={data} onChange={setData} />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Turno:</label>
                                    <CustomSelect
                                        value={turno}
                                        options={[
                                            { label: '1º Turno', value: '1º Turno' },
                                            { label: '2º Turno', value: '2º Turno' },
                                        ]}
                                        onChange={setTurno}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Horário de Abertura:</label>
                                    <CustomSelect
                                        value={horarioAbertura}
                                        options={OPCOES_HORARIO}
                                        onChange={setHorarioAbertura}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Horário de Encerramento:</label>
                                    <CustomSelect
                                        value={horarioEncerramento}
                                        options={OPCOES_HORARIO}
                                        onChange={setHorarioEncerramento}
                                    />
                                </div>
                            </>
                        )}

                        {(modal?.tipo === 'eleitor' || modal?.tipo === 'candidato') && (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Nome completo:</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Digite o nome"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">E-mail:</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        placeholder="Digite o e-mail"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        {modal.item ? 'Nova senha (opcional):' : 'Senha:'}
                                    </label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        placeholder={
                                            modal.item
                                                ? 'Deixe em branco para manter a atual'
                                                : 'Digite a senha'
                                        }
                                        value={senha}
                                        onChange={(e) => setSenha(e.target.value)}
                                        required={!modal.item}
                                    />
                                    <small
                                        style={{
                                            color: '#6b7280',
                                            fontSize: '12px',
                                            marginTop: '4px',
                                            display: 'block',
                                        }}
                                    >
                                        Use pelo menos 8 caracteres (letras, números ou símbolos).
                                    </small>
                                </div>
                            </>
                        )}

                        {modal?.tipo === 'eleitor' && (
                            <div className="form-group">
                                <label className="form-label">Título de Eleitor (opcional):</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Ex: 123456789012"
                                    value={tituloEleitor}
                                    onChange={(e) => setTituloEleitor(e.target.value)}
                                />
                            </div>
                        )}

                        {modal?.tipo === 'candidato' && (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Número Eleitoral:</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Ex: 13"
                                        value={numeroEleitoral}
                                        onChange={(e) => setNumeroEleitoral(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Partido:</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Ex: Partido Exemplo"
                                        value={partido}
                                        onChange={(e) => setPartido(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Cargo:</label>
                                    <CustomSelect
                                        value={cargo}
                                        options={CARGOS_OFICIAIS.map((c) => ({ label: c, value: c }))}
                                        onChange={setCargo}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Eleição:</label>
                                    <CustomSelect
                                        value={eleicaoId}
                                        disabled={eleicoes.length === 0}
                                        placeholder="Cadastre uma eleição primeiro"
                                        options={eleicoes.map((el) => ({
                                            label: `${formatarTituloEleicao(el)} (${el.status})`,
                                            value: el.id,
                                        }))}
                                        onChange={setEleicaoId}
                                    />
                                </div>
                            </>
                        )}

                        <button
                            type="submit"
                            className="btn-entrar-verde login-submit"
                            disabled={salvando || (modal?.tipo === 'candidato' && eleicoes.length === 0)}
                        >
                            {salvando ? <IonSpinner name="crescent" color="light" /> : 'Salvar'}
                        </button>
                    </form>
                </div>
            </IonContent>
        </IonModal>
    );
};

export default ChefeModais;