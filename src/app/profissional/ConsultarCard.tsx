"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ApiError,
  baixarArquivo,
  buscarPacientes,
  listarArquivosDoPaciente,
  listarMeusArquivos,
  type Arquivo,
  type Paciente,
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
type Modo = "cpf" | "email" | "nome";

type ConsultarCardProps = {
  papel: "Professional" | "Citizen";
  aoSessaoExpirada: () => void;
};

const MODOS: { id: Modo; rotulo: string; placeholder: string }[] = [
  { id: "cpf", rotulo: "CPF", placeholder: "000.000.000-00" },
  { id: "email", rotulo: "E-mail", placeholder: "paciente@email.com" },
  { id: "nome", rotulo: "Nome", placeholder: "Nome do paciente" },
];

// O backend devolve o nome da classe em `type`: "Exam" ou "Diagnostic".
const ehExame = (a: Arquivo) => a.type.startsWith("Exam");
const ehDiagnostico = (a: Arquivo) => a.type.startsWith("Diagnostic");
const maisRecentesPrimeiro = (a: Arquivo, b: Arquivo) => new Date(b.date).getTime() - new Date(a.date).getTime();

export function ConsultarCard({ papel, aoSessaoExpirada }: ConsultarCardProps) {
  const profissional = papel === "Professional";

  // Busca (só profissional)
  const [modo, setModo] = useState<Modo>("cpf");
  const [termo, setTermo] = useState("");
  const [candidatos, setCandidatos] = useState<Paciente[] | null>(null);
  const [pacienteNome, setPacienteNome] = useState<string | null>(null);

  // Resultado
  const [arquivos, setArquivos] = useState<Arquivo[] | null>(null);
  const [aba, setAba] = useState<AbaId>("exames");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [baixandoId, setBaixandoId] = useState<string | null>(null);

  const modoAtual = MODOS.find((m) => m.id === modo)!;

  function tratarErro(e: unknown) {
    if (e instanceof ApiError && e.status === 401) {
      aoSessaoExpirada();
      return;
    }
    setErro(e instanceof ApiError ? e.message : "Ocorreu um erro inesperado.");
  }

  // Paciente: os próprios arquivos carregam sozinhos (não há busca para esse perfil).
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

  function trocarModo(novo: Modo) {
    setModo(novo);
    setTermo("");
    setErro(null);
    setCandidatos(null);
  }

  async function carregarArquivos(paciente: Paciente) {
    setErro(null);
    setCarregando(true);
    try {
      setArquivos(await listarArquivosDoPaciente(paciente.id));
      setPacienteNome(paciente.name);
      setCandidatos(null);
      setAba("exames");
    } catch (e) {
      tratarErro(e);
    } finally {
      setCarregando(false);
    }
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

      if (encontrados.length === 0) {
        setArquivos(null);
        setPacienteNome(null);
        setErro("Nenhum paciente encontrado.");
      } else if (encontrados.length === 1) {
        await carregarArquivos(encontrados[0]);
      } else {
        setArquivos(null);
        setPacienteNome(null);
        setCandidatos(encontrados);
      }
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
        ? "Busque um paciente por CPF, e-mail ou nome para ver os documentos."
        : carregando
            ? "Carregando…"
            : null;
  } else if (visiveis.length === 0) {
    vazio = aba === "exames" ? "Nenhum exame encontrado." : "Nenhum diagnóstico encontrado.";
  }
  // Enquanto o profissional escolhe entre vários pacientes, a mensagem de "vazio" some.
  if (candidatos) vazio = null;

  return (
      <section
          id="consultar"
          className="flex min-w-0 flex-1 scroll-mt-[24px] flex-col gap-[24px] rounded-[16px] border border-line bg-surface p-[32px] shadow-card"
      >
        <CardHeader
            iconSrc="/assets/inicio/icon-search.svg"
            titulo={profissional ? "Consultar paciente" : "Meus documentos"}
            descricao={profissional ? "Veja os exames e diagnósticos de um paciente." : "Veja os seus exames e diagnósticos."}
        />

        {profissional && (
            <div className="flex flex-col gap-[12px]">
              <div role="group" aria-label="Buscar por" className="flex gap-[8px]">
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
                    name="busca-paciente"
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
            </div>
        )}

        {candidatos && (
            <div className="flex flex-col gap-[8px]">
              <p className="text-[14px] text-muted">Vários pacientes encontrados. Escolha um:</p>
              {candidatos.map((c) => (
                  <button
                      key={c.id}
                      type="button"
                      onClick={() => carregarArquivos(c)}
                      disabled={carregando}
                      className="flex flex-col rounded-[10px] border border-line px-[16px] py-[12px] text-left hover:bg-sky-100"
                  >
                    <span className="text-[14px] text-ink">{c.name}</span>
                    <span className="text-[13px] text-muted">{c.email}</span>
                  </button>
              ))}
            </div>
        )}

        {profissional && pacienteNome && arquivos && (
            <p className="text-[14px] text-ink">
              Documentos de <strong>{pacienteNome}</strong>
            </p>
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