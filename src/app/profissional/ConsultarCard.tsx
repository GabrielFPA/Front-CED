"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ApiError,
  baixarArquivo,
  buscarPacientePorCpf,
  listarArquivosDoPaciente,
  listarMeusArquivos,
  type Arquivo,
} from "@/lib/api";
import { cpfValido, formatarCpf } from "@/lib/cpf";
import { formatarDataHora } from "@/lib/format";
import { Abas } from "@/components/Abas";
import { Button } from "@/components/Button";
import { CardHeader } from "@/components/CardHeader";
import { Icon } from "@/components/Icon";
import { Input } from "@/components/Field";
import { ResultadoItem } from "@/components/ResultadoItem";

type AbaId = "exames" | "diagnosticos";

type ConsultarCardProps = {
  papel: "Professional" | "Citizen";
  aoSessaoExpirada: () => void;
};

// O backend devolve o nome da classe em `type`: "Exam" ou "Diagnostic".
const ehExame = (a: Arquivo) => a.type.startsWith("Exam");
const ehDiagnostico = (a: Arquivo) => a.type.startsWith("Diagnostic");
const maisRecentesPrimeiro = (a: Arquivo, b: Arquivo) => new Date(b.date).getTime() - new Date(a.date).getTime();

export function ConsultarCard({ papel, aoSessaoExpirada }: ConsultarCardProps) {
  const profissional = papel === "Professional";

  const [cpf, setCpf] = useState("");
  const [arquivos, setArquivos] = useState<Arquivo[] | null>(null);
  const [aba, setAba] = useState<AbaId>("exames");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [baixandoId, setBaixandoId] = useState<string | null>(null);

  function tratarErro(e: unknown) {
    if (e instanceof ApiError && e.status === 401) {
      aoSessaoExpirada();
      return;
    }
    setErro(e instanceof ApiError ? e.message : "Ocorreu um erro inesperado.");
  }

  // Paciente: os próprios arquivos carregam sozinhos (não há busca por CPF para esse perfil).
  useEffect(() => {
    if (profissional) return;
    let cancelado = false;

    (async () => {
      setCarregando(true);
      try {
        const lista = await listarMeusArquivos();
        if (!cancelado) setArquivos(lista);
      } catch (e) {
        if (!cancelado) tratarErro(e);
      } finally {
        if (!cancelado) setCarregando(false);
      }
    })();

    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profissional]);

  async function aoBuscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    if (!cpfValido(cpf)) {
      setErro("Informe um CPF válido.");
      return;
    }

    setCarregando(true);
    try {
      const paciente = await buscarPacientePorCpf(cpf);
      if (!paciente) {
        setArquivos(null);
        setErro("Nenhum paciente encontrado para este CPF.");
        return;
      }
      setArquivos(await listarArquivosDoPaciente(paciente.id));
      setAba("exames");
    } catch (e) {
      tratarErro(e);
    } finally {
      setCarregando(false);
    }
  }

  async function aoBaixar(id: string) {
    setErro(null);
    setBaixandoId(id);
    try {
      await baixarArquivo(id);
    } catch (e) {
      tratarErro(e);
    } finally {
      setBaixandoId(null);
    }
  }

  const exames = (arquivos ?? []).filter(ehExame).sort(maisRecentesPrimeiro);
  const diagnosticos = (arquivos ?? []).filter(ehDiagnostico).sort(maisRecentesPrimeiro);
  const visiveis = aba === "exames" ? exames : diagnosticos;
  const tituloItem = aba === "exames" ? "Exame" : "Diagnóstico";

  let vazio: string | null = null;
  if (arquivos === null) {
    vazio = profissional
      ? "Informe o CPF de um paciente para ver os documentos."
      : carregando
        ? "Carregando…"
        : null;
  } else if (visiveis.length === 0) {
    vazio = aba === "exames" ? "Nenhum exame encontrado." : "Nenhum diagnóstico encontrado.";
  }

  return (
    <section
      id="consultar"
      className="flex min-w-0 flex-1 scroll-mt-[24px] flex-col gap-[24px] rounded-[16px] border border-line bg-surface p-[32px] shadow-card"
    >
      <CardHeader
        iconSrc="/assets/inicio/icon-search.svg"
        titulo={profissional ? "Consultar por CPF" : "Meus documentos"}
        descricao={profissional ? "Veja os exames e diagnósticos de um paciente." : "Veja os seus exames e diagnósticos."}
      />

      {profissional && (
        <form onSubmit={aoBuscar} className="flex items-end gap-[12px]">
          <Input
            rotulo="CPF do paciente"
            name="cpf-busca"
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(e) => setCpf(formatarCpf(e.target.value))}
            className="min-w-0 flex-1"
          />
          <Button type="submit" disabled={carregando}>
            {carregando ? "Buscando…" : "Buscar"}
          </Button>
        </form>
      )}

      <Abas
        abas={[
          { id: "exames", rotulo: `Exames (${exames.length})` },
          { id: "diagnosticos", rotulo: `Diagnósticos (${diagnosticos.length})` },
        ]}
        ativa={aba}
        onChange={setAba}
      />

      {erro && (
        <p role="alert" className="text-[14px] text-danger">
          {erro}
        </p>
      )}

      <div className="flex flex-col gap-[12px]">
        {vazio ? (
          <p className="rounded-[12px] border border-dashed border-line px-[16px] py-[24px] text-center text-[14px] text-muted">
            {vazio}
          </p>
        ) : (
          visiveis.map((arquivo) => (
            <ResultadoItem
              key={arquivo.id}
              titulo={tituloItem}
              meta={formatarDataHora(arquivo.date)}
              baixando={baixandoId === arquivo.id}
              onBaixar={() => aoBaixar(arquivo.id)}
            />
          ))
        )}
      </div>

      <div className="mt-auto flex items-center gap-[10px] rounded-[10px] bg-sky-100 px-[16px] py-[14px]">
        <Icon src="/assets/inicio/icon-clock.svg" size={18} />
        <p className="min-w-0 flex-1 text-[14px] text-ink">Os downloads usam a sua sessão autenticada.</p>
      </div>
    </section>
  );
}
