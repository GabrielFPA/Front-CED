import { API_URL } from "./config";
import { limparToken, obterToken } from "./auth";
import { apenasDigitos, formatarCpf } from "./cpf";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type Paciente = { id: string; name: string; email: string };

/** O backend devolve `Type` com o nome da classe: "Exam" ou "Diagnostic". */
export type Arquivo = { id: string; type: string; date: string };

/** Pula a página de aviso do ngrok (plano gratuito). Qualquer valor serve; o servidor normal ignora. */
const HEADER_NGROK = { "ngrok-skip-browser-warning": "true" };

const MSG_SEM_CONEXAO = "Não foi possível conectar ao servidor. Verifique se a API está em execução.";

async function extrairMensagem(res: Response): Promise<string> {
  const texto = (await res.text().catch(() => "")).trim();
  // BadRequest(string) / NotFound(string) vêm como texto curto; exceções não tratadas vêm como página de erro.
  if (res.status < 500 && texto && texto.length <= 200 && !texto.startsWith("<")) {
    return texto.replace(/^"|"$/g, "");
  }
  return `O servidor não conseguiu concluir a ação (erro ${res.status}).`;
}

async function requisitar(caminho: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  for (const [nome, valor] of Object.entries(HEADER_NGROK)) headers.set(nome, valor);
  const token = obterToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${caminho}`, { ...init, headers });
  } catch {
    throw new ApiError(0, MSG_SEM_CONEXAO);
  }

  if (res.status === 401) {
    limparToken();
    throw new ApiError(401, "Sua sessão expirou. Entre novamente.");
  }
  if (res.status === 403) {
    throw new ApiError(403, "Seu perfil não tem permissão para esta ação.");
  }
  if (!res.ok) {
    throw new ApiError(res.status, await extrairMensagem(res));
  }
  return res;
}

/** POST /api/user/login → JWT (o backend devolve o token como texto puro). */
export async function entrar(email: string, senha: string): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...HEADER_NGROK },
      body: JSON.stringify({ email, password: senha }),
    });
  } catch {
    throw new ApiError(0, MSG_SEM_CONEXAO);
  }

  // Credenciais erradas viram exceção no backend (500), não 401.
  if ([400, 401, 500].includes(res.status)) {
    throw new ApiError(res.status, "E-mail ou senha inválidos.");
  }
  if (!res.ok) {
    throw new ApiError(res.status, "Não foi possível entrar agora. Tente novamente.");
  }

  const texto = (await res.text()).trim();
  const token = texto.startsWith('"') ? (JSON.parse(texto) as string) : texto;
  if (!token) throw new ApiError(res.status, "O servidor não devolveu um token de acesso.");
  return token;
}

async function listarPacientes(cpf: string): Promise<Paciente[]> {
  const res = await requisitar(`/api/user/professional/registered/citizens?cpf=${encodeURIComponent(cpf)}`);
  return res.json();
}

/**
 * Acha o paciente pelo CPF. O backend compara o CPF como texto exato e não se sabe
 * se foi cadastrado com ou sem máscara, então tenta os dois formatos.
 */
export async function buscarPacientePorCpf(cpf: string): Promise<Paciente | null> {
  const digitos = apenasDigitos(cpf);
  for (const candidato of [digitos, formatarCpf(digitos)]) {
    const lista = await listarPacientes(candidato);
    if (lista.length > 0) return lista[0];
  }
  return null;
}

/** Profissional: arquivos de um paciente (GET /api/file/getbyid). */
export async function listarArquivosDoPaciente(pacienteId: string): Promise<Arquivo[]> {
  const res = await requisitar(`/api/file/getbyid?civilianId=${encodeURIComponent(pacienteId)}`);
  return res.json();
}

/** Paciente: os próprios arquivos (GET /api/file/getownbyid). */
export async function listarMeusArquivos(): Promise<Arquivo[]> {
  const res = await requisitar("/api/file/getownbyid");
  return res.json();
}

export async function enviarExame(pacienteId: string, tipoDoExame: string, arquivo: File): Promise<void> {
  const form = new FormData();
  form.append("civilianId", pacienteId);
  form.append("examType", tipoDoExame);
  form.append("file", arquivo);
  await requisitar("/api/file/upload/exam", { method: "POST", body: form });
}

export async function enviarDiagnostico(pacienteId: string, cid: string, arquivo: File): Promise<void> {
  const form = new FormData();
  form.append("civilianId", pacienteId);
  form.append("cid", cid);
  form.append("file", arquivo);
  await requisitar("/api/file/upload/diagnostic", { method: "POST", body: form });
}

const EXTENSAO_POR_MIME: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/png": ".png",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
};

function nomeDoCabecalho(disposition: string | null): string | null {
  if (!disposition) return null;
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (utf8) return decodeURIComponent(utf8[1]);
  const simples = /filename="?([^";]+)"?/i.exec(disposition);
  return simples ? simples[1] : null;
}

/** POST /api/file/download: o backend devolve o arquivo direto; aqui vira um download no navegador. */
export async function baixarArquivo(arquivoId: string): Promise<void> {
  const form = new FormData();
  form.append("fileId", arquivoId);
  const res = await requisitar("/api/file/download", { method: "POST", body: form });

  const blob = await res.blob();
  // O backend não expõe Content-Disposition no CORS, então o nome costuma cair no plano B.
  const nome =
    nomeDoCabecalho(res.headers.get("Content-Disposition")) ??
    `documento-${arquivoId.slice(0, 8)}${EXTENSAO_POR_MIME[blob.type] ?? ""}`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}