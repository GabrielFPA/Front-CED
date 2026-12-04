"use client";

import { useState, type FormEvent } from "react";
import { ApiError, buscarPacientes, type Paciente } from "@/lib/api";
import { cpfValido, formatarCpf } from "@/lib/cpf";
import { Button } from "@/components/Button";
import { Input } from "@/components/Field";

type Modo = "cpf" | "email" | "nome";

const MODOS: { id: Modo; rotulo: string; placeholder: string }[] = [
    { id: "cpf", rotulo: "CPF", placeholder: "000.000.000-00" },
    { id: "email", rotulo: "E-mail", placeholder: "paciente@email.com" },
    { id: "nome", rotulo: "Nome", placeholder: "Nome do paciente" },
];

type BuscaPacienteProps = {
    /** Chamado quando a busca chega em exatamente um paciente (ou a pessoa escolhe um da lista). */
    aoSelecionar: (paciente: Paciente) => void;
    aoSessaoExpirada: () => void;
};

export function BuscaPaciente({ aoSelecionar, aoSessaoExpirada }: BuscaPacienteProps) {
    const [modo, setModo] = useState<Modo>("cpf");
    const [termo, setTermo] = useState("");
    const [candidatos, setCandidatos] = useState<Paciente[] | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    const modoAtual = MODOS.find((m) => m.id === modo)!;

    function trocarModo(novo: Modo) {
        setModo(novo);
        setTermo("");
        setErro(null);
        setCandidatos(null);
    }

    function escolher(paciente: Paciente) {
        setCandidatos(null);
        setTermo("");
        aoSelecionar(paciente);
    }

    async function aoBuscar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro(null);
        setCandidatos(null);

        const valor = termo.trim();
        if (modo === "cpf" && !cpfValido(valor)) {
            setErro("Informe um CPF válido.");
            return;
        }
        if (modo !== "cpf" && valor.length < 2) {
            setErro("Digite pelo menos 2 caracteres.");
            return;
        }

        setCarregando(true);
        try {
            const filtro =
                modo === "cpf" ? { cpf: valor } : modo === "email" ? { email: valor } : { name: valor };
            const encontrados = await buscarPacientes(filtro);

            if (encontrados.length === 0) setErro("Nenhum paciente encontrado.");
            else if (encontrados.length === 1) escolher(encontrados[0]);
            else setCandidatos(encontrados);
        } catch (e) {
            if (e instanceof ApiError && e.status === 401) {
                aoSessaoExpirada();
                return;
            }
            setErro(e instanceof ApiError ? e.message : "Ocorreu um erro inesperado.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="flex flex-col gap-[12px]">
            <div role="group" aria-label="Buscar paciente por" className="flex gap-[8px]">
                {MODOS.map((m) => (
                    <button
                        key={m.id}
                        type="button"
                        aria-pressed={modo === m.id}
                        onClick={() => trocarModo(m.id)}
                        className={`rounded-[8px] border px-[12px] py-[6px] text-[13px] ${
                            modo === m.id ? "border-sky-500 bg-sky-100 text-ink" : "border-line text-muted"
                        }`}
                    >
                        {m.rotulo}
                    </button>
                ))}
            </div>

            <form onSubmit={aoBuscar} className="flex items-end gap-[12px]">
                <Input
                    rotulo={`${modoAtual.rotulo} do paciente`}
                    name="busca-paciente-consulta"
                    inputMode={modo === "cpf" ? "numeric" : modo === "email" ? "email" : "text"}
                    placeholder={modoAtual.placeholder}
                    value={termo}
                    onChange={(e) => setTermo(modo === "cpf" ? formatarCpf(e.target.value) : e.target.value)}
                    className="min-w-0 flex-1"
                />
                <Button type="submit" disabled={carregando}>
                    {carregando ? "Buscando…" : "Buscar"}
                </Button>
            </form>

            {erro && (
                <p role="alert" className="text-[14px] text-danger">
                    {erro}
                </p>
            )}

            {candidatos && (
                <div className="flex flex-col gap-[8px]">
                    <p className="text-[14px] text-muted">Vários pacientes encontrados. Escolha um:</p>
                    {candidatos.map((c) => (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => escolher(c)}
                            className="flex flex-col rounded-[10px] border border-line px-[16px] py-[12px] text-left hover:bg-sky-100"
                        >
                            <span className="text-[14px] text-ink">{c.name}</span>
                            <span className="text-[13px] text-muted">{c.email}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}