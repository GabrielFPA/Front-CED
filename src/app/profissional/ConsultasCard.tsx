"use client";

import { useEffect, useState } from "react";
import {
    ApiError,
    buscarMinhasConsultas,
    type Consulta,
    type ModoConsulta,
    type StatusConsulta,
} from "@/lib/api";
import { formatarDataHora } from "@/lib/format";
import { CardHeader } from "@/components/CardHeader";

type ConsultasCardProps = {
    aoSessaoExpirada: () => void;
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

export function ConsultasCard({ aoSessaoExpirada }: ConsultasCardProps) {
    const [modo, setModo] = useState<ModoConsulta | null>(null);
    const [status, setStatus] = useState<StatusConsulta | null>(null);
    const [consultas, setConsultas] = useState<Consulta[] | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    // Recarrega sempre que um filtro muda (e na primeira vez que o card aparece).
    useEffect(() => {
        let cancelado = false;

        (async () => {
            setCarregando(true);
            setErro(null);
            try {
                const lista = await buscarMinhasConsultas({ mode: modo, status });
                if (!cancelado) setConsultas(lista);
            } catch (e) {
                if (cancelado) return;
                if (e instanceof ApiError && e.status === 401) {
                    aoSessaoExpirada();
                    return;
                }
                setErro(e instanceof ApiError ? e.message : "Ocorreu um erro inesperado.");
            } finally {
                if (!cancelado) setCarregando(false);
            }
        })();

        return () => {
            cancelado = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modo, status]);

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
            <CardHeader
                iconSrc="/assets/inicio/icon-clock.svg"
                titulo="Minhas consultas"
                descricao="Acompanhe os atendimentos agendados para você."
            />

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

                {ordenadas.map((c) => (
                    <div
                        key={c.id}
                        className={`flex items-center justify-between gap-[12px] rounded-[12px] border border-line px-[16px] py-[14px] ${
                            carregando ? "opacity-60" : ""
                        }`}
                    >
                        <div className="flex min-w-0 flex-col">
                            <span className="text-[14px] text-ink">{formatarDataHora(c.date)}</span>
                            {/* A API só devolve o id do paciente; trocar por nome se um dia ele vier junto. */}
                            <span className="truncate text-[13px] text-muted">Paciente #{c.citizenId.slice(0, 8)}</span>
                        </div>
                        <span
                            className={`shrink-0 rounded-full px-[10px] py-[4px] text-[12px] ${
                                COR_STATUS[c.status] ?? "bg-slate-100 text-slate-700"
                            }`}
                        >
              {c.status}
            </span>
                    </div>
                ))}
            </div>
        </section>
    );
}