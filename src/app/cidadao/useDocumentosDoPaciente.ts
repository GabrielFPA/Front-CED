"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, baixarArquivo, listarMeusArquivos, mensagemDeErro, type Arquivo } from "@/lib/api";
import { limparToken } from "@/lib/auth";

/** Carrega os documentos do paciente logado e cuida de baixar, erro e sessão expirada. */
export function useDocumentosDoPaciente() {
  const router = useRouter();
  const [arquivos, setArquivos] = useState<Arquivo[] | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [baixandoId, setBaixandoId] = useState<string | null>(null);

  const sair = useCallback(() => {
    limparToken();
    router.replace("/login");
  }, [router]);

  const tratarErro = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) {
        sair();
        return;
      }
      setErro(mensagemDeErro(e, "Ocorreu um erro inesperado."));
    },
    [sair],
  );

  useEffect(() => {
    let cancelado = false;

    (async () => {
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
  }, [tratarErro]);

  async function baixar(id: string) {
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

  return { arquivos, carregando, erro, baixandoId, baixar, sair };
}
