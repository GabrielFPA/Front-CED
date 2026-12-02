"use client";

import { useEffect, useState } from "react";
import {
    alterarConsulta, buscarConsultas, mensagemDeErro,
    type AcaoConsulta, type Consulta, type ModoConsulta, type Profissional,
} from "@/lib/api";
import { formatarDataHora } from "@/lib/format";
import { Modal } from "@/components/Modal";

const MODOS: { valor: ModoConsulta; rotulo: string }[] = [
    { valor: "Before", rotulo: "Passadas" },
    { valor: "Around", rotulo: "Agora" },
    { valor: "After", rotulo: "Futuras" },
];

const ROTULO_ACAO: Record<AcaoConsulta, string> = {
    complete: "Concluída",
    missed: "Ausente",
    cancel: "Cancelada",
};

function acoesDisponiveis(modo: ModoConsulta): AcaoConsulta[] {
    return modo === "After" ? ["cancel"] : ["complete", "missed"];
}

function corDoStatus(status: string): string {
    if (status === "Agendado") return "bg-blue-50 text-blue-700";
    if (status === "Ausente") return "bg-amber-50 text-amber-700";
    return "bg-slate-100 text-slate-700";
}

type Props = { profissional: Profissional | null; aoFechar: () => void };

export function ConsultasModal({ profissional, aoFechar }: Props) {
    return (
        <Modal
            aberto={profissional !== null}
            aoFechar={aoFechar}
            titulo={profissional ? `Consultas — ${profissional.name}` : "Consultas"}
        >
            {profissional && <Lista profissional={profissional} />}
        </Modal>
    );
}

function Lista({ profissional }: { profissional: Profissional }) {
    const [modo, setModo] = useState<ModoConsulta>("After");
    const [lista, setLista] = useState<Consulta[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [agindoEm, setAgindoEm] = useState<string | null>(null);
    const [versao, setVersao] = useState(0); // incrementar = recarregar a lista

    useEffect(() => {
        let cancelado = false; // evita que uma resposta lenta e antiga sobrescreva a nova
        setCarregando(true);
        buscarConsultas(profissional.id, modo)
            .then((dados) => {
                if (cancelado) return;
                setLista(dados);
                setErro(null);
            })
            .catch((e) => {
                if (cancelado) return;
                setLista([]);
                setErro(mensagemDeErro(e, "Não foi possível carregar as consultas."));
            })
            .finally(() => !cancelado && setCarregando(false));
        return () => { cancelado = true; };
    }, [profissional.id, modo, versao]);

    async function marcar(consulta: Consulta, acao: AcaoConsulta) {
        if (!window.confirm(`Marcar esta consulta como "${ROTULO_ACAO[acao]}"?`)) return;
        setAgindoEm(consulta.id);
        setErro(null);
        try {
            await alterarConsulta(consulta.id, acao);
            setVersao((v) => v + 1);
        } catch (e) {
            setErro(mensagemDeErro(e, "Não foi possível alterar a consulta."));
        } finally {
            setAgindoEm(null);
        }
    }

    const direcao = modo === "Before" ? -1 : 1;
    const ordenada = [...lista].sort(
        (a, b) => direcao * (new Date(a.date).getTime() - new Date(b.date).getTime()),
    );
    const acoes = acoesDisponiveis(modo);

    return (
        <div className="flex flex-col gap-[16px]">
            <div role="tablist" className="flex gap-[8px]">
                {MODOS.map((m) => (
                    <button
                        key={m.valor}
                        type="button"
                        role="tab"
                        aria-selected={modo === m.valor}
                        onClick={() => setModo(m.valor)}
                        className={`flex-1 rounded-lg px-[12px] py-[8px] text-[14px] font-medium ${
                            modo === m.valor ? "bg-navy-900 text-on-dark" : "bg-slate-100 text-ink"
                        }`}
                    >
                        {m.rotulo}
                    </button>
                ))}
            </div>

            {erro && <p role="alert" className="text-[14px] text-danger">{erro}</p>}

            <div className="max-h-[50vh] overflow-auto">
                {carregando ? (
                    <p className="text-muted">Carregando…</p>
                ) : ordenada.length === 0 && !erro ? (
                    <p className="text-muted">Nenhuma consulta encontrada.</p>
                ) : (
                    <table className="w-full text-left text-[14px]">
                        <thead>
                        <tr className="border-b border-slate-200 text-[13px] text-muted">
                            <th className="py-[8px] pr-[12px] font-medium">Data</th>
                            <th className="py-[8px] pr-[12px] font-medium">Paciente</th>
                            <th className="py-[8px] pr-[12px] font-medium">Status</th>
                            <th />
                        </tr>
                        </thead>
                        <tbody>
                        {ordenada.map((c) => (
                            <tr key={c.id} className="border-b border-slate-100 text-ink">
                                <td className="py-[10px] pr-[12px]">{formatarDataHora(c.date)}</td>
                                <td className="py-[10px] pr-[12px]" title={c.citizenId}>{c.citizenId.slice(0, 8)}…</td>
                                <td className="py-[10px] pr-[12px]">
                    <span className={`rounded-full px-[10px] py-[2px] text-[13px] ${corDoStatus(c.status)}`}>
                      {c.status}
                    </span>
                                </td>
                                <td className="py-[10px] text-right">
                                    {c.status === "Agendado" && (
                                        <select
                                            aria-label="Marcar consulta como"
                                            value=""
                                            disabled={agindoEm === c.id}
                                            onChange={(e) => e.target.value && marcar(c, e.target.value as AcaoConsulta)}
                                            className="rounded-lg border border-slate-200 bg-white px-[8px] py-[4px] text-[13px]"
                                        >
                                            <option value="">Marcar como…</option>
                                            {acoes.map((a) => (
                                                <option key={a} value={a}>{ROTULO_ACAO[a]}</option>
                                            ))}
                                        </select>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}