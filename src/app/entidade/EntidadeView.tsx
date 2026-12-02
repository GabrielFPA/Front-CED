"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    listarProfissionais, mensagemDeErro, obterDashboardEntidade,
    type DashboardEntidade, type Profissional,
} from "@/lib/api";
import { limparToken } from "@/lib/auth";
import { formatarArmazenamento } from "@/lib/format";
import { Button } from "@/components/Button";
import { CadastrarProfissionalModal } from "./CadastrarProfissionalModal";
import { ConsultasModal } from "./ConsultasModal";

const CARD = "rounded-xl border border-slate-200 bg-white p-[24px] shadow-sm";

export function EntidadeView() {
    const router = useRouter();
    const [dashboard, setDashboard] = useState<DashboardEntidade | null>(null);
    const [erroDashboard, setErroDashboard] = useState<string | null>(null);
    const [profissionais, setProfissionais] = useState<Profissional[] | null>(null); // null = carregando
    const [erroLista, setErroLista] = useState<string | null>(null);
    const [cadastrando, setCadastrando] = useState(false);
    const [consultasDe, setConsultasDe] = useState<Profissional | null>(null);

    const carregarProfissionais = useCallback(async () => {
        try {
            setProfissionais(await listarProfissionais());
            setErroLista(null);
        } catch (e) {
            setProfissionais([]);
            setErroLista(mensagemDeErro(e, "Não foi possível carregar os profissionais."));
        }
    }, []);

    useEffect(() => {
        obterDashboardEntidade()
            .then(setDashboard)
            .catch((e) => setErroDashboard(mensagemDeErro(e, "Não foi possível carregar o painel.")));
        carregarProfissionais();
    }, [carregarProfissionais]);

    function sair() {
        limparToken();
        router.replace("/login");
    }

    return (
        <main className="min-h-screen bg-surface p-[24px]">
            <div className="mx-auto grid max-w-[1200px] gap-[24px] lg:grid-cols-[260px_1fr]">
                <aside className={`${CARD} flex h-fit flex-col gap-[20px]`}>
                    <h1 className="text-[20px] font-semibold text-ink">{dashboard?.name ?? "Entidade"}</h1>
                    <dl className="flex flex-col gap-[12px]">
                        <div>
                            <dt className="text-[13px] text-muted">Arquivos</dt>
                            <dd className="text-[20px] text-ink">{dashboard?.fileAmount ?? "—"}</dd>
                        </div>
                        <div>
                            <dt className="text-[13px] text-muted">Armazenamento usado</dt>
                            <dd className="text-[20px] text-ink">
                                {dashboard ? formatarArmazenamento(dashboard.totalUsedStorage) : "—"}
                            </dd>
                        </div>
                    </dl>
                    {erroDashboard && <p role="alert" className="text-[14px] text-danger">{erroDashboard}</p>}
                    <Button type="button" onClick={sair} className="w-full">Sair</Button>
                </aside>

                <section className={`${CARD} flex flex-col gap-[20px]`}>
                    <div className="flex items-center justify-between">
                        <h2 className="text-[20px] font-semibold text-ink">Profissionais</h2>
                        <Button type="button" onClick={() => setCadastrando(true)}>Cadastrar profissional</Button>
                    </div>

                    {erroLista && <p role="alert" className="text-[14px] text-danger">{erroLista}</p>}

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-[15px]">
                            <thead>
                            <tr className="border-b border-slate-200 text-[13px] text-muted">
                                <th className="py-[10px] pr-[16px] font-medium">Nome</th>
                                <th className="py-[10px] pr-[16px] font-medium">E-mail</th>
                                <th className="py-[10px] pr-[16px] font-medium">CIM</th>
                                <th />
                            </tr>
                            </thead>
                            <tbody>
                            {profissionais === null ? (
                                <tr><td colSpan={4} className="py-[16px] text-muted">Carregando…</td></tr>
                            ) : profissionais.length === 0 ? (
                                <tr><td colSpan={4} className="py-[16px] text-muted">Nenhum profissional cadastrado ainda.</td></tr>
                            ) : (
                                profissionais.map((p) => (
                                    <tr key={p.id} className="border-b border-slate-100 text-ink">
                                        <td className="py-[12px] pr-[16px]">{p.name}</td>
                                        <td className="py-[12px] pr-[16px]">{p.email}</td>
                                        <td className="py-[12px] pr-[16px]">{p.cim ?? "—"}</td>
                                        <td className="py-[12px] text-right">
                                            <button
                                                type="button"
                                                onClick={() => setConsultasDe(p)}
                                                className="text-[14px] font-medium text-blue-600 hover:underline"
                                            >
                                                Consultas
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            <CadastrarProfissionalModal
                aberto={cadastrando}
                aoFechar={() => setCadastrando(false)}
                aoCadastrar={async () => {
                    setCadastrando(false);
                    await carregarProfissionais();
                }}
            />
            <ConsultasModal profissional={consultasDe} aoFechar={() => setConsultasDe(null)} />
        </main>
    );
}