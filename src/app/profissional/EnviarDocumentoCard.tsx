"use client";

import { useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from "react";
import { ApiError, buscarPacientePorCpf, enviarDiagnostico, enviarExame } from "@/lib/api";
import { UPLOAD_EXTENSOES, UPLOAD_TAMANHO_MAXIMO } from "@/lib/config";
import { cpfValido, formatarCpf } from "@/lib/cpf";
import { TIPOS_DE_EXAME } from "@/lib/exam-types";
import { formatarTamanho } from "@/lib/format";
import { Abas } from "@/components/Abas";
import { Button } from "@/components/Button";
import { CardHeader } from "@/components/CardHeader";
import { Icon } from "@/components/Icon";
import { Input, Select } from "@/components/Field";

type Modo = "exame" | "diagnostico";
type Status = { tipo: "ok" | "erro"; texto: string };

const ABAS = [
  { id: "exame", rotulo: "Exame" },
  { id: "diagnostico", rotulo: "Diagnóstico" },
] as const;

function validarArquivo(arquivo: File): string | null {
  const ponto = arquivo.name.lastIndexOf(".");
  const extensao = ponto >= 0 ? arquivo.name.slice(ponto).toLowerCase() : "";
  if (!(UPLOAD_EXTENSOES as readonly string[]).includes(extensao)) {
    return "Formato não aceito. Envie um arquivo PDF, PNG, DOC ou DOCX.";
  }
  if (arquivo.size > UPLOAD_TAMANHO_MAXIMO) {
    return "O arquivo ultrapassa o limite de 50 MB.";
  }
  return null;
}

export function EnviarDocumentoCard({ aoSessaoExpirada }: { aoSessaoExpirada: () => void }) {
  const inputArquivo = useRef<HTMLInputElement>(null);
  const [modo, setModo] = useState<Modo>("exame");
  const [cpf, setCpf] = useState("");
  const [tipoExame, setTipoExame] = useState("");
  const [cid, setCid] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [arrastando, setArrastando] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const [enviando, setEnviando] = useState(false);

  function limparArquivo() {
    setArquivo(null);
    if (inputArquivo.current) inputArquivo.current.value = "";
  }

  function escolherArquivo(escolhido: File | undefined) {
    if (!escolhido) return;
    const erro = validarArquivo(escolhido);
    if (erro) {
      limparArquivo();
      setStatus({ tipo: "erro", texto: erro });
      return;
    }
    setArquivo(escolhido);
    setStatus(null);
  }

  function aoSoltar(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault();
    setArrastando(false);
    escolherArquivo(evento.dataTransfer.files[0]);
  }

  function aoTeclarNaArea(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      inputArquivo.current?.click();
    }
  }

  function cancelar() {
    setCpf("");
    setTipoExame("");
    setCid("");
    setStatus(null);
    limparArquivo();
  }

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setStatus(null);

    if (!cpfValido(cpf)) {
      setStatus({ tipo: "erro", texto: "Informe um CPF válido." });
      return;
    }
    if (modo === "exame" && !tipoExame) {
      setStatus({ tipo: "erro", texto: "Selecione o tipo do exame." });
      return;
    }
    if (modo === "diagnostico" && !cid.trim()) {
      setStatus({ tipo: "erro", texto: "Informe o CID do diagnóstico." });
      return;
    }
    if (!arquivo) {
      setStatus({ tipo: "erro", texto: "Selecione o arquivo a ser enviado." });
      return;
    }

    setEnviando(true);
    try {
      const paciente = await buscarPacientePorCpf(cpf);
      if (!paciente) {
        setStatus({ tipo: "erro", texto: "Nenhum paciente encontrado para este CPF." });
        return;
      }

      if (modo === "exame") {
        await enviarExame(paciente.id, tipoExame, arquivo);
      } else {
        await enviarDiagnostico(paciente.id, cid.trim().toUpperCase(), arquivo);
      }

      setStatus({
        tipo: "ok",
        texto: `${modo === "exame" ? "Exame" : "Diagnóstico"} enviado para ${paciente.name}.`,
      });
      setTipoExame("");
      setCid("");
      limparArquivo();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        aoSessaoExpirada();
        return;
      }
      setStatus({ tipo: "erro", texto: e instanceof ApiError ? e.message : "Ocorreu um erro inesperado." });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section
      id="enviar"
      className="flex w-full shrink-0 scroll-mt-[24px] flex-col gap-[24px] rounded-[16px] border border-line bg-surface p-[32px] shadow-card lg:w-[620px]"
    >
      <CardHeader
        iconSrc="/assets/inicio/icon-upload-cloud.svg"
        titulo="Enviar documento"
        descricao="Registre um exame ou um diagnóstico para o paciente."
      />

      <form onSubmit={aoEnviar} className="flex flex-1 flex-col gap-[24px]">
        <Abas
          abas={ABAS}
          ativa={modo}
          onChange={(novo) => {
            setModo(novo);
            setStatus(null);
          }}
        />

        <div className="flex items-start gap-[16px]">
          <Input
            rotulo="CPF do paciente"
            name="cpf"
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(e) => setCpf(formatarCpf(e.target.value))}
            className="min-w-0 flex-1"
          />
          {modo === "exame" ? (
            <Select
              rotulo="Tipo do exame"
              placeholder="Selecione o tipo"
              opcoes={TIPOS_DE_EXAME}
              value={tipoExame}
              onChange={(e) => setTipoExame(e.target.value)}
              className="min-w-0 flex-1"
            />
          ) : (
            <Input
              rotulo="CID"
              name="cid"
              placeholder="Ex.: J45"
              value={cid}
              onChange={(e) => setCid(e.target.value)}
              className="min-w-0 flex-1"
            />
          )}
        </div>

        <div className="flex items-start gap-[8px]">
          <Icon src="/assets/inicio/icon-info.svg" size={16} />
          <p className="text-[13px] text-muted">Ao enviar um diagnóstico, informe também o CID.</p>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => inputArquivo.current?.click()}
          onKeyDown={aoTeclarNaArea}
          onDragOver={(e) => {
            e.preventDefault();
            setArrastando(true);
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={aoSoltar}
          className={`flex min-h-[190px] flex-1 cursor-pointer flex-col items-center justify-center gap-[12px] rounded-[12px] border-[1.5px] border-dashed border-blue-600 p-[32px] text-center transition outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 ${
            arrastando ? "bg-sky-100" : "bg-page"
          }`}
        >
          <span className="flex size-[52px] items-center justify-center rounded-full bg-sky-100">
            <Icon src="/assets/inicio/icon-upload.svg" size={24} />
          </span>
          {arquivo ? (
            <>
              <p className="max-w-full truncate text-[15px] font-medium text-ink">{arquivo.name}</p>
              <p className="text-[13px] text-muted">{formatarTamanho(arquivo.size)} · clique para trocar</p>
            </>
          ) : (
            <>
              <p className="text-[15px] font-medium text-ink">Arraste o arquivo aqui ou clique para selecionar</p>
              <p className="text-[13px] text-muted">PDF, PNG, DOC ou DOCX · até 50 MB</p>
            </>
          )}
          <input
            ref={inputArquivo}
            type="file"
            accept={UPLOAD_EXTENSOES.join(",")}
            className="hidden"
            onChange={(e) => escolherArquivo(e.target.files?.[0])}
          />
        </div>

        {status && (
          <p role={status.tipo === "erro" ? "alert" : "status"} className={`text-[14px] ${status.tipo === "erro" ? "text-danger" : "text-blue-600"}`}>
            {status.texto}
          </p>
        )}

        <div className="flex items-start justify-end gap-[12px]">
          <Button variante="secundario" onClick={cancelar} disabled={enviando}>
            Cancelar
          </Button>
          <Button type="submit" disabled={enviando}>
            {enviando ? "Enviando…" : "Enviar documento"}
          </Button>
        </div>
      </form>
    </section>
  );
}
