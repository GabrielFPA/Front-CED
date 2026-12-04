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
  if (res.status < 500 && texto && !texto.startsWith("<")) {
    try {
      const d = JSON.parse(texto);
      if (typeof d === "string") return d;
      if (Array.isArray(d)) return d.map((e) => e?.description ?? e).join(" ");
      if (d?.errors) return Object.values(d.errors).flat().join(" ");
      if (d?.message ?? d?.title) return d.message ?? d.title;
    } catch {
      if (texto.length <= 200) return texto; // texto puro, não JSON
    }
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
    console.log(res.status);
    throw new ApiError(res.status, "Não foi possível entrar agora. Tente novamente.");
  }

  const texto = (await res.text()).trim();
  const token = texto.startsWith('"') ? (JSON.parse(texto) as string) : texto;
  if (!token) throw new ApiError(res.status, "O servidor não devolveu um token de acesso.");
  return token;
}

export type FiltroPaciente = { name?: string; email?: string; cpf?: string };

async function listarPacientes(filtro: FiltroPaciente): Promise<Paciente[]> {
  const params = new URLSearchParams();
  if (filtro.name) params.set("name", filtro.name);
  if (filtro.email) params.set("email", filtro.email);
  if (filtro.cpf) params.set("cpf", filtro.cpf);

  const res = await requisitar(`/api/user/professional/registered/citizens?${params}`);
  return res.json();
}

/**
 * Busca pacientes por nome, e-mail ou CPF. No CPF, o backend compara como texto exato e
 * não se sabe se foi cadastrado com ou sem máscara, então tenta os dois formatos.
 */
export async function buscarPacientes(filtro: FiltroPaciente): Promise<Paciente[]> {
  if (filtro.cpf) {
    const digitos = apenasDigitos(filtro.cpf);
    for (const candidato of [digitos, formatarCpf(digitos)]) {
      const lista = await listarPacientes({ cpf: candidato });
      if (lista.length > 0) return lista;
    }
    return [];
  }
  return listarPacientes(filtro);
}

/**
 * Acha o paciente pelo CPF. O backend compara o CPF como texto exato e não se sabe
 * se foi cadastrado com ou sem máscara, então tenta os dois formatos.
 */
export async function buscarPacientePorCpf(cpf: string): Promise<Paciente | null> {
  const lista = await buscarPacientes({ cpf });
  return lista[0] ?? null;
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

function comQuery(caminho: string, params: Record<string, string>): string {
  const qs = new URLSearchParams(params).toString();
  return qs ? `${caminho}?${qs}` : caminho;
}

export async function enviarExame(
    pacienteId: string,
    tipoDoExame: string,
    arquivo: File
): Promise<void> {
  const form = new FormData();
  form.append("civilianId", pacienteId);
  form.append("file", arquivo);

  const endpoint = comQuery("/api/file/upload/exam", { examType: tipoDoExame });
  await requisitar(endpoint, { method: "POST", body: form });
}

export async function enviarDiagnostico(
    pacienteId: string,
    cid: string,
    arquivo: File
): Promise<void> {
  const form = new FormData();
  form.append("civilianId", pacienteId);
  form.append("file", arquivo);

  // Move `cid` back into `form.append("cid", cid)` if `/api/file/upload/diagnostic` uses `[FromForm]` for `cid`.
  const endpoint = comQuery("/api/file/upload/diagnostic", { cid });
  await requisitar(endpoint, { method: "POST", body: form });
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

export function mensagemDeErro(e: unknown, padrao: string): string {
  return e instanceof ApiError ? e.message : padrao;
}

function postJson(corpo: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) };
}

export type DashboardEntidade = { name: string; fileAmount: number; totalUsedStorage: number };
export type Profissional = { id: string; name: string; email: string; cim: string | null };
export type ModoConsulta = "Before" | "Around" | "After";
/** Formato ainda não conhecido: tratado de forma genérica na tela. */
export type Consulta = {
  id: string;
  date: string;
  citizenId: string;
  professionalId: string;
  entityId: string;
  status: string; // "Agendado", "Ausente", ...
};

export type AcaoConsulta = "cancel" | "complete" | "missed";
export async function obterDashboardEntidade(): Promise<DashboardEntidade> {
  return (await requisitar("/api/User/entity/getdashboard")).json();
}

export async function listarProfissionais(): Promise<Profissional[]> {
  return (await requisitar("/api/User/entity/getprofessionals")).json();
}

/**
 * POST /api/User/register/citizen (público): cria uma conta de paciente.
 * O CPF vai só com dígitos: é o primeiro formato que a busca do profissional tenta.
 * Erros de e-mail repetido ou senha fraca chegam como 500 sem mensagem, então caem no texto genérico.
 */
export async function cadastrarPaciente(dados: {
  name: string; email: string; password: string; cpf: string;
}): Promise<void> {
  try {
    await requisitar("/api/User/register/citizen", postJson({ ...dados, cpf: apenasDigitos(dados.cpf) }));
  } catch (e) {
    if (e instanceof ApiError && e.status >= 500) {
      throw new ApiError(
        e.status,
        "Não foi possível criar a conta. Verifique se o e-mail já está cadastrado e se a senha atende às regras.",
      );
    }
    throw e;
  }
}

export async function cadastrarProfissional(dados: {
  name: string; email: string; password: string; cpf: string; cim: string;
}): Promise<void> {
  await requisitar("/api/User/register/professional", postJson(dados)); // 200 vazio = sucesso
}

export async function buscarConsultas(profissionalId: string, modo: ModoConsulta): Promise<Consulta[]> {
  const res = await requisitar("/api/Appointments/search", postJson({
    mode: modo,
    status: null,
    citizenId: null,
    professionalId: profissionalId,
    entityId: null,
    date: new Date().toISOString(),
  }));
  const dados = await res.json();
  return Array.isArray(dados) ? dados : dados?.items ?? [];
}

export async function alterarConsulta(consultaId: string, acao: AcaoConsulta): Promise<void> {
  // Ajuste aqui se o backend esperar outro formato (corpo JSON, PUT, etc.).
  await requisitar(`/api/Appointments/${acao}?id=${encodeURIComponent(consultaId)}`, { method: "POST" });
}

export type StatusConsulta = "Agendado" | "Cancelado" | "Efetuado" | "Ausente";

/** Profissional: as próprias consultas (POST /api/Appointments/search/own). */
export async function buscarMinhasConsultas(filtro: {
  mode?: ModoConsulta | null;
  status?: StatusConsulta | null;
}): Promise<Consulta[]> {
  const res = await requisitar("/api/Appointments/search/own", postJson({
    mode: filtro.mode ?? null,
    status: filtro.status ?? null,
  }));
  const dados = await res.json();
  return Array.isArray(dados) ? dados : dados?.items ?? [];
}

/** Profissional: agenda uma consulta com um paciente (POST /api/Appointments/new). */
export async function criarConsulta(patientId: string, data: Date): Promise<void> {
    await requisitar("/api/Appointments/new", postJson({
        date: data.toISOString(),
        patientId,
    }));
}