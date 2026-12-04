"use client";

import Link from "next/link";
import { CardHeader } from "@/components/CardHeader";
import { ResultadoItem } from "@/components/ResultadoItem";
import { maisRecentesPrimeiro } from "@/lib/arquivos";
import { formatarDataHora } from "@/lib/format";
import { ConsultasCard } from "../profissional/ConsultasCard";
import { Cabecalho } from "./Cabecalho";
import { useDocumentosDoPaciente } from "./useDocumentosDoPaciente";

const RECENTES = 3;

export function InicioView() {
  const { arquivos, carregando, erro, baixandoId, baixar, sair } = useDocumentosDoPaciente();

  const ordenados = [...(arquivos ?? [])].sort(maisRecentesPrimeiro);
  const recentes = ordenados.slice(0, RECENTES);

  let vazio: string | null = null;
  if (arquivos === null) vazio = carregando ? "Carregando…" : null;
  else if (recentes.length === 0) vazio = "Você ainda não tem exames nem diagnósticos.";

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Cabecalho
        titulo="Central de documentos clínicos"
        subtitulo="Consulte e baixe os seus exames e diagnósticos."
        atual="inicio"
        onSair={sair}
      />

      <main className="flex flex-1 flex-col gap-[32px] px-[24px] pt-[40px] pb-[32px] lg:px-[48px]">
        <section className="flex min-w-0 flex-col gap-[24px] rounded-[16px] border border-line bg-surface p-[32px] shadow-card">
          <CardHeader
            iconSrc="/assets/inicio/icon-file-text.svg"
            titulo="Documentos recentes"
            descricao="Seus últimos exames e diagnósticos."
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
              recentes.map((arquivo) => (
                <ResultadoItem
                  key={arquivo.id}
                  titulo={arquivo.type.startsWith("Diagnostic") ? "Diagnóstico" : "Exame"}
                  meta={formatarDataHora(arquivo.date)}
                  baixando={baixandoId === arquivo.id}
                  onBaixar={() => baixar(arquivo.id)}
                />
              ))
            )}
          </div>

          <Link
            href="/cidadao/perfil"
            className="self-start text-[14px] font-medium text-blue-600 hover:underline"
          >
            Ver todos os documentos no meu perfil →
          </Link>
        </section>

        <ConsultasCard papel="Citizen" aoSessaoExpirada={sair} />
      </main>

      <footer className="flex justify-center px-[24px] pb-[36px]">
        <p className="text-center text-[13px] text-muted">
          CED — Central de Exames e Diagnósticos · Projeto acadêmico e demonstrativo
        </p>
      </footer>
    </div>
  );
}
