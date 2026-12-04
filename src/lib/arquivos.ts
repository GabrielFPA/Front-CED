import type { Arquivo } from "./api";

// O backend devolve o nome da classe em `type`: "Exam" ou "Diagnostic".
export const ehExame = (a: Arquivo) => a.type.startsWith("Exam");
export const ehDiagnostico = (a: Arquivo) => a.type.startsWith("Diagnostic");

export const maisRecentesPrimeiro = (a: Arquivo, b: Arquivo) =>
  new Date(b.date).getTime() - new Date(a.date).getTime();

/** Minúsculas e sem acentos, para comparar "Diagnóstico" com "diagnostico". */
function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * A API só devolve tipo e data de cada arquivo (sem o nome do exame nem o CID),
 * então a busca olha para: "exame"/"diagnóstico", a data (03/12/2026) e o mês por extenso.
 * Quando a API passar a devolver o nome, é só incluí-lo em `texto`.
 */
export function filtrarPorTermo(arquivos: Arquivo[], termo: string): Arquivo[] {
  const busca = normalizar(termo);
  if (!busca) return arquivos;

  return arquivos.filter((arquivo) => {
    const data = new Date(arquivo.date);
    const validaData = !Number.isNaN(data.getTime());
    const texto = normalizar(
      [
        ehExame(arquivo) ? "exame" : "diagnostico",
        validaData ? data.toLocaleDateString("pt-BR") : "",
        validaData ? data.toLocaleDateString("pt-BR", { month: "long" }) : "",
      ].join(" "),
    );
    return texto.includes(busca);
  });
}

/** `dia` vem de <input type="date"> ("2026-12-03"); compara com o dia local da data da API. */
export function filtrarPorDia(arquivos: Arquivo[], dia: string): Arquivo[] {
  if (!dia) return arquivos;
  const [ano, mes, d] = dia.split("-").map(Number);
  return arquivos.filter((arquivo) => {
    const data = new Date(arquivo.date);
    return data.getFullYear() === ano && data.getMonth() + 1 === mes && data.getDate() === d;
  });
}
