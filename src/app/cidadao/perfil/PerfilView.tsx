"use client";

import { useState, type FormEvent } from "react";
import { Abas } from "@/components/Abas";
import { Button } from "@/components/Button";
import { CardHeader } from "@/components/CardHeader";
import { Icon } from "@/components/Icon";
import { Input } from "@/components/Field";
import { ResultadoItem } from "@/components/ResultadoItem";
import { ehDiagnostico, ehExame, filtrarPorDia, filtrarPorTermo, maisRecentesPrimeiro } from "@/lib/arquivos";
import { formatarDataHora } from "@/lib/format";
import { Cabecalho } from "../Cabecalho";
import { useDocumentosDoPaciente } from "../useDocumentosDoPaciente";

type AbaId = "exames" | "diagnosticos";

export function PerfilView() {
  const { arquivos, carregando, erro, baixandoId, baixar, sair } = useDocumentosDoPaciente();

  const [aba, setAba] = useState<AbaId>("exames");
  // O que está digitado e o que já foi aplicado (só filtra ao clicar em "Buscar").
  const [termo, setTermo] = useState("");
  const [dia, setDia] = useState("");
  const [filtro, setFiltro] = useState({ termo: "", dia: "" });

  function aoBuscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setFiltro({ termo, dia });
  }

  function limpar() {
    setTermo("");
    setDia("");
    setFiltro({ termo: "", dia: "" });
  }

  const filtrando = filtro.termo.trim() !== "" || filtro.dia !== "";
  const todos = arquivos ?? [];
  const filtrados = filtrarPorDia(filtrarPorTermo(todos, filtro.termo), filtro.dia).sort(maisRecentesPrimeiro);

  const exames = filtrados.filter(ehExame);
  const diagnosticos = filtrados.filter(ehDiagnostico);
  const visiveis = aba === "exames" ? exames : diagnosticos;
  const tituloItem = aba === "exames" ? "Exame" : "Diagnóstico";

  let vazio: string | null = null;
  if (arquivos === null) {
    vazio = carregando ? "Carregando…" : null;
  } else if (visiveis.length === 0) {
    if (filtrando) vazio = "Nenhum documento encontrado para essa busca.";
    else vazio = aba === "exames" ? "Você ainda não tem exames." : "Você ainda não tem diagnósticos.";
  }

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Cabecalho
        titulo="Perfil"
        subtitulo="Visualizar todos os exames e diagnósticos"
        atual="perfil"
        onSair={sair}
      />

      <main className="flex flex-1 flex-col px-[24px] pt-[40px] pb-[32px] lg:px-[48px]">
        <section className="flex min-w-0 flex-col gap-[24px] rounded-[16px] border border-line bg-surface p-[32px] shadow-card">
          <CardHeader
            iconSrc="/assets/inicio/icon-search.svg"
            titulo="Meus documentos"
            descricao="Todos os exames e diagnósticos ligados a você."
          />

          <form onSubmit={aoBuscar} className="flex flex-col gap-[12px] md:flex-row md:items-end">
            <Input
              rotulo="Buscar"
              name="busca-documento"
              placeholder="Tipo ou mês, ex.: exame, dezembro"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              className="min-w-0 flex-1"
            />
            <Input
              rotulo="Data"
              name="data-documento"
              type="date"
              value={dia}
              onChange={(e) => setDia(e.target.value)}
              className="md:w-[200px]"
            />
            <div className="flex gap-[8px]">
              <Button type="submit" disabled={carregando}>
                Buscar
              </Button>
              {(filtrando || termo !== "" || dia !== "") && (
                <Button variante="secundario" onClick={limpar}>
                  Limpar
                </Button>
              )}
            </div>
          </form>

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
                  onBaixar={() => baixar(arquivo.id)}
                />
              ))
            )}
          </div>

          <div className="flex items-center gap-[10px] rounded-[10px] bg-sky-100 px-[16px] py-[14px]">
            <Icon src="/assets/inicio/icon-clock.svg" size={18} />
            <p className="min-w-0 flex-1 text-[14px] text-ink">Os downloads usam a sua sessão autenticada.</p>
          </div>
        </section>
      </main>

      <footer className="flex justify-center px-[24px] pb-[36px]">
        <p className="text-center text-[13px] text-muted">
          CED — Central de Exames e Diagnósticos · Projeto acadêmico e demonstrativo
        </p>
      </footer>
    </div>
  );
}
