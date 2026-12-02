"use client";

import { useState, type FormEvent } from "react";
import { cadastrarProfissional, mensagemDeErro } from "@/lib/api";
import { cpfValido, formatarCpf } from "@/lib/cpf";
import { Button } from "@/components/Button";
import { Input } from "@/components/Field";
import { Modal } from "@/components/Modal";

type Props = { aberto: boolean; aoFechar: () => void; aoCadastrar: () => Promise<void> };

export function CadastrarProfissionalModal({ aberto, aoFechar, aoCadastrar }: Props) {
    return (
        <Modal aberto={aberto} aoFechar={aoFechar} titulo="Cadastrar profissional">
            <Formulario aoCancelar={aoFechar} aoCadastrar={aoCadastrar} />
        </Modal>
    );
}

function Formulario({ aoCancelar, aoCadastrar }: { aoCancelar: () => void; aoCadastrar: () => Promise<void> }) {
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [cpf, setCpf] = useState("");
    const [cim, setCim] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro(null);
        if (!cpfValido(cpf)) return setErro("CPF inválido.");

        setEnviando(true);
        try {
            await cadastrarProfissional({ name: nome.trim(), email: email.trim(), password: senha, cpf, cim: cim.trim() });
            await aoCadastrar();
        } catch (e) {
            setErro(mensagemDeErro(e, "Não foi possível cadastrar o profissional."));
            setEnviando(false);
        }
    }

    return (
        <form onSubmit={aoEnviar} className="flex flex-col gap-[18px]">
            <Input rotulo="Nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
            <Input rotulo="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input
                rotulo="Senha" type="password" autoComplete="new-password"
                value={senha} onChange={(e) => setSenha(e.target.value)} required
            />
            <Input
                rotulo="CPF" placeholder="000.000.000-00" inputMode="numeric"
                value={cpf} onChange={(e) => setCpf(formatarCpf(e.target.value))} required
            />
            <Input rotulo="CIM" placeholder="123456/SP" value={cim} onChange={(e) => setCim(e.target.value)} required />

            {erro && <p role="alert" className="text-[14px] text-danger">{erro}</p>}

            <div className="flex justify-end gap-[12px]">
                <button type="button" onClick={aoCancelar} className="text-[14px] font-medium text-muted">Cancelar</button>
                <Button type="submit" disabled={enviando}>{enviando ? "Cadastrando…" : "Cadastrar"}</Button>
            </div>
        </form>
    );
}