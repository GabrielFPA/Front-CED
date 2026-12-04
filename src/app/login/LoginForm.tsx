"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, entrar } from "@/lib/api";
import {limparToken, obterSessao, rotaInicial, salvarToken} from "@/lib/auth";
import { Button } from "@/components/Button";
import { Input } from "@/components/Field";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [manterConectado, setManterConectado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Quem já tem sessão válida vai direto para o Início.
  useEffect(() => {
    const sessao = obterSessao()
    if (sessao?.papel) router.replace(rotaInicial(sessao));
  }, [router]);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);

    try {
      const token = await entrar(email.trim(), senha);
      salvarToken(token, manterConectado);

      const destino = rotaInicial();
      if (destino === "/login") {
        limparToken();
        throw new ApiError(403, "Seu perfil não tem acesso ao sistema.");
      }
      router.replace(destino);
    } catch (e) {
      setErro(e instanceof ApiError ? e.message : "Ocorreu um erro inesperado. Tente novamente.");
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={aoEnviar} className="flex w-full max-w-[400px] flex-col gap-[28px]">
      <header className="flex flex-col gap-[8px]">
        <h1 className="text-[32px] font-semibold text-ink">Entrar no CED</h1>
        <p className="text-[16px] text-muted">Acesse com suas credenciais para continuar.</p>
      </header>

      <div className="flex flex-col gap-[18px]">
        <Input
          rotulo="E-mail"
          type="email"
          name="email"
          autoComplete="username"
          placeholder="nome@instituicao.edu.br"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          rotulo="Senha"
          type="password"
          name="senha"
          autoComplete="current-password"
          placeholder="••••••••"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />
      </div>

      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-[8px] text-[14px] text-ink">
          <input
            type="checkbox"
            className="ced-checkbox"
            checked={manterConectado}
            onChange={(e) => setManterConectado(e.target.checked)}
          />
          Manter conectado
        </label>
        {/* O backend ainda não tem recuperação de senha: fica só o visual, desativado. */}
        <button
          type="button"
          disabled
          title="A recuperação de senha ainda não está disponível."
          className="cursor-not-allowed text-[14px] font-medium text-blue-600"
        >
          Esqueci a senha
        </button>
      </div>

      <div className="flex flex-col gap-[16px]">
        {erro && (
          <p role="alert" className="text-[14px] text-danger">
            {erro}
          </p>
        )}
        <Button type="submit" disabled={enviando} className="w-full">
          {enviando ? "Entrando…" : "Entrar"}
        </Button>
      </div>

      <div className="flex flex-col gap-[8px] text-center text-[14px] text-muted">
        <p>
          Paciente e ainda não tem conta?{" "}
          <Link href="/cadastro" className="font-medium text-blue-600">
            Criar conta
          </Link>
        </p>
        <p className="text-[13px]">Projeto acadêmico e demonstrativo</p>
      </div>
    </form>
  );
}
