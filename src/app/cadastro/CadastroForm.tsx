"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cadastrarPaciente, entrar, mensagemDeErro } from "@/lib/api";
import { obterSessao, rotaInicial, salvarToken } from "@/lib/auth";
import { cpfValido, formatarCpf } from "@/lib/cpf";
import { validarSenha } from "@/lib/senha";
import { Button } from "@/components/Button";
import { Input } from "@/components/Field";

export function CadastroForm() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [contaCriada, setContaCriada] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // Quem já tem sessão válida não precisa se cadastrar.
  useEffect(() => {
    const sessao = obterSessao();
    if (sessao?.papel) router.replace(rotaInicial(sessao));
  }, [router]);

  function validar(): string | null {
    if (!nome.trim()) return "Informe o seu nome completo.";
    if (!cpfValido(cpf)) return "Informe um CPF válido.";
    const erroSenha = validarSenha(senha);
    if (erroSenha) return erroSenha;
    if (senha !== confirmacao) return "A confirmação não é igual à senha.";
    return null;
  }

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    const problema = validar();
    if (problema) {
      setErro(problema);
      return;
    }

    setEnviando(true);
    try {
      await cadastrarPaciente({ name: nome.trim(), email: email.trim(), password: senha, cpf });
    } catch (e) {
      setErro(mensagemDeErro(e, "Ocorreu um erro inesperado. Tente novamente."));
      setEnviando(false);
      return;
    }

    // Conta criada: já entra com as mesmas credenciais.
    try {
      const token = await entrar(email.trim(), senha);
      salvarToken(token, false);
      router.replace(rotaInicial());
    } catch {
      setContaCriada(true);
      setEnviando(false);
    }
  }

  if (contaCriada) {
    return (
      <div className="flex w-full max-w-[400px] flex-col gap-[28px]">
        <header className="flex flex-col gap-[8px]">
          <h1 className="text-[32px] font-semibold text-ink">Conta criada</h1>
          <p className="text-[16px] text-muted">Sua conta de paciente foi criada. Entre com o seu e-mail e a sua senha.</p>
        </header>
        <Link
          href="/login"
          className="inline-flex h-[44px] w-full items-center justify-center rounded-[8px] bg-blue-600 px-[20px] text-[15px] font-medium text-on-dark transition hover:bg-blue-600/90"
        >
          Ir para o login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={aoEnviar} noValidate className="flex w-full max-w-[400px] flex-col gap-[28px]">
      <header className="flex flex-col gap-[8px]">
        <h1 className="text-[32px] font-semibold text-ink">Criar conta</h1>
        <p className="text-[16px] text-muted">
          Cadastro de paciente, para consultar e baixar os seus exames e diagnósticos.
        </p>
      </header>

      <div className="flex flex-col gap-[18px]">
        <Input
          rotulo="Nome completo"
          name="nome"
          autoComplete="name"
          placeholder="Seu nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />
        <Input
          rotulo="E-mail"
          type="email"
          name="email"
          autoComplete="username"
          placeholder="nome@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          rotulo="CPF"
          name="cpf"
          inputMode="numeric"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(e) => setCpf(formatarCpf(e.target.value))}
          required
        />
        <Input
          rotulo="Senha"
          type="password"
          name="senha"
          autoComplete="new-password"
          placeholder="••••••••"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />
        <Input
          rotulo="Confirmar senha"
          type="password"
          name="confirmacao"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirmacao}
          onChange={(e) => setConfirmacao(e.target.value)}
          required
        />
        <p className="text-[13px] text-muted">
          A senha precisa ter ao menos 6 caracteres, com letra maiúscula, minúscula, número e símbolo.
        </p>
      </div>

      <div className="flex flex-col gap-[16px]">
        {erro && (
          <p role="alert" className="text-[14px] text-danger">
            {erro}
          </p>
        )}
        <Button type="submit" disabled={enviando} className="w-full">
          {enviando ? "Criando conta…" : "Criar conta"}
        </Button>
      </div>

      <div className="flex flex-col gap-[8px] text-center text-[14px] text-muted">
        <p>
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-blue-600">
            Entrar
          </Link>
        </p>
        <p className="text-[13px]">Contas de profissional são criadas pela instituição.</p>
      </div>
    </form>
  );
}
