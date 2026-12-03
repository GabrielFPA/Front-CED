"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { limparToken, obterSessao, type Sessao } from "@/lib/auth";
import { Cabecalho } from "./Cabecalho";
import { ConsultarCard } from "./ConsultarCard";
import { ConsultasCard } from "./ConsultasCard";
import { EnviarDocumentoCard } from "./EnviarDocumentoCard";

function subtitulo(papel: Sessao["papel"]): string {
  return papel === "Citizen"
    ? "Consulte e baixe os seus exames e diagnósticos."
    : "Envie exames e diagnósticos ou consulte os registros de um paciente pelo CPF.";
}

export function InicioView() {
  const router = useRouter();
  const [sessao, setSessao] = useState<Sessao | null>(null);

  // Sem sessão válida, volta para o login.
  useEffect(() => {
    const atual = obterSessao();
    if (!atual) {
      router.replace("/login");
      return;
    }
    setSessao(atual);
  }, [router]);

  function sair() {
    limparToken();
    router.replace("/login");
  }

  if (!sessao) return null;

  // O backend limita cada ação a um perfil (FileController / UploadUseCase):
  // envio → Professional; consulta por CPF → Professional; "meus arquivos" → Citizen.
  const podeEnviar = sessao.papel === "Professional";
  const podeConsultar = sessao.papel === "Professional" || sessao.papel === "Citizen";

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Cabecalho
        titulo="Central de documentos clínicos"
        subtitulo={subtitulo(sessao.papel)}
        podeEnviar={podeEnviar}
        podeConsultar={podeConsultar}
        onSair={sair}
      />

        <main className="flex flex-1 flex-col gap-[32px] px-[24px] pt-[40px] pb-[32px] lg:px-[48px]">
            <div className="flex flex-col items-stretch gap-[32px] lg:flex-row">
                {podeEnviar && <EnviarDocumentoCard aoSessaoExpirada={sair} />}
                {sessao.papel === "Professional" || sessao.papel === "Citizen" ? (
                    <ConsultarCard papel={sessao.papel} aoSessaoExpirada={sair} />
                ) : (
                    <section className="flex-1 self-start rounded-[16px] border border-line bg-surface p-[32px] shadow-card">
                        <p className="text-[15px] text-ink">
                            {sessao.papel === "Entity"
                                ? "Perfis de entidade não enviam nem consultam documentos por esta tela."
                                : "Não foi possível identificar o perfil desta sessão. Saia e entre novamente."}
                        </p>
                    </section>
                )}
            </div>

            {sessao.papel === "Professional" && <ConsultasCard aoSessaoExpirada={sair} />}
        </main>

      <footer className="flex justify-center px-[24px] pb-[36px]">
        <p className="text-center text-[13px] text-muted">
          CED — Central de Exames e Diagnósticos · Projeto acadêmico e demonstrativo
        </p>
      </footer>
    </div>
  );
}
