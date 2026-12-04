"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
    ApiError,
    alterarConsulta,
    buscarMinhasConsultas,
    criarConsulta,
    type AcaoConsulta,
    type Consulta,
    type ModoConsulta,
    type Paciente,
    type StatusConsulta,
} from "@/lib/api";
import { formatarDataHora } from "@/lib/format";
import { BuscaPaciente } from "@/components/BuscaPaciente";
import { Button } from "@/components/Button";
import { CardHeader } from "@/components/CardHeader";
import { Input } from "@/components/Field";

type ConsultasCardProps = {
    aoSessaoExpirada: () => void;
    /**
     * Profissional (padrão): agenda, cancela e atualiza consultas e vê o paciente de cada uma.
     * Cidadão: só acompanha as próprias consultas e vê o profissional.
     */
    papel?: "Professional" | "Citizen";
};

// null = sem filtro ("Todas").
const MODOS: { id: ModoConsulta | null; rotulo: string }[] = [
    { id: null, rotulo: "Todas" },
    { id: "Before", rotulo: "Anteriores" },
    { id: "Around", rotulo: "Próximas a agora" },
    { id: "After", rotulo: "Futuras" },
];

const STATUS: { id: StatusConsulta | null; rotulo: string }[] = [
    { id: null, rotulo: "Todos" },
    { id: "Agendado", rotulo: "Agendado" },
    { id: "Efetuado", rotulo: "Efetuado" },
    { id: "Cancelado", rotulo: "Cancelado" },
    { id: "Ausente", rotulo: "Ausente" },
];

const COR_STATUS: Record<string, string> = {
    Agendado: "bg-sky-100 text-sky-800",
    Efetuado: "bg-emerald-100 text-emerald-800",
    Cancelado: "bg-slate-100 text-slate-700",
    Ausente: "bg-amber-100 text-amber-800",
};

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: string }) {
    return (
        <button
            type="button"
            aria-pressed={ativo}
            onClick={onClick}
            className={`rounded-[8px] border px-[12px] py-[6px] text-[13px] ${
                ativo ? "border-sky-500 bg-sky-100 text-ink" : "border-line text-muted"
            }`}
        >
            {children}
        </button>
    );
}

function BotaoAcao({
                       onClick,
                       disabled,
                       children,
                   }: {
    onClick: () => void;
    disabled: boolean;
    children: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="rounded-[8px] border border-line px-[10px] py-[4px] text-[12px] text-ink hover:bg-sky-100 disabled:opacity-50"
        >
            {children}
        </button>
    );
}

export function ConsultasCard({ aoSessaoExpirada, papel = "Professional" }: ConsultasCardProps) {
    const profissional = papel === "Professional";

    // Lista e filtros
    const [modo, setModo] = useState<ModoConsulta | null>(null);
    const [status, setStatus] = useState<StatusConsulta | null>(null);
    const [consultas, setConsultas] = useState<Consulta[] | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const [recarga, setRecarga] = useState(0);
    const [acaoId, setAcaoId] = useState<string | null>(null);

    // Nova consulta
    const [novaAberta, setNovaAberta] = useState(false);
    const [paciente, setPaciente] = useState<Paciente | null>(null);
    const [dataHora, setDataHora] = useState("");
    const [criando, setCriando] = useState(false);
    const [erroNova, setErroNova] = useState<string | null>(null);

    /** Devolve a mensagem a mostrar, ou null se foi sessão expirada (já tratada). */
    function mensagemDe(e: unknown): string | null {
        if (e instanceof ApiError && e.status === 401) {
            aoSessaoExpirada();
            return null;
        }
        return e instanceof ApiError ? e.message : "Ocorreu um erro inesperado.";
    }

    // Recarrega quando um filtro muda, quando uma ação termina e na primeira vez que o card aparece.
    useEffect(() => {
        let cancelado = false;

        (async () => {
            setCarregando(true);
            try {
                const lista = await buscarMinhasConsultas({ mode: modo, status });
                if (!cancelado) {
                    setConsultas(lista);
                    setErro(null);
                }
            } catch (e) {
                if (!cancelado) setErro(mensagemDe(e));
            } finally {
                if (!cancelado) setCarregando(false);
            }
        })();

        return () => {
            cancelado = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modo, status, recarga]);

    async function agir(c: Consulta, acao: AcaoConsulta) {
        if (acao === "cancel" && !window.confirm("Cancelar esta consulta?")) return;

        setErro(null);
        setAcaoId(c.id);
        try {
            await alterarConsulta(c.id, acao);
            setRecarga((n) => n + 1);
        } catch (e) {
            setErro(mensagemDe(e));
        } finally {
            setAcaoId(null);
        }
    }

    function fecharNova() {
        setNovaAberta(false);
        setPaciente(null);
        setDataHora("");
        setErroNova(null);
    }

    async function agendar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroNova(null);

        if (!paciente) {
            setErroNova("Escolha um paciente.");
            return;
        }
        const quando = new Date(dataHora);
        if (!dataHora || Number.isNaN(quando.getTime())) {
            setErroNova("Informe a data e a hora da consulta.");
            return;
        }

        setCriando(true);
        try {
            await criarConsulta(paciente.id, quando);
            fecharNova();
            setRecarga((n) => n + 1);
        } catch (e) {
            setErroNova(mensagemDe(e));
        } finally {
            setCriando(false);
        }
    }

    // Anteriores: mais recentes primeiro. Demais: as mais próximas primeiro.
    const ordenadas = [...(consultas ?? [])].sort((a, b) => {
        const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
        return modo === "Before" ? -diff : diff;
    });

    return (
        <section
            id="consultas"
            className="flex min-w-0 flex-col gap-[24px] rounded-[16px] border border-line bg-surface p-[32px] shadow-card"
        >
            <div className="flex items-start justify-between gap-[16px]">
                <CardHeader
                    iconSrc="/assets/inicio/icon-clock.svg"
                    titulo="Minhas consultas"
                    descricao={
                        profissional
                            ? "Agende, acompanhe e atualize os seus atendimentos."
                            : "Acompanhe as suas consultas."
                    }
                />
                {profissional && !novaAberta && (
                    <Button type="button" onClick={() => setNovaAberta(true)}>
                        Nova consulta
                    </Button>
                )}
            </div>

            {profissional && novaAberta && (
                <div className="flex flex-col gap-[16px] rounded-[12px] border border-line p-[20px]">
                    <p className="text-[15px] font-medium text-ink">Nova consulta</p>

                    {paciente ? (
                        <div className="flex items-center justify-between gap-[12px] rounded-[10px] bg-sky-100 px-[16px] py-[12px]">
                            <div className="flex min-w-0 flex-col">
                                <span className="truncate text-[14px] text-ink">{paciente.name}</span>
                                <span className="truncate text-[13px] text-muted">{paciente.email}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPaciente(null)}
                                className="shrink-0 text-[13px] text-ink underline"
                            >
                                Trocar
                            </button>
                        </div>
                    ) : (
                        <BuscaPaciente aoSelecionar={setPaciente} aoSessaoExpirada={aoSessaoExpirada} />
                    )}

                    <form onSubmit={agendar} className="flex flex-col gap-[12px]">
                        <Input
                            rotulo="Data e hora"
                            name="nova-consulta-data"
                            type="datetime-local"
                            value={dataHora}
                            onChange={(e) => setDataHora(e.target.value)}
                        />

                        {erroNova && (
                            <p role="alert" className="text-[14px] text-danger">
                                {erroNova}
                            </p>
                        )}

                        <div className="flex gap-[12px]">
                            <Button type="submit" disabled={criando}>
                                {criando ? "Agendando…" : "Agendar"}
                            </Button>
                            <button type="button" onClick={fecharNova} className="text-[14px] text-muted underline">
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="flex flex-col gap-[12px]">
                <div role="group" aria-label="Período" className="flex flex-wrap gap-[8px]">
                    {MODOS.map((m) => (
                        <Chip key={m.rotulo} ativo={modo === m.id} onClick={() => setModo(m.id)}>
                            {m.rotulo}
                        </Chip>
                    ))}
                </div>
                <div role="group" aria-label="Situação" className="flex flex-wrap gap-[8px]">
                    {STATUS.map((s) => (
                        <Chip key={s.rotulo} ativo={status === s.id} onClick={() => setStatus(s.id)}>
                            {s.rotulo}
                        </Chip>
                    ))}
                </div>
            </div>

            {erro && (
                <p role="alert" className="text-[14px] text-danger">
                    {erro}
                </p>
            )}

            <div className="flex flex-col gap-[12px]">
                {consultas === null && carregando && (
                    <p className="rounded-[12px] border border-dashed border-line px-[16px] py-[24px] text-center text-[14px] text-muted">
                        Carregando…
                    </p>
                )}

                {consultas !== null && ordenadas.length === 0 && (
                    <p className="rounded-[12px] border border-dashed border-line px-[16px] py-[24px] text-center text-[14px] text-muted">
                        Nenhuma consulta encontrada.
                    </p>
                )}

                {ordenadas.map((c) => {
                    const agendada = c.status === "Agendado";
                    const jaPassou = new Date(c.date).getTime() <= Date.now();
                    const ocupada = acaoId === c.id;

                    return (
                        <div
                            key={c.id}
                            className={`flex flex-col gap-[12px] rounded-[12px] border border-line px-[16px] py-[14px] ${
                                carregando || ocupada ? "opacity-60" : ""
                            }`}
                        >
                            <div className="flex items-center justify-between gap-[12px]">
                                <div className="flex min-w-0 flex-col">
                                    <span className="text-[14px] text-ink">{formatarDataHora(c.date)}</span>
                                    {/* A API só devolve ids; trocar por nome se um dia ele vier junto. */}
                                    <span className="truncate text-[13px] text-muted">
                                        {profissional
                                            ? `Paciente #${c.citizenId.slice(0, 8)}`
                                            : `Profissional #${c.professionalId.slice(0, 8)}`}
                                    </span>
                                </div>
                                <span
                                    className={`shrink-0 rounded-full px-[10px] py-[4px] text-[12px] ${
                                        COR_STATUS[c.status] ?? "bg-slate-100 text-slate-700"
                                    }`}
                                >
                  {c.status}
                </span>
                            </div>

                            {profissional && agendada && (
                                <div className="flex flex-wrap gap-[8px]">
                                    {jaPassou && (
                                        <>
                                            <BotaoAcao disabled={ocupada} onClick={() => agir(c, "complete")}>
                                                Marcar como efetuada
                                            </BotaoAcao>
                                            <BotaoAcao disabled={ocupada} onClick={() => agir(c, "missed")}>
                                                Marcar ausência
                                            </BotaoAcao>
                                        </>
                                    )}
                                    <BotaoAcao disabled={ocupada} onClick={() => agir(c, "cancel")}>
                                        Cancelar
                                    </BotaoAcao>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}